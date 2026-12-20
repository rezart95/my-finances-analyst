# Developers' guide

`developers_guide/` is the one central place for Statement Lens's documentation. It is tracked in git except `DEPLOYMENT_BLUEPRINT.md`, which holds production secrets and stays on the owner's machine (gitignored, never staged).

The product was called My Finances Analyst until 2026-11-24. The rename covers the product name only: the repo and the local folder keep the slug `my-finances-analyst`. In Coolify the project is `my-fiscalmanager` and the database `my-fiscalmanager-db` since 2026-12-20 (before: `my-finances-analyst` and `my-fiscalmanager-db`).

## Naming convention

- Markdown files are `UPPERCASE_SNAKE_CASE.md`: no lowercase, no hyphens, no dates in the name.
- Folders are lowercase (`screenshots/`).
- A topic name, not a task name: `RELEASE_PROCESS.md`, not `2026_11_24_VERSIONING_PLAN.md`.
- A plan that has been carried out is not kept here. What it changed is described in the topic document it affected, and in `CHANGELOG.md`.

## What lives where

| Place | Holds |
|---|---|
| `README.md` (repo root) | Product overview, screenshots, how it works, quick start, the current version. |
| `CLAUDE.md` (repo root) | The working reference for agents and developers: architecture, deployment, conventions, known traps. Kept current with the code. |
| `DESIGN.md`, `PRODUCT.md` (repo root) | The design system and the product context. They stay at the root because the design tooling reads them there. |
| `CHANGELOG.md`, `VERSION` (repo root) | The release history and the current version (see `RELEASE_PROCESS.md`). |
| `commands.txt` (repo root) | The owner's local command notes (run commands, table creation, category list). |
| `developers_guide/` | Everything else: architecture, local development, releases, operations, the tunnels. |
| `developers_guide/screenshots/` | Images used by the root README. |
| `docs/` (local, gitignored) | Drafts and session plans. Not shared. |

## Index

| Document | Purpose |
|---|---|
| `ARCHITECTURE_OVERVIEW.md` | One page: components, how a statement becomes charts, the data model, sign-in, how frontend and backend talk. |
| `LOCAL_DEVELOPMENT.md` | Run the backend and frontend locally, the environment variables, creating tables, the Google sign-in origin trap. |
| `RELEASE_PROCESS.md` | How a change reaches production, versioning, and how to cut a release or a hotfix. |
| `OPERATIONS_RUNBOOK.md` | Coolify resources, verifying the apps, reaching the database, known issues and infrastructure traps, migration history. |
| `CLOUDFLARED_TUNNELS_GUIDE.md` | The two Cloudflare tunnels on the Coolify box: config, topology, failure signatures, incident log. Token redacted. |
| `DEPLOYMENT_BLUEPRINT.md` | Local only. Every Coolify resource with its environment variables and credentials, as walked from the live instance. |
