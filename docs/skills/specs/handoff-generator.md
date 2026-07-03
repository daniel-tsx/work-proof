# Skill Spec — cookd-handoff-generator

**Purpose:** end any significant Cookd session with a consistent, trustworthy
handoff — docs updated, commits accounted for, next steps mapped to the
project's reusable prompts.

**When to use:** automatically at the end of any major task/session; on
request ("write the handoff").
**When not to use:** trivial single-file changes (a normal summary suffices).

## Required inputs

- The session's work (implicit — the skill inspects `git status`/`log` and
  the conversation).

## Required project docs

`docs/agent-prompts/handoff-after-major-task.md` (the format — follow it
verbatim) · `docs/agents/playbooks/architecture-update.md` (which docs a
change makes stale)

## Workflow

Reconcile `git status` + `git log` (commit or explicitly list anything
dangling) → update stale docs per the architecture-update order → write the
seven-part handoff (what was done / commits / what changed where / verified
vs assumed / known issues / blocked-human-only / recommended next tasks with
their matching `docs/agent-prompts/*` prompt) → only for multi-session
efforts, also persist to `docs/agents/handoffs/«date»-«topic».md`.

## Expected outputs

The handoff in the final message (+ optional handoff file); updated docs.

**Files likely touched:** whichever docs the session made stale;
`docs/agents/handoffs/*` (rarely).

## Checks

Whatever the session's changes require (`typecheck`/`lint`/`build`) — the
handoff must report their real results.

## Safety boundaries

No hedged or inflated claims — failed checks reported with output; "verified"
strictly means executed and observed; no pushes.

## Report format

The seven-part handoff itself is the deliverable.

## Example invocation

> We're done with the billing changes for today — run the cookd-handoff-
> generator skill so the next session can pick this up cold.
