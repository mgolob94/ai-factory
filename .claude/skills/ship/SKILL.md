---
name: ship
description: Prepare a reviewed app for release with CI, runbook, SEO and docs. Never deploys; the user confirms production.
argument-hint: <app>
disable-model-invocation: true
---

Ship: $ARGUMENTS

You are the orchestrator. Follow the orchestration rules in CLAUDE.md. If the app name is missing and there is more than one app, ask which.

## Check first
The newest file in `docs/reviews/` has no open KRITIČNO finding, and the code has not changed since. Otherwise run `/review <app>`.

## Prepare
1. Run `devops-engineer` and `sre` at the same time. `sre` owns `docs/ops/runbook.md` and `docs/ops/backup.md`, `devops-engineer` owns the other files in `docs/ops/`.
2. Run `seo-growth` if the app has public pages, and give its requested page changes to `senior-dev-frontend`.
3. Run `technical-writer` last, so the documentation describes the final state.
4. Run typecheck, lint, tests, build and E2E again. If application code changed, have `code-reviewer` look at that diff.
5. Write `docs/ops/release.md`: what is released, check results, open findings, variables to set, migrations, release steps and rollback steps.

## Hand over
1. Commit to the feature branch. Ask before pushing the branch and opening a pull request.
2. Show the user a short go/no-go list, including the items only they can do: privacy documents checked by a lawyer, production variables, domain, and provider accounts.
3. **Stop.** Production is the user's decision and the user's action: they merge the pull request or run the deployment themselves. Do not deploy, even if asked to "finish everything", and do not work around the guard.
