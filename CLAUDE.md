# Statement Lens (repo `my-finances-analyst`)

Statement Lens reads Bank Millennium statements (PDFs or phone photos) with Azure AI Document Intelligence, categorises every transaction and charts the spending in a React dashboard. Live at https://my.fiscalmanager.uk (API https://my-api.fiscalmanager.uk).

The product was called My Finances Analyst until 2026-11-24. The rename covers the product name only: the repo and the local folder keep the slug `my-finances-analyst`. In Coolify the project is `my-fiscalmanager` and the database `my-fiscalmanager-db` since 2026-12-20 (before: `my-finances-analyst` and `my-fiscalmanager-db`). History: Render.io plus an Aiven MySQL database until 2026-07, then the owner's own Coolify instance; domain `financial-insights.uk` from 2026-08, `fiscalmanager.uk` from 2026-11-24.

## Documentation

All documentation lives in `developers_guide/` (index and naming convention in `developers_guide/README.md`): `UPPERCASE_SNAKE_CASE.md`, topic names, no dates, executed plans not kept. It is tracked in git except `developers_guide/DEPLOYMENT_BLUEPRINT.md`, which holds production secrets and must never be staged. `docs/` is gitignored, for local drafts and session plans.

At the root stay `README.md`, this file, `DESIGN.md` and `PRODUCT.md` (the design tooling reads them there), `CHANGELOG.md`, `VERSION` and `commands.txt` (the owner's command notes).

## Versioning and releases

Semantic Versioning from **v1.0.0 (2026-11-24)**. The version is the `VERSION` file plus the git tag `vX.Y.Z` and a GitHub Release; the `version` fields in `frontend/package.json` and `backend/app/main.py` are not used.

The repo has only `main`. **Pushing does not deploy**: deploys are started by hand in Coolify (MCP `deploy`), backend first, then frontend, one build at a time. Every deploy that changes the running apps is a release: add the change under `## [Unreleased]` in `CHANGELOG.md`, bump `VERSION` and date the section, push, deploy, check production, then tag the deployed commit and publish the GitHub Release. A frontend build that dies in `npm ci` with exit 255 is a build-helper failure: retry once. Full steps: `developers_guide/RELEASE_PROCESS.md`.

## Architecture

- **backend/**: FastAPI (`app.main:app`), SQLAlchemy over MySQL (`mysql-connector-python`). Routers under `/api`: Google sign-in (ID-token verification, not redirect-based), documents (Azure Document Intelligence extraction), transactions, files (CSV export, table editing, owner-only save), health (`GET /api/health/`). Uploads take 2 files at a time (limits in `routers/documents.py`, mirrored in the frontend upload hook); visitors may read 10 files a day.
  - `app/config.py`: every env-var-driven setting; loads the repo-root `.env`.
  - `app/models/database.py`: lazy SQLAlchemy engine (`DATABASE_URI`), `get_engine()` / `get_db()`.
  - Google is the only sign-in (the password routers were removed in v1.1.0). No sign-in allowlist (owner decision), so data is per user: every transaction row has `user_email` and every query filters on it, and only `WRITE_ALLOWED_EMAILS` (default: the owner) can save or re-categorise, so visitors can try reading a statement but never store data; exports live in per-user folders (`services/user_files.py`). Schema changes run idempotently at startup (`app/models/migrations.py`).
- **frontend/**: Create React App, Tailwind, Recharts, `react-router-dom`. `REACT_APP_API_URL` and `REACT_APP_GOOGLE_CLIENT_ID` are **build-time** values baked into the bundle. Analyses are computed client-side in `src/utils/dataProcessing.js`; headline yearly totals are spending only (salary excluded).
- **Brand**: the lens mark (`src/components/brand/LensMark.js`, three size geometries) and the Cobalt Scan design system in `DESIGN.md`. Static icons in `frontend/public/` carry a `?v=N` cache key in `index.html` and `manifest.json`; bump it when the icons change.
- **saved_files/**: CSV exports, gitignored; a persistent volume in production.

More: `developers_guide/ARCHITECTURE_OVERVIEW.md`.

## Local development

```sh
cd backend && uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
cd frontend && npm install && npm start
```

Environment variables and the Google sign-in origin trap: `developers_guide/LOCAL_DEVELOPMENT.md`. Backend tests: `cd backend && pip install -r requirements-dev.txt && python -m pytest tests` (in-memory SQLite). Frontend tests: `cd frontend && CI=true npm test -- --watchAll=false` (few so far); run `npm run build` before pushing frontend changes.

## Deployment (Coolify)

The owner's Coolify instance on a repurposed laptop running Linux on the home LAN (`192.168.0.105`); Coolify labels the server `localhost` (uuid `qi2n73mtqwnkvujdkiyu6wxu`). Public through the Cloudflare tunnel `financial-insights` (see `developers_guide/CLOUDFLARED_TUNNELS_GUIDE.md`).

| Resource | UUID | Notes |
|---|---|---|
| Project `my-fiscalmanager` | `rm8dv22rakgob7dxzgze4n8z` | environment `production` = `q3je7iyae2m68p6i37dfhpeq` |
| Database `my-fiscalmanager-db` | `wwefje4vepe743nsi7pxxeai` | `standalone-mysql` (mysql:8), private (no public port) |
| App `backend` | `ffz8vsli2ll19ws2g0v21fa9` | Dockerfile, base directory `/backend`, port 8000, `https://my-api.fiscalmanager.uk` |
| App `frontend` | `ddbm78g07pj06eqnbm83hk9e` | Dockerfile, base directory `/frontend`, nginx on 80, `https://my.fiscalmanager.uk` |
| GitHub App connection | `uhag95cj2a16qshc0yf1rjpy` (`friendly-fox-...`) | installed on `rezart95/my-finances-analyst`; source for both apps, but pushes do not trigger deploys |

Env vars are set in Coolify (values only there, in the local `.env` and in the local blueprint): `DATABASE_URI`, `AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT`, `AZURE_DOCUMENT_INTELLIGENCE_KEY`, `GOOGLE_CLIENT_ID`, `OPENAI_API_KEY` (optional), `SECRET_KEY` (required, 32+ chars), `LEGACY_DATA_OWNER_EMAIL`, `WRITE_ALLOWED_EMAILS` (optional), `OWN_ACCOUNT_BENEFICIARIES`, `EXTRA_CORS_ORIGINS`. Frontend build-time: `REACT_APP_API_URL`, `REACT_APP_GOOGLE_CLIENT_ID`.

Before any infrastructure work read `developers_guide/OPERATIONS_RUNBOOK.md` (verifying the apps, reaching the database through Coolify `run_once`, the infrastructure traps: `curl` needed in images for health checks, `mysqlclient` build tools, Coolify MySQL provisioning sometimes skipping the app user, `sslip.io` unreachable from the home LAN) and, for exact values, `developers_guide/DEPLOYMENT_BLUEPRINT.md`.

## Open items

- `my-fiscalmanager-db` holds a closed, finished data set (no new statements are expected), so it has no backup schedule and no dump on the server. The one copy is a dump from 2026-12-20 (taken before the v1.2.1 `raw_id` migration, which re-runs on restore) kept off the server by the owner.
- Secrets leaked in the old git history (Azure key, Google client secret, LlamaCloud key, Aiven and MySQL passwords): rotate them. On 2026-12-10 the repo was recreated with cleaned history (gitleaks: 0 findings); the original repository was deleted on 2026-12-10, so the old history no longer exists anywhere.
- Confirm `https://my.fiscalmanager.uk` is an authorised JavaScript origin of the Google OAuth client (not checkable from here).
- Shutting down the old Render services and Aiven database happens in the owner's own dashboards.
