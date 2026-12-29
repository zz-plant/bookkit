# Design Notes: why the invariants exist

`AGENTS.md` has the rules, and this document explains them. If you are changing a schema, frame, validator, or compiler behavior, read the relevant invariant here first.

## The core claim

A book is a **specification that compiles**. Content has to have structure before anyone can verify it, diff it, or rebuild it, in the same way that source has to typecheck before it ships. The invariants below protect that structure.

## Invariant 1 — Mechanism identity is stable

Slugs are durable identifiers. Chapter text references a mechanism by slug; tools bind to a mechanism by slug; glossary entries list mechanisms by slug; the prerequisite graph is built on slugs.

**Why:** everything else (prose, examples, even `is`/`isNot` boundaries) can be replaced, as long as the slug still means the same thing. If a slug meant one thing in release 1 and another in release 2, everything that refers to it would change meaning without notice. So redefining a mechanism is a breaking change, and you can trace it through one file: the mechanism's own frontmatter.

## Invariant 2 — Frames are enforceable

A frame (intervention, field-guide, runbook) declares required sections. Enforcement is **structural**: the overview chapter must contain the required headings, and the validator checks the heading list against the frame declared in `book.config.ts`.

**Why:** nobody can check "the author shall convey ownership". A script can check "the `ownership` heading must exist in `00-overview.mdx`".

## Invariant 3 — Examples are replaceable

Changing an example must not change the mechanism's function. The optimizer flags examples that restate a mechanism's signature terms instead of illustrating the mechanism in a fresh domain.

**Why:** examples often come from current events and go out of date. If a mechanism's *meaning* depends on its example, it goes out of date too. When examples can be swapped, the mechanism's boundaries and predictions define it.

## Invariant 4 — Ordering is graph-based

Read order is derived from declared `prerequisites` and mechanism references; there is no single canonical sequence inside the schema. The suggestion layer proposes missing prerequisite edges and the compiler surfaces them.

**Why:** readers start in different places. A graph records what depends on what (runbook → activation, prerequisite mechanisms → dependent chapters) without forcing one path on everyone. It also lets a check find a chapter that can't be reached or comes too early.

## Invariant 5 — Action primitives are executable

Toolkit primitives must be ≤10 minutes, failure-resilient, and non-heroic. The schema rejects a `timeboxMinutes` over 10.

**Why:** people don't carry out a tool that asks for an hour of willpower. A team can rehearse a 10-minute procedure, which is what drill coverage measures.

## AI governance: "AI may propose; the compiler decides"

The suggestion layer (`packages/astro-bookkit/src/suggestions/`) is deterministic: it proposes candidate mechanisms, prerequisite edges, example swaps, and runbook coverage findings. **Nothing AI-generated may bypass a validator.** A proposed mechanism is a draft until a human author records it and triggers recompilation.

**Why:** a person and a fixed set of checks make the decision, so the compiler's guarantees do not depend on the model being right.

## Error philosophy

Errors are `NormalizedErrorPayload`s with five parts: `machineCode`, `humanSummary`, `location`, `failingRule`, `nextAction`. The `nextAction` is mandatory. Each payload also carries a `severity` (`error` or `warning`) and a `gateLevel` (`blocking` or `advisory`), and MCP tool failures use the same shape.

**Why:** "validation failed" leaves the author guessing. "Frame runbook is missing required step ownership; add the Ownership heading to chapters/00-overview.mdx before validating again" tells them what to do.

## The runbook frame (2026-09-04)

The runbook frame + runbook schema fields (owner, reviewEveryDays, drills, escalation, satisfies, runbookSteps) extend the same five invariants to operating procedures. `satisfies` is machine-checkable coverage but **not evidence**; `drills` are the evidence. So the compliance matrix shows "coverage," never "certification." The drill-coverage analyzer is a governance gate, and passing it doesn't certify compliance.

Boundaries kept:
- One `runbook` frame in the engine registry, never one per team.
- Runbook fields are optional with defaults; teaching books are untouched.
- Release-diff checks are computable at HEAD; they never reconstruct past state.

## Changelog

See [`CHANGELOG.md`](../CHANGELOG.md) for dated, documented behavior changes.