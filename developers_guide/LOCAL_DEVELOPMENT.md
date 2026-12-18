# Local development

You need Python 3.12, Node.js 18 or later, a reachable MySQL database and an Azure AI Document Intelligence resource.

## Environment

The backend reads a `.env` file at the **repo root** (`backend/app/config.py` loads `../.env` relative to `backend/`). It is gitignored; never commit it.

| Variable | Needed for | Notes |
|---|---|---|
| `DATABASE_URI` | everything | `mysql+mysqlconnector://user:password@host:3306/dbname` |
| `AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT`, `AZURE_DOCUMENT_INTELLIGENCE_KEY` | reading statements | The Azure resource that extracts transactions. |
| `GOOGLE_CLIENT_ID` | sign-in | Must match the frontend's `REACT_APP_GOOGLE_CLIENT_ID`. |
| `GOOGLE_CLIENT_SECRET` | nothing | Set in production but read by no code; safe to remove. |
| `SECRET_KEY` | everything | Signs the backend's JWTs. Required, at least 32 characters: the backend refuses to start without it. Generate one with `python -c "import secrets; print(secrets.token_hex(32))"`. |
| `LEGACY_DATA_OWNER_EMAIL` | data from before v1.1.0 | Google account email that owns transaction rows saved before rows carried an owner. On startup such rows are assigned to it; without it they stay hidden from everyone. |
| `WRITE_ALLOWED_EMAILS` | saving | Comma-separated Google emails allowed to save or re-categorise transactions. Defaults to `LEGACY_DATA_OWNER_EMAIL`; everyone else gets 403. |
| `OWN_ACCOUNT_BENEFICIARIES` | optional | Comma-separated beneficiary strings of your own accounts; an `INTERNAL TRANSFER IN` from one of them is categorised as Incoming Payment. Kept out of the code because they contain an address. |
| `OPENAI_API_KEY` | optional | Categorisation help for hard cases; without it categorisation is rule-based only. |
| `EXTRA_CORS_ORIGINS` | optional | Comma-separated origins added to the CORS defaults (`localhost:3000` and `127.0.0.1:3000` are already allowed). |
| `LLAMA_CLOUD_API_KEY` | nothing | Legacy; not read by the code. |

The production values live in Coolify and in `DEPLOYMENT_BLUEPRINT.md` (local only).

The frontend reads `REACT_APP_API_URL` and `REACT_APP_GOOGLE_CLIENT_ID` at build time. Locally, `REACT_APP_API_URL` can stay unset: on `localhost` the app falls back to `http://localhost:8001` (`frontend/src/utils/constants.js`). Put `REACT_APP_GOOGLE_CLIENT_ID` in `frontend/.env.local`.

## Run

```sh
# Backend, from the repo root
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8001

# Frontend, in a second terminal
cd frontend
npm install
npm start          # http://localhost:3000
```

## Create the tables

On an empty database, create the transaction tables from the models:

```sh
cd backend && python -c "from app.models.database import Base, get_engine; from app.models.transaction_raw import MillenniumTransactionRaw; Base.metadata.create_all(bind=get_engine())"
cd backend && python -c "from app.models.database import Base, get_engine; from app.models.transaction_curated import MillenniumTransactionCurated; Base.metadata.create_all(bind=get_engine())"
```

Maintenance scripts, run from `backend/` against whatever `DATABASE_URI` points at:

- `scripts/check_schema.py` lists the actual columns of the curated table.
- `scripts/fast_recategorize.py` re-categorises the existing curated transactions in place, without reprocessing statements.
- `scripts/update_descriptions.py` re-applies the description cleaning to existing curated rows.
- `app/scripts/reprocess_all_transactions.py` and `app/scripts/fix_duplicate_curated_transactions.py` **clear the curated table** and rebuild it from the raw rows (the second makes sure every raw row is curated exactly once).

Each writes to the database it is pointed at, so check `DATABASE_URI` before running one.

## The Google sign-in origin trap

Google Identity Services only works on origins listed under **Authorised JavaScript origins** for the OAuth client in Google Cloud Console. `http://localhost:3000` must be listed for local sign-in, and every production origin (today `https://my.fiscalmanager.uk`) must be too. A missing origin shows up as a sign-in button that fails with an origin error in the browser console, not as a backend error. Origins cannot be checked from this repo; check the console when sign-in breaks after a domain change.

## Tests

`backend/tests/` holds the tests for the code that keeps data private and correct: file-path checks, per-user filtering, saving, curation, the visitor reading allowance and the AI prompt. They run on in-memory SQLite, with no MySQL, Azure or OpenAI:

```sh
cd backend && pip install -r requirements-dev.txt && python -m pytest tests
```

The frontend has no tests (`npm test` is CRA's unused default; `backend/app/scripts/test_categorizer.py` is a manual script). Before a release, build the frontend (`npm run build`) to catch compile errors, and check the affected screens by hand. The upload limits (2 files, the allowed formats) live in `backend/app/routers/documents.py` and are mirrored in `frontend/src/components/upload/useDocumentUpload.js`: change both together.
