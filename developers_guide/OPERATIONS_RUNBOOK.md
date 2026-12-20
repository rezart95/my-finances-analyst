# Operations runbook

Statement Lens runs on the owner's self-hosted Coolify instance: a repurposed laptop running Linux on the home LAN (`192.168.0.105`), public through the Cloudflare tunnel described in `CLOUDFLARED_TUNNELS_GUIDE.md`. Coolify labels the server `localhost` (uuid `qi2n73mtqwnkvujdkiyu6wxu`) regardless of where it physically runs. Credentials and every environment variable value are in `DEPLOYMENT_BLUEPRINT.md` (local only).

## Coolify resources

| Resource | UUID | Notes |
|---|---|---|
| Project `my-fiscalmanager` | `rm8dv22rakgob7dxzgze4n8z` | Environment `production` = `q3je7iyae2m68p6i37dfhpeq`. |
| App `backend` | `ffz8vsli2ll19ws2g0v21fa9` | Dockerfile build, base directory `/backend`, port 8000, health check `GET /api/health/`. Domain `https://my-api.fiscalmanager.uk`. Persistent volume at `/app/saved_files`. |
| App `frontend` | `ddbm78g07pj06eqnbm83hk9e` | Dockerfile build, base directory `/frontend`, nginx on port 80, health check `GET /`. Domain `https://my.fiscalmanager.uk`. |
| Database `my-fiscalmanager-db` | `wwefje4vepe743nsi7pxxeai` | `standalone-mysql` (mysql:8), private: reachable only on the `coolify` Docker network, by the uuid as hostname. |
| GitHub App | `uhag95cj2a16qshc0yf1rjpy` (`friendly-fox-...`) | Installed on `rezart95/my-finances-analyst`; the source both apps build from. Pushes do not trigger deploys: deploy by hand (`RELEASE_PROCESS.md`). |

Each app also keeps a Coolify `sslip.io` address (`http://<app-uuid>.217.8.175.225.sslip.io`), HTTP only.

## Verify the apps

From any network:

```bash
curl -s https://my-api.fiscalmanager.uk/api/health/     # {"status":"healthy","service":"bank-statement-processor",...}
curl -s https://my.fiscalmanager.uk/ | grep -o '<title>[^<]*'   # <title>Statement Lens
```

From inside a container, which works whatever the network: Coolify's scheduled task `run_once` (MCP `scheduled_tasks`, `resource=application`, `action=run_once`, `container=<app-uuid>`). The `command` column is `varchar(255)`: longer commands fail with a 500.

## Reach the database

The database has no public port. Run a short Python command in the **backend** container through `run_once`; it already has the driver and network access. Use `PYTHONPATH=/app` so imports resolve against the app, for example:

```bash
PYTHONPATH=/app python -c "from app.models.database import get_engine; from sqlalchemy import text; print(get_engine().connect().execute(text('select count(*) from millennium_transactions_curated')).scalar())"
```

For anything longer than 255 characters, write the script into `/tmp` in base64 chunks with several `run_once` calls, then run it.

## Known issues

- **No backup schedule.** The data set is closed (no new statements), and dumps on the server's own disk protect nothing if that disk fails, so all backup schedules on this server were deleted on 2026-12-20. The one copy is a dump from 2026-12-20 (taken before the v1.2.1 `raw_id` migration, which re-runs on restore) kept off the server by the owner. Re-create a schedule, pointed at off-site storage, if the data starts changing again.
- **Leaked secrets, history cleaned.** The original repository's history held the Azure key, the Google client secret, the LlamaCloud key, the Aiven password and MySQL root and app passwords, plus real statement data. On 2026-12-10 `rezart95/my-finances-analyst` was recreated from a filtered history that keeps only files that still exist (gitleaks: 0 findings), and the original repository was deleted. Coolify's apps still store the old repository's numeric id (`repository_project_id`); it only matters for push webhooks, which do not deploy here. The leaked credentials still need rotating at their providers.
- **No preview env vars.** The backend's preview-scope variables were deleted on 2026-12-20; add them before using pull-request previews.
- **Google sign-in origins** are managed in Google Cloud Console and cannot be checked from here. After any domain change, confirm the new origin is authorised (see `LOCAL_DEVELOPMENT.md`).

## Infrastructure traps

- **Health checks need `curl` in the image.** Neither `python:3.12-slim` nor `nginx:alpine` has `curl` or `wget`; both Dockerfiles install `curl`. Without it Coolify marks the container unhealthy and rolls the deploy back although the app runs.
- **The backend runs as a non-root user.** `backend/docker-entrypoint.py` starts as root only to `chown` the `/app/saved_files` volume to the `app` user (uid 10001), then drops privileges and starts uvicorn. A volume created by an older root image is fixed on the first boot.
- **Schema changes run at startup.** `backend/app/models/migrations.py` adds missing columns and indexes idempotently on every boot (there is no migration framework). Take a database backup before deploying a release that adds one.
- **Coolify's MySQL provisioning can skip the app user.** Once, only `root` was created: the app database and user named at creation silently did not exist. If a fresh database rejects the app user ("Host not allowed", "Access denied", "Unknown database"), connect as root from a container on the same network and run:

  ```sql
  CREATE DATABASE IF NOT EXISTS `myfinances`;
  CREATE USER IF NOT EXISTS 'myfinances'@'%' IDENTIFIED BY '<app password>';
  GRANT ALL PRIVILEGES ON `myfinances`.* TO 'myfinances'@'%';
  FLUSH PRIVILEGES;
  ```

- **`sslip.io` addresses do not work from the home LAN.** Consumer routers cannot loop a request back through their own public IP (NAT hairpin). Test them from an outside network, or use the tunnel domains.
- **A frontend build can die in `npm ci`** with `exit code 255` from `docker exec ... build.sh` and no npm error: the build helper failed, not the code. Retry once; the previous version keeps running meanwhile.
- **Frontend values are build-time.** Changing `REACT_APP_API_URL` or `REACT_APP_GOOGLE_CLIENT_ID` in Coolify needs a frontend redeploy, not a restart.

## Migration history

- **Until 2026-07:** frontend and backend on Render.com, data in an Aiven MySQL database.
- **2026-07-25:** moved to Coolify: both Dockerfiles written, data copied from Aiven to `my-finances-db`, the MySQL grants fixed by hand (above). The step-by-step plan was executed and has been removed; this section and the traps above keep what it taught.
- **2026-08:** Cloudflare tunnel and the custom domain `financial-insights.uk` (`my.` and `my-api.`).
- **2026-11-24:** domain moved to `fiscalmanager.uk`; product renamed Statement Lens with a new logo; versioning starts at v1.0.0.

The old Render services and Aiven database are the owner's accounts, with no API access from here: whether they are shut down has to be checked in their own dashboards.
