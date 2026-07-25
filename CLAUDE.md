# my-finances-analyst

A financial analysis platform that extracts bank statement transactions (via
Azure Document Intelligence), categorizes them, and visualizes spending in a
React dashboard. Originally deployed on Render.io with data in an Aiven MySQL
database; migrated in 2026-07 to the user's own Coolify instance.

## Architecture

- **backend/** — FastAPI app (`app.main:app`), SQLAlchemy ORM, MySQL via
  `mysql-connector-python`. Routers: auth (JWT + Google OAuth via ID-token
  verification, not redirect-based), documents (Azure Document Intelligence
  extraction), transactions, files, progress, health.
  - `app/config.py` — all env-var-driven settings.
  - `app/models/database.py` — lazy-loaded SQLAlchemy engine (`DATABASE_URI`
    env var), `get_engine()` / `get_db()`.
  - Regular username/password auth (`auth_regular.py`/`auth_db.py`) is an
    **in-memory-only** store, not persisted — effectively unused; Google
    OAuth is the real auth path.
- **frontend/** — Create React App (CRA), plain `react-scripts`, Tailwind,
  Recharts, `react-router-dom`. Reads `REACT_APP_API_URL` and
  `REACT_APP_GOOGLE_CLIENT_ID` from `process.env` — both are **build-time**
  values baked into the JS bundle (CRA convention), not runtime-configurable.
- **saved_files/** — generated CSV exports, gitignored, ephemeral unless a
  volume is mounted (see Deployment).

## Local development

```sh
# backend (from repo root)
cd backend && uvicorn app.main:app --reload --host 127.0.0.1 --port 8001

# frontend
cd frontend && npm install && npm start
```

Root `.env` (gitignored) holds `DATABASE_URI`, Azure/Llama/Google credentials
for local runs — see `README.md` for the full list of expected keys.

No automated test suite exists yet (`backend/app/scripts/test_categorizer.py`
is a manual script, not pytest; `npm test` is CRA's default Jest scaffold,
unused).

## Deployment (Coolify)

Hosted on the user's own Coolify instance — a repurposed Windows laptop now
running Linux, reachable at `http://192.168.0.106` on the home LAN. Coolify
itself always labels this as server `localhost` (uuid
`qi2n73mtqwnkvujdkiyu6wxu`) regardless of where it physically runs.

Mirrors the topology already used for the `footbolski` and `fashion-analytics`
projects on the same instance: one Coolify project containing a `backend`
app, a `frontend` app, and a standalone database.

| Resource | UUID | Notes |
|---|---|---|
| Project `my-finances-analyst` | `rm8dv22rakgob7dxzgze4n8z` | environment `production` = `q3je7iyae2m68p6i37dfhpeq` |
| Database `my-finances-db` | `wwefje4vepe743nsi7pxxeai` | `standalone-mysql` (mysql:8), private (no public port) |
| App `backend` | `ffz8vsli2ll19ws2g0v21fa9` | Dockerfile build, `base_directory /backend`, port 8000 |
| App `frontend` | `ddbm78g07pj06eqnbm83hk9e` | Dockerfile build, `base_directory /frontend`, nginx on port 80 |
| GitHub App connection | `uhag95cj2a16qshc0yf1rjpy` (`friendly-fox-...`) | already installed on `rezart95/my-finances-analyst` |

Backend and frontend both connect to GitHub via the same GitHub App, building
from `backend/Dockerfile` and `frontend/Dockerfile` respectively — neither
existed before the migration (Render used its own buildpack mechanism, not
these files).

**Env vars** (set via Coolify, values live only there + local `.env`, never
committed): `DATABASE_URI`, `AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT`,
`AZURE_DOCUMENT_INTELLIGENCE_KEY`, `LLAMA_CLOUD_API_KEY` (unused in code —
legacy), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OPENAI_API_KEY`
(optional — `transaction_categorizer.py` falls back to rule-based
categorization if absent), `SECRET_KEY`, `EXTRA_CORS_ORIGINS` (comma-separated
extra allowed CORS origins, appended to the hardcoded defaults in
`config.py`). Frontend build-time only: `REACT_APP_API_URL`,
`REACT_APP_GOOGLE_CLIENT_ID`.

A persistent volume is mounted on the backend app at `/app/saved_files` so
CSV exports survive redeploys.

### Known infra gotchas (discovered during migration)

- **Coolify container healthchecks require `curl` or `wget` inside the
  image.** Neither `python:3.12-slim` nor `nginx:alpine` include one by
  default — both Dockerfiles explicitly install `curl`. Omitting this causes
  Coolify to report the container unhealthy and roll back the deploy even
  though the app itself is running fine.
- **`mysqlclient` (in `requirements.txt`) needs build tools to compile from
  source** on `python:3.12-slim` — the backend Dockerfile installs
  `build-essential`, `default-libmysqlclient-dev`, `pkg-config` before `pip
  install`.
- **Coolify's mysql:8 database provisioning has, at least once, only
  initialized the `root` account** — the app database and app user specified
  at creation time (`mysql_database`/`mysql_user`/`mysql_password`) silently
  did not get created. If a freshly created database rejects the app user
  with "Host not allowed" or "Access denied" or "Unknown database" errors,
  connect as `root` (password is whatever was set at creation) and run
  `CREATE DATABASE`/`CREATE USER`/`GRANT` manually — see
  `backend/scripts/fix_mysql_grants.py` for the exact statements used last
  time. Root access from other containers on the same Docker network worked
  fine even when the app user didn't exist.
- **The Coolify-assigned `sslip.io` URLs are not reachable from a browser or
  `curl` on the same home LAN as the server** — this is a NAT hairpin/loopback
  limitation of most consumer routers: a LAN device can't loop a request back
  in through the router's own public IP/port-forwarding rule. Confirmed by
  testing the pre-existing `fashion-analytics` backend's raw sslip.io URL,
  which times out identically; `api.footbolski.org` (fronted by Cloudflare,
  not raw port-forwarding) works fine from the same LAN. Test the raw
  sslip.io URLs from a genuinely external network (e.g. phone on cellular
  data) rather than assuming they're broken. `curl`/health checks run
  **inside** a container via Coolify's `scheduled_tasks` `run_once` action
  are the reliable way to verify an app from this environment.
- One-off diagnostic/fix scripts used during migration live in
  `backend/scripts/`: `migrate_to_local_mysql.py` (Aiven → Coolify data
  copy, supports `--dry-run`), `diagnose_db_network.py`, `fix_mysql_grants.py`.
  These hardcode credentials for that one-time operation — not meant to be
  run again except for reference/re-diagnosis.

### Not yet done (explicitly deferred)

Cloudflare tunnel, a real custom domain, and a PWA icon/installability were
all deferred to a follow-up pass — the apps currently only have Coolify's
auto-generated `sslip.io` URLs. Also outstanding: adding the new frontend
origin to the Google Cloud Console OAuth client's authorized JavaScript
origins (needed for Google Sign-In to work on the new URL), and decommissioning
the old Render.io services + Aiven database once the migration is confirmed
good (both are the user's own accounts on those services — no API access
available to do this from here).

See `docs/superpowers/specs/2026-07-25-coolify-migration-design.md` and
`docs/superpowers/plans/2026-07-25-coolify-migration.md` for the full design
and step-by-step migration record.
