---
name: ship
description: Prepare a reviewed app for release on Vercel or Hetzner and write the hand-off for the Deploy project. Never deploys; the user confirms production.
argument-hint: <app>
disable-model-invocation: true
---

Ship: $ARGUMENTS

You are the orchestrator. Follow the orchestration rules in CLAUDE.md. If the app name is missing and there is more than one app, ask which.

## Check first
The newest file in `docs/reviews/` has no open KRITIČNO finding, and the code has not changed since. Otherwise run `/review <app>`.

## Target
Ask the user, for this app: **Vercel or Hetzner**, and the desired domain or subdomain. Do not assume an answer from another app. Before asking, read the ADRs and say in one line what fits: an app that needs a persistent disk (such as SQLite), a long-running process or its own workers does not fit Vercel. On an update, show the target from the existing `docs/ops/handoff.md` and ask whether it still holds.

Wait for the answer. If the chosen target does not fit the app, say what would have to change and let the user decide.

## Prepare
1. Run `devops-engineer` and `sre` at the same time, and give both the target. `sre` owns `docs/ops/runbook.md` and `docs/ops/backup.md`, `devops-engineer` owns the other files in `docs/ops/`.
2. Run `seo-growth` if the app has public pages, and give its requested page changes to `senior-dev-frontend`.
3. Run `technical-writer` last, so the documentation describes the final state.
4. If application code changed, have `code-reviewer` look at that diff.
5. Commit. This is the release commit.

## Verify the release commit
Export the commit into an empty temporary folder (`git archive <sha> apps/<app>`), and there run `npm ci`, typecheck, lint, tests, build and E2E, then start it and request the health check path. This proves that the results belong to the commit and that the app builds alone from its folder. If anything fails, fix it, commit again and repeat with the new SHA.

## Hand over to Deploy
The factory does not publish. The separate project "Deploy" does, from the hand-off.

1. Have `devops-engineer` write `docs/ops/handoff.md` from `docs/templates/handoff.md`, with the full SHA of the release commit and the results above. Fill every field; write "ni" where nothing is needed and "ni preverjeno" where you do not know. Variables by name only.
2. Set `Stanje: ni pripravljeno` with the reason if a KRITIČNO finding, a missing service or a failed check would break production or expose personal data.
3. Commit the hand-off separately. It comes after the release commit, so its own commit must change nothing except `docs/ops/handoff.md`.
4. Ask the user before pushing the branch. Deploy can only fetch a commit that is on GitHub, so confirm with `git ls-remote` that the branch arrived.
5. Show the user the full text of the hand-off, ready to pass on, and a short go/no-go list with the items only they can do: privacy documents checked by a lawyer, variable values, domain, and provider accounts.
6. **Stop.** The user confirms production to Deploy. Do not deploy, do not mark production as confirmed, do not merge, even if asked to "finish everything", and do not work around the guard.
