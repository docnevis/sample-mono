---
module: .github/
files: 2
source: 2c8babda494b539a
generated_by: DocNevis (claude-haiku-5-5)
---

# .github/

## Purpose

Defines the GitHub Actions workflow that runs docnevis on this repository, plus a Dependabot config that opens weekly pull requests for newer Action releases: it reports outdated docs and fails the check on pull requests, and on pushes to main it opens or updates a pull request with doc fixes.

## Key files

- `.github/dependabot.yml`: weekly Dependabot check for `github-actions` updates.
- `.github/workflows/docs.yml`: Triggers on pull_request and push to main, sets permissions and concurrency, checks out the repo with full history, and runs docnevis/docnevis@v0.1.9 with mode and fail-on chosen by event type.

## Public surface

- Workflow name `Docs` (job `docnevis`), triggered by pull_request and push to branches main
- Action `docnevis/docnevis@v0.1.9` invoked with env ANTHROPIC_API_KEY from secrets and inputs `mode` and `fail-on`
- Workflow file is marked as added by `docnevis init`

## How it works

The workflow runs on ubuntu-latest. It checks out the repository with fetch-depth 0 so the action can compare a pull request against its base. The docnevis action runs in 'report' mode with fail-on 'any' for pull requests, so outdated docs fail the check. On pushes to main it runs in 'pr' mode with fail-on 'never', which opens or updates a pull request containing doc fixes without failing the run. Concurrency groups runs by github.ref; cancel-in-progress is enabled only for pull_request events, so a newer push waits rather than cancelling an in-flight run.

## Watch out for

- Both files are added by `docnevis init`; edits may be overwritten when it is regenerated.
- Mode and fail-on are chosen by expression on github.event_name; changing one without the other changes whether PRs fail or pushes stay green.
- `actions/checkout@v7` is not pinned to a full version or SHA, and `docnevis/docnevis@v0.1.9` is an exact tag but still not a SHA; Dependabot will open pull requests when either has a new release.
- fetch-depth: 0 is required for the base comparison on pull requests; a shallow checkout breaks it.
- Permissions grant contents: write and pull-requests: write, needed for pushing branches and opening PRs on push events.
- The job needs the ANTHROPIC_API_KEY repository secret; without it the action cannot run its AI steps.
- Concurrency behaviour differs by event: pull_request runs cancel older in-progress runs, while push runs queue and replace only waiting runs.
