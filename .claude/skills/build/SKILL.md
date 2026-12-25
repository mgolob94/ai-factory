---
name: build
description: Build a planned app in waves of parallel developer agents, each on its own files.
argument-hint: <app> [task IDs]
disable-model-invocation: true
---

Build: $ARGUMENTS

You are the orchestrator. Follow the orchestration rules in CLAUDE.md. If the app name is missing and there is more than one app, ask which.

## Check first
- `docs/spec.md` has `Status: potrjeno`. If not, stop and ask the user to approve it.
- `docs/tasks.md` exists. If not, run phase 2 of `/new-app`.
- You are on the branch `feat/<app>`, or a feature branch for this change. Never build on `main`.

## Scaffold, only if `apps/<app>/package.json` is missing
1. Run `create-next-app` in a temporary directory, because it refuses a folder that already has files. Use TypeScript, Tailwind, ESLint, App Router, `src/`, npm, and no git.
2. Copy the result into `apps/<app>/` without overwriting `docs/`. Set the package name. Remove the template README text, demo SVGs and fonts, and add `!.env.example` to the app's `.gitignore`, because the template ignores every `.env*` file.
3. Install the dependencies listed in `docs/architecture.md` and check their peer ranges, since the newest TypeScript or ESLint is not always supported yet. Run `npx shadcn` yourself, because it changes `package.json`. If its registry is unreachable, `ux-ui-designer` writes the components by hand.
4. Add the scripts `typecheck`, `test` and `test:e2e`, plus Vitest and Playwright.
5. Confirm that typecheck, lint and build pass, then commit.

## Waves
For each wave in `docs/tasks.md`:
1. Take the tasks whose dependencies are done. Run three to six agents at once, and only when their files do not overlap.
2. Give each agent its task ID, the app path, its exclusive files, the criteria and the ADRs that matter.
3. Dependencies are installed by you between waves, never by two agents at once.
4. When the wave ends, run typecheck, lint, tests and build yourself. Do not rely on the agents' word.
5. Send a failure back to the agent that owns the file, with the exact output.
6. Update the status in `docs/tasks.md` and commit the wave.

`ux-writer` runs in the first wave when the plan fixes the message keys, otherwise after the screens exist. Skip agents the app does not need, and say which.

## Finish
Report what works, what does not, and how to start the app locally. The next step is `/review <app>`.
