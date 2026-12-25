---
name: review
description: Review an app with six quality agents and fix critical findings, at most three rounds.
argument-hint: <app>
disable-model-invocation: true
---

Review: $ARGUMENTS

You are the orchestrator. Follow the orchestration rules in CLAUDE.md. If the app name is missing and there is more than one app, ask which.

## Round
1. Confirm that typecheck, lint and build pass. If they do not, go back to `/build`.
2. Run at the same time: `code-reviewer`, `security-agent`, `gdpr-agent` and `qa-engineer`.
3. Then run `e2e-test-engineer`, and after it `performance-accessibility`. They use the same port and build folder, so never run them together.
4. Merge the findings into `docs/reviews/<date>-<n>.md`: remove duplicates, keep the highest severity, and note which agent reported each one.
5. Check each KRITIČNO and VISOKO finding against the code yourself. Move the ones that do not hold to "Zavrnjeno" with the reason.

## Fixes
1. Send KRITIČNO findings, and VISOKO findings with a small fix, to the developer who owns the file. Developers with overlapping files work one after another.
2. Then rerun only the agents that reported those findings, the full test suite, and `code-reviewer` on the diff of the fixes. Fixes introduce new faults.
3. **At most three rounds.** In the third, run a Sonnet developer that already failed twice with `model: opus`.
4. If a KRITIČNO finding remains after round three, stop. Show the user the problem, what was tried, and two or three options with your recommendation.

A finding is never closed by weakening a test, lowering its severity or removing a feature without the user's consent.

## Finish
Have `qa-engineer` update `docs/qa/report.md` with the E2E results. Report the verdict, the number of findings per severity with how many were fixed, and what remains open. If nothing critical remains, the next step is `/ship <app>`.
