# Changelog

All notable changes to Statement Lens are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/). How a release is cut: `developers_guide/RELEASE_PROCESS.md`.

Releases before 1.0.0 were not versioned.

## [Unreleased]

### Changed
- Release process corrected: pushing to `main` does not deploy; deploys are started by hand in Coolify, backend first, then frontend.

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
