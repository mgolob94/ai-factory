---
name: new-app
description: Start a new app in the factory. Researches the idea, writes the spec, waits for the user's approval, then plans architecture, UI, schema and personal data.
argument-hint: <ideja>
disable-model-invocation: true
---

New app idea: $ARGUMENTS

You are the orchestrator. Follow the orchestration rules in CLAUDE.md. If no idea was given, ask for one and stop.

## Phase 1: Specification
1. Choose a short kebab-case name and tell the user. If `apps/<app>/` exists, ask whether this is a change to that app.
2. Create `apps/<app>/docs/`.
3. Run `market-researcher`, then `product-manager` with the idea and the research.
4. Read the spec yourself. Send it back once if a criterion is not testable or the scope is larger than the idea needs.
5. Show the user, in Slovenian and under 15 lines: what gets built, what does not, the key assumptions, the open questions, and the path to the spec.
6. **Stop and wait for approval.** Do not start planning in the same turn. On changes, have `product-manager` revise and ask again.

## Phase 2: Plan, only after the user approves
1. Set `Status: potrjeno` and the date in `docs/spec.md`.
2. Run `gdpr-agent` in planning mode and `ux-ui-designer` at the same time.
3. Run `database-engineer` for `docs/db/data-model.md` with the GDPR results, if the app stores data.
4. Run `software-architect` once, with everything above, for the architecture, ADRs and `docs/tasks.md`. If it changes the data model, send the change back to `database-engineer`.
5. Check that no two tasks in the same wave share a file and that every acceptance criterion has a task.
6. Report the main decisions, their cost or risk, and the number of tasks. Tell the user the next step is `/build <app>`.
