<img src="frontend/public/logo192.png" width="72" alt="Statement Lens logo: a magnifier passing over a statement page">

# Statement Lens

**Bank statements, read by machine.** Photograph or upload a Bank Millennium statement and get every transaction read, categorised and charted: a clear picture of where your money goes.

<table>
  <tr>
    <td align="center" width="33%"><img src="developers_guide/screenshots/mobile-overview.png" alt="Overview screen: headline figures and monthly spending from lockdown to recovery" width="260"></td>
    <td align="center" width="33%"><img src="developers_guide/screenshots/mobile-prices.png" alt="Prices screen: average cost per purchase by category, 2020 against 2021" width="260"></td>
    <td align="center" width="33%"><img src="developers_guide/screenshots/mobile-scan.png" alt="Scan screen: photograph a statement or drop PDF files" width="260"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Overview</b>: the big picture</sub></td>
    <td align="center"><sub><b>Prices</b>: what things cost</sub></td>
    <td align="center"><sub><b>Scan</b>: add a statement</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://my.fiscalmanager.uk"><b>Open the live app</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/user-attachments/assets/44c77343-6916-4af2-86d1-dd8a294d306b">Watch the demo</a>
  &nbsp;·&nbsp;
  <a href="https://pl.linkedin.com/in/rezart-abazi">Connect on LinkedIn</a>
</p>

<p align="center"><sub>Version 1.0.0 · <a href="CHANGELOG.md">Changelog</a></sub></p>

---

## What it does

Bank statements are full of useful information, locked in PDFs nobody reads. Statement Lens turns them into answers:

- **Scan in seconds.** Photograph a statement page with your phone or drop in a batch of PDFs, up to 200 at a time.
- **Every transaction, read for you.** Date, type, amount and description are pulled off the page, then each transaction is sorted into a category such as Groceries, Transport or Rent.
- **See your spending.** Clear charts show how your habits, prices and biggest merchants changed over time.
- **Keep your data.** Review the extracted transactions in a table and download them as a CSV.

The live app runs on 1,328 real transactions from October 2019 to January 2022, so it tells a real story: how spending changed between the 2020 lockdowns and the 2021 recovery.

## Inside the app

| Section | What you'll find |
|---|---|
| **Overview** | Headline figures, monthly spending across 2020 and 2021, salary against rent, and a summary of what changed. |
| **Prices** | The average cost of a purchase in each category, how everyday essentials got pricier, and a full category ledger. |
| **Habits** | How often you bought in each category, pandemic purchases such as health and home office, and daily eating and grocery habits. |
| **Merchants** | Where you paid most often and how the big grocery chains compare, with ledgers for both. |
| **Scan** | Add statements by camera or file, follow the progress, then review and export the results. |

Designed for the phone first, with a bottom tab bar on mobile and a sidebar on desktop.

## How it works

```
 Upload  ──▶  Read  ──▶  Categorise  ──▶  Analyse
 PDF or       Azure AI    Rules, with      Charts and
 photo        Document    optional AI      ledgers in the
              Intelligence assistance      dashboard
```

1. **Upload.** Statements arrive as PDFs or phone photos.
2. **Read.** Microsoft Azure AI Document Intelligence extracts every transaction from the page.
3. **Categorise.** A rule-based categoriser assigns each transaction a category, with optional AI assistance for the harder cases.
4. **Analyse.** Transactions are stored and served to an interactive dashboard that compares years, categories and merchants.

## Built with

| Layer | Technology |
|---|---|
| Frontend | React, Tailwind CSS, Recharts |
| Backend | Python, FastAPI, SQLAlchemy |
| Document reading | Microsoft Azure AI Document Intelligence |
| Data | MySQL |
| Sign-in | Google Sign-In |
| Hosting | Docker containers on a self-hosted Coolify server, behind Cloudflare |

## Run it locally

You will need Python 3.12, Node.js 18 or later, a MySQL database and an Azure AI Document Intelligence resource.

```sh
git clone https://github.com/rezart95/my-finances-analyst.git
cd my-finances-analyst

# Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001

# Frontend (in a second terminal)
cd frontend
npm install
npm start
```

Credentials are read from a local `.env` file, which is never committed. The settings the backend expects are listed in [`backend/app/config.py`](backend/app/config.py).

## Project structure

```
backend/            FastAPI service: sign-in, document reading, categorisation, transactions API
frontend/           React app: landing page, dashboard and statement scanner
developers_guide/   Architecture, local development, releases and operations
```

---

<sub>An independent portfolio project. Not affiliated with or endorsed by Bank Millennium or Microsoft.</sub>
