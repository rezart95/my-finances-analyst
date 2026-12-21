# Architecture overview

Statement Lens reads Bank Millennium statements, extracts every transaction, categorises it and charts the spending. Two independently deployed apps share this repo, backed by one MySQL database, all on a self-hosted Coolify server behind a Cloudflare tunnel.

```
 Browser ──▶ my.fiscalmanager.uk ──▶ frontend (nginx, React build)
    │
    └─────▶ my-api.fiscalmanager.uk ──▶ backend (FastAPI) ──▶ MySQL (my-fiscalmanager-db)
                                            │
                                            ├─▶ Azure AI Document Intelligence (reads the statement)
                                            └─▶ OpenAI (optional, categorisation help)
```

## Components

| Component | Where | What it is |
|---|---|---|
| Frontend | `frontend/` | Create React App (`react-scripts` 5), React 18, Tailwind 3, Recharts, `react-router-dom`, `axios`. Built into static files served by `nginx:alpine` with a plain SPA fallback (no proxy, no `/api` rewrite). |
| Backend | `backend/` | FastAPI (`app.main:app`), Python 3.12, SQLAlchemy 2 over MySQL (`mysql-connector-python`). Runs under `uvicorn` on port 8000 as a non-root user. |
| Database | Coolify `my-fiscalmanager-db` | MySQL 8, private (no public port), reachable only on the `coolify` Docker network. |
| Exports | `saved_files/` | Generated CSV exports. A Coolify persistent volume in production; ephemeral locally. |

## How a statement becomes charts

1. **Upload.** The Scan section sends up to two PDFs or phone photos at a time to the backend (`routers/documents.py`). Accounts that cannot save (visitors) may read 10 files a day, because every page read costs Azure quota.
2. **Read.** `services/document_processor.py` runs the whole read and writes the result to a CSV in the user's export folder. Photos first go through `services/image_processor.py` (orientation fix, OCR preprocessing, conversion to PDF); `services/azure_document_service.py` sends each statement to Azure AI Document Intelligence and returns structured transaction rows.
3. **Review.** The Scan section shows the rows for checking in the browser: corrections are local until saved, the CSV download is built from the corrected rows, and only `WRITE_ALLOWED_EMAILS` accounts can save them (`/files/save-table`), which starts step 4. A made-up sample statement (`frontend/src/components/upload/sampleStatement.js`) runs the same review with no upload.
4. **Store raw.** `services/raw_transaction_service.py` writes the saved rows, with the owner's corrections, into the raw tables.
5. **Curate and categorise.** `services/transaction_curator.py` cleans the rows; `services/transaction_categorizer.py` assigns a category with rules, and asks OpenAI (`gpt-3.5-turbo`) for the harder cases when `OPENAI_API_KEY` is set. Without the key it stays rule-based.
6. **Serve.** `routers/transactions.py` serves the curated transactions; the frontend computes every analysis client-side (`frontend/src/utils/dataProcessing.js`) and draws the Overview, Prices, Habits and Merchants sections.

The headline yearly totals count spending only; salary income is excluded (owner decision, 2026-11-06).

## Data model

| Table | Holds | Rows (2026-08-14) |
|---|---|---|
| `millennium_transactions_raw` | Transactions exactly as read from statements (`models/transaction_raw.py`). | 1,328 |
| `millennium_transactions_curated` | The cleaned, categorised transactions the dashboard reads (`models/transaction_curated.py`). | 1,328 |
| `millennium_combined_statements_raw` | Rows from the combined-statement format, as read. | 2,888 |
| `millennium_combined_statements_curated` | The same, curated. | 2,888 |
| `ExtractedData`, `Users` | Small legacy tables. | 5 each |

The live data covers 17 October 2019 to 31 January 2022.

## Sign-in

Google is the only working sign-in. The browser gets a Google ID token with Google Identity Services (no redirect flow) and posts it to `POST /api/google` (`routers/auth_google.py`). The backend checks the token against Google's tokeninfo endpoint, requires the audience to be `GOOGLE_CLIENT_ID` and the email to be verified, and returns its own JWT (HS256, signed with `SECRET_KEY`, 60 minutes, subject = the lowercased email), which the frontend sends as a Bearer token (`services/api.js`). Any Google account can sign in; there is no allowlist (owner decision).

## Per-user data

Every transaction row carries `user_email`, and every read and write filters on the signed-in user's email: a user sees and changes only what they saved. The table-save endpoint sets the owner from the token and ignores any `user_email` column a client sends. Each curated row stores the id of its raw row (`raw_id`, unique), so a raw row is curated exactly once. CSV exports go to `saved_files/<sha256 of the email>/`, and the download and table endpoints only open plain `*.csv` names inside the caller's folder (`services/user_files.py`). Rows saved before v1.1.0 are assigned at startup to `LEGACY_DATA_OWNER_EMAIL`; rows with no owner are visible to nobody.

Writing is narrower than signing in: only emails in `WRITE_ALLOWED_EMAILS` (default: `LEGACY_DATA_OWNER_EMAIL`) can save or re-categorise (`require_writer` in `routers/auth_dependencies.py`). Visitors can upload and read a statement, which never touches the database, but cannot store anything. The sign-in response carries `user.can_save`.

## How frontend and backend talk

Cross-origin REST calls. `frontend/src/services/api.js` uses `${REACT_APP_API_URL}/api` as its base URL, so in production every call goes from `my.fiscalmanager.uk` to `my-api.fiscalmanager.uk` and depends on the backend's CORS list: the defaults hardcoded in `backend/app/config.py` plus the comma-separated `EXTRA_CORS_ORIGINS` variable.

`REACT_APP_API_URL` and `REACT_APP_GOOGLE_CLIENT_ID` are build-time values baked into the JavaScript bundle (a CRA convention): changing either needs a frontend rebuild, not a restart.

## API routes

All routes are mounted under `/api`: `google` (sign-in), `documents` (statement reading), `transactions`, `files` (download a CSV export, view it as a table, save an edited table, owner only), `health` (`GET /api/health/`, used by Coolify's health check).

## Environments

One environment, `production`, deployed by hand from `main` (pushes do not deploy; see `RELEASE_PROCESS.md`). Coolify can build pull-request previews, but none run and the preview database setting is stale (see `OPERATIONS_RUNBOOK.md`).
