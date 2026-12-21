# Changelog

All notable changes to Statement Lens are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/). How a release is cut: `developers_guide/RELEASE_PROCESS.md`.

Releases before 1.0.0 were not versioned.

## [Unreleased]

## [1.3.1] - 2026-12-21

### Removed
- The totals strip (transactions, money in, money out, net) above the Scan page's review: it added little, and on a phone it pushed the transactions down.

### Fixed
- Amounts read with their currency ("-9.90 PLN") now show signed, without the currency code, like the rest. Saving was not affected.

## [1.3.0] - 2026-12-21

### Changed
- The Scan page now has three states. After a read, the review takes the whole page: the file and date range, the statement's totals (money in, money out, net) and the transactions, with the upload area and the help column gone. "Scan another" goes back, and asks first when there are corrections.
- The transactions show date, description, type and one signed amount, with nothing cut off; every other field is behind "Details". On a phone each transaction is a card.
- While a statement is read, the page shows the real upload percent, then the coral read line over a page and the seconds actually elapsed, instead of a bar that stopped at 95% with an invented estimate.

### Fixed
- Download CSV now exports the corrected rows; it used to download the file as first read, dropping every correction.
- Esc while correcting a value puts back the value from before instead of keeping the change. Corrected values are marked and can be undone one at a time.
- "Read statement" could be pressed again after a read, spending reading quota on the same file.

### Added
- "Try a sample statement": a made-up March 2021 statement to try the checking step without a Bank Millennium statement. Nothing is sent.
- Visitors are told up front that the demo reads 10 files a day and stores nothing.
- After saving, "Open the analysis" goes to the Overview.
- The frontend's first tests, for the statement helpers (amounts, totals, CSV).

## [1.2.1] - 2026-12-20

### Fixed
- Each categorised transaction now records which saved row it came from, so deleting a row or two saves at once can no longer pair transactions with the wrong data or categorise a row twice. Existing rows are linked once at startup.
- The visitors' daily allowance of 10 files is kept in the database, so a restart or deploy no longer resets it.

### Removed
- Unused production settings: `GOOGLE_CLIENT_SECRET`, `LLAMA_CLOUD_API_KEY`, the stale CORS origins and the backend's preview-scope variables.

## [1.2.0] - 2026-12-18

### Fixed
- Uploading three or more files, or a WebP image, no longer fails: the Scan screen now offers what the server reads (two files at a time; PDF, JPG, PNG, BMP, TIFF, HEIC).
- The first request after a quiet night no longer fails: idle database connections are checked before reuse.
- AI categorisation is now told which categories exist, so it can pick one instead of falling back to Other.
- An expired sign-in during a scan now returns to the sign-in page instead of showing an error.

### Added
- The owner can save extracted transactions from the Scan screen; the dashboard reloads with them. Everyone else still sees saving turned off.
- Visitors can read 10 files a day, so one account cannot use up the monthly Azure quota.
- Backend tests for per-user data, file access, saving, curation and the visitor allowance.

### Changed
- Requests that wait on Google or the database no longer hold up other requests.

### Removed
- The unused progress, processing-status and re-categorise endpoints, unused settings and frontend helpers.

## [1.1.1] - 2026-12-10

### Security
- The sample transaction on the landing page no longer shows a real account number or card digits.
- Removed `backend/static/`, a 2025 frontend build the API still served at its root, with source maps and an unredacted copy of that sample.

## [1.1.0] - 2026-12-10

### Security
- Each user now sees only their own transactions. Before, any signed-in Google account could read, add to and re-categorise every transaction in the database. Rows saved before this release are assigned to the owner set in `LEGACY_DATA_OWNER_EMAIL`.
- Visitors can sign in and read a statement, but only accounts in `WRITE_ALLOWED_EMAILS` (by default the owner) can save transactions or re-categorise them; the API refuses everyone else, so no visitor data reaches the database.
- CSV exports are stored per user and can only be downloaded or opened by the user who created them.
- Removed the unused username and password sign-in, including an endpoint that let anyone create an account without signing in.
- Sign-in now also requires Google to report the email as verified.
- The backend refuses to start without a `SECRET_KEY` of at least 32 characters, instead of falling back to a public default.
- Uploaded photos are decoded only as JPEG, PNG, BMP or TIFF, whatever their contents claim to be, and Pillow is upgraded to 13.0.0, which fixes memory-corruption bugs in its image decoders.
- The backend container runs as an unprivileged user and no longer ships a C compiler.
- Backend dependencies upgraded (FastAPI, Starlette, python-multipart, mysql-connector-python, python-dotenv) and unused ones removed (LangChain, the old Form Recognizer SDK, mysqlclient, python-jose); `pip-audit` reports no known vulnerabilities.
- The public detailed health check no longer reveals how many transactions are stored, and error responses no longer include internal error text.
- The frontend no longer prints the sign-in token to the browser console; axios and React Router upgraded.
- Editor settings (`.vscode/`), which held an old database password, are no longer tracked.

### Changed
- Release process corrected: pushing to `main` does not deploy; deploys are started by hand in Coolify, backend first, then frontend.
- The rule that recognises transfers from your own accounts reads them from `OWN_ACCOUNT_BENEFICIARIES` instead of the code.

## [1.0.0] - 2026-11-24

The baseline: everything in production on this day, under the new name.

### Name and brand
- The product is now **Statement Lens** (formerly My Finances Analyst). The rename covers the product name; the repository and deployment keep the slug `my-finances-analyst`.
- A new logo, the lens mark: a magnifier's glass passing over a statement page, with the line being read in coral. It replaces the scan mark everywhere: the app, the landing page, the favicon and the home-screen icons, in three versions drawn for large, header and favicon sizes.
- Live at https://my.fiscalmanager.uk (previously my.financial-insights.uk).

### Reading statements
- Bank Millennium statements as PDFs (up to 200 files at once) or phone photos, with photo orientation corrected before reading.
- Every transaction read by Microsoft Azure AI Document Intelligence, with live progress while it reads.
- Each transaction sorted into a category by rules, with optional AI help for the harder cases.
- The extracted transactions shown as an editable table and downloadable as CSV.

### Analysis
- Overview: headline figures (yearly totals count spending only, not salary received), monthly spending across 2020 and 2021, salary against rent, and what changed between the two years.
- Prices: the average cost of a purchase in each category and how everyday essentials got pricier.
- Habits: how often you bought in each category, pandemic purchases, daily eating and grocery habits.
- Merchants: where you paid most often and how the big grocery chains compare.
- Runs on 1,328 real transactions from October 2019 to January 2022.

### App
- Designed for the phone first: a bottom tab bar on mobile, a sidebar on desktop; installable as an app.
- Google sign-in; any Google account can sign in.
- Self-hosted on Coolify behind a Cloudflare tunnel.

### Project
- Documentation gathered in `developers_guide/` with one naming convention; the executed 2026-07 migration plan removed.
- Versioning starts: `VERSION`, this changelog, git tags and GitHub Releases.
- Removed three one-off migration scripts that carried database passwords.
