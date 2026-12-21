# Release process

How a change reaches production, and how production releases are versioned. Versioning starts at **v1.0.0 on 2026-11-24**; earlier deploys were not versioned.

## How changes reach production

The repo has one branch, `main` (owner decision), and one environment, `production`. There is no UAT.

**Pushing to `main` does not deploy.** Coolify builds from `main`, but deploys are started by hand: every deploy in the history is API-triggered, and the v1.0.0 push started nothing (checked 2026-11-24). Deploy with the Coolify MCP `deploy` tool (or the dashboard), **one build at a time**: the backend (`ffz8vsli2ll19ws2g0v21fa9`), wait for it to finish, then the frontend (`ddbm78g07pj06eqnbm83hk9e`). The server is a small laptop; parallel Docker builds compete for it.

Still, `main` is what the next deploy ships, so push only changes that are ready for production, and make every deploy that changes the running apps a versioned release (below). Documentation-only commits need no deploy; list them under `## [Unreleased]` and they ship with the next version.

Before pushing, run the backend tests (`python -m pytest tests` in `backend/`) and, for a frontend change, the frontend tests and `npm run build`; the frontend tests are few, so the build is what catches a broken compile (see `LOCAL_DEVELOPMENT.md`).

## Versioning

[Semantic Versioning](https://semver.org/), `MAJOR.MINOR.PATCH`:

- **MINOR** for a release with features (new screens, new behaviour, new capabilities).
- **PATCH** for a release with fixes only, including copy and visual fixes.
- **MAJOR** for a change that needs manual steps (an environment variable to set in Coolify, a data migration to run by hand, a deploy order, a new Google OAuth origin) or that breaks the API.

The version is the **`VERSION` file at the repo root plus the git tag `vX.Y.Z`**, with a GitHub Release for each tag. The `version` fields in `frontend/package.json` and in `backend/app/main.py` (`FastAPI(version=...)`) are not used and stay as they are.

## Cutting a release

1. **Record the change.** In `CHANGELOG.md`, add lines under `## [Unreleased]` in the group that fits: Added, Changed, Fixed, Removed. Write for the person using the app, not as a commit log.
2. **Version it in the same push.** Bump `VERSION`, rename `## [Unreleased]` to `## [X.Y.Z] - YYYY-MM-DD` and leave a fresh empty `## [Unreleased]` above it. Choose X.Y.Z by the rules above.
3. **Push to `main`, then deploy** the backend and, after it finishes, the frontend (MCP `deploy` with `wait: true`, or the dashboard). Deploy only the app that changed when the other is untouched. If the frontend build dies during `npm ci` with exit code 255 and no npm error, the build helper failed, not the code: retry once (it happened on the v1.0.0 deploy and the retry passed). A failed deploy leaves the previous version running.
4. **Check production.**

   ```bash
   curl -s https://my-api.fiscalmanager.uk/api/health/      # {"status":"healthy",...}
   curl -s https://my.fiscalmanager.uk/ | grep -o '<title>[^<]*'
   ```

   Then open the app and check the screens the release touched.
5. **Tag and publish** the deployed commit:

   ```bash
   git tag -a vX.Y.Z <deployed-commit> -m "vX.Y.Z"   # the commit Coolify deployed
   git push origin vX.Y.Z
   # put the changelog section for X.Y.Z in a file, then:
   gh release create vX.Y.Z --title "vX.Y.Z" --notes-file release-notes.md
   ```

If a release needs manual steps (a MAJOR), do them in Coolify before pushing, and list them at the top of the version's changelog section.

## Hotfix

With a single branch, a hotfix is a PATCH release: fix it, bump `VERSION` by a PATCH with its `## [X.Y.Z] - YYYY-MM-DD` section, push, deploy, check production, then tag and publish as above. If a deploy broke production, roll back to the previous image from Coolify (MCP `deployment` `rollback_images`, then `deploy` with `rollback_to`) while the fix is prepared, and say so in the hotfix's changelog entry.

## Related

- `CHANGELOG.md` and `VERSION` at the repo root.
- `OPERATIONS_RUNBOOK.md`: Coolify resources, verifying the apps, known traps.
- `DEPLOYMENT_BLUEPRINT.md` (local only): environment variables and credentials.
