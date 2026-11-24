# Release process

How a change reaches production, and how production releases are versioned. Versioning starts at **v1.0.0 on 2026-11-24**; earlier deploys were not versioned.

## How changes reach production

The repo has one branch, `main` (owner decision), and one environment, `production`. **Every push to `main` deploys both apps**: the Coolify GitHub App receives the push webhook and rebuilds the backend and the frontend at `my-api.fiscalmanager.uk` and `my.fiscalmanager.uk`. There is no UAT.

So a push to `main` is a release. Push only changes that are ready for production, and make every push that changes the running apps a versioned release (below). Documentation-only commits also trigger a rebuild, but nothing users see changes; they are listed under `## [Unreleased]` and ship with the next version.

Before pushing a frontend change, run `npm run build` locally; there is no automated test suite to catch a broken build (see `LOCAL_DEVELOPMENT.md`).

## Versioning

[Semantic Versioning](https://semver.org/), `MAJOR.MINOR.PATCH`:

- **MINOR** for a release with features (new screens, new behaviour, new capabilities).
- **PATCH** for a release with fixes only, including copy and visual fixes.
- **MAJOR** for a change that needs manual steps (an environment variable to set in Coolify, a data migration to run by hand, a deploy order, a new Google OAuth origin) or that breaks the API.

The version is the **`VERSION` file at the repo root plus the git tag `vX.Y.Z`**, with a GitHub Release for each tag. The `version` fields in `frontend/package.json` and in `backend/app/main.py` (`FastAPI(version=...)`) are not used and stay as they are.

## Cutting a release

1. **Record the change.** In `CHANGELOG.md`, add lines under `## [Unreleased]` in the group that fits: Added, Changed, Fixed, Removed. Write for the person using the app, not as a commit log.
2. **Version it in the same push.** Bump `VERSION`, rename `## [Unreleased]` to `## [X.Y.Z] - YYYY-MM-DD` and leave a fresh empty `## [Unreleased]` above it. Choose X.Y.Z by the rules above.
3. **Push to `main`.** This starts both deploys. Follow them in Coolify (the MCP `list_deployments` tool or the dashboard) until both apps report `running:healthy`.
4. **Check production.**

   ```bash
   curl -s https://my-api.fiscalmanager.uk/api/health/      # {"status":"healthy",...}
   curl -s https://my.fiscalmanager.uk/ | grep -o '<title>[^<]*'
   ```

   Then open the app and check the screens the release touched.
5. **Tag and publish** the release commit:

   ```bash
   git tag -a vX.Y.Z -m "vX.Y.Z"
   git push origin vX.Y.Z
   # put the changelog section for X.Y.Z in a file, then:
   gh release create vX.Y.Z --title "vX.Y.Z" --notes-file release-notes.md
   ```

If a release needs manual steps (a MAJOR), do them in Coolify before pushing, and list them at the top of the version's changelog section.

## Hotfix

With a single branch, a hotfix is a PATCH release: fix it, bump `VERSION` by a PATCH with its `## [X.Y.Z] - YYYY-MM-DD` section, push, check production, then tag and publish as above. If the push itself broke production, redeploy the previous commit from Coolify while the fix is prepared, and say so in the hotfix's changelog entry.

## Related

- `CHANGELOG.md` and `VERSION` at the repo root.
- `OPERATIONS_RUNBOOK.md`: Coolify resources, verifying the apps, known traps.
- `DEPLOYMENT_BLUEPRINT.md` (local only): environment variables and credentials.
