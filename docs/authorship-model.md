# The Book as Software

In Bookkit, a book is a specification that compiles into the formats readers use. This document describes how an author works that way.

---

## The problem

Documentation systems render markdown into HTML. They can't tell you:

- Does this chapter cover the structural steps it claims to?
- Are these concepts properly bounded?
- If you swap an example, does the mechanism still mean the same thing?
- If the technology stack changes, does the book still work?

Traditional publishing treats a book as finished when it's printed. After that, the content goes out of date, and keeping the structure consistent depends on people remembering it.

---

## Pillar 1: Authorship as framing

In traditional publishing, an author writes prose and hopes the reader finds the structure. In Bookkit, the author starts by declaring two things:

### Frames

A **frame** is a sequence of steps that every book in a given domain must cover. For example, an intervention book must include Recognition, Exoneration, Mechanism, and Agency. The compiler checks that these steps appear as headings. Mentioning them in a paragraph doesn't count.

### Mechanism contracts

Each named concept in the book is a mechanism, with its own contract:

- **Boundaries** (`is` / `isNot`): what the mechanism covers and what it excludes.
- **Predictions**: testable claims about what happens when the mechanism is active.
- **Tests**: questions you can ask to verify the mechanism is real.

Because the boundaries are written down, a mechanism can mean the same thing on page 1 and page 200.

| Traditional | Bookkit |
|---|---|
| Author writes chapters | Author declares frame steps and mechanism contracts |
| Reader discovers structure | Compiler validates structural presence |
| Concept meaning drifts over time | Mechanism boundaries are machine-checked |

---

## Pillar 2: The recompilable book

A Bookkit book can be rebuilt at any time, because its three layers are kept apart:

| Layer | Owns | What it holds |
|---|---|---|
| **Author decisions** | Choices that are few and hard to reverse | Pedagogical strategy, mechanism boundaries, reader objectives |
| **Engine logic** | Reusable expression | Rendering, search, exports, AI integration, MCP |
| **Content bindings** | Replaceable data | Chapters, examples, glossary, tools: structured MDX with typed frontmatter |

An engine upgrade, such as a new export format or MCP tool, reaches every book without touching its content. Content edits don't break the build.

**Constraints, and what holds each one:**

- **Actions take 10 minutes or less.** The toolkit schema rejects a `timeboxMinutes` over 10 (`TIMEBOX_TOO_LONG`), whatever `constraints.actionPrimitiveMaxMinutes` says.
- **Reading order is a graph over the chapters.** Chapters are read in file order (or `order:`), and `prerequisites:` connect them. The engine proves that chapters form a directed acyclic graph (`detectCycles`; `PREREQUISITE_CYCLE` is a blocking error), an unknown prerequisite is an error once the book is published, one that comes after its chapter is a warning, and readers see a chapter's prerequisites as "Read first". `constraints.orderingModel` records the intent.
- **Mechanisms declared in `book.config.ts` match content bindings.** The author commits to the book's mechanism commitments and target range (`constraints.mechanismCountTarget`); the validator proves that declared mechanisms exist (`UNKNOWN_MECHANISM`), that content mechanisms are declared in config (`UNLISTED_MECHANISM`), and that the mechanism count satisfies the declared target constraint (`MECHANISM_COUNT_TARGET`).
- **Frames are structurally enforceable.** The overview chapter is checked against required frame steps (`FRAME_STEP_MISSING` warning); standalone documents checked via `bookkit check --frame` or `validateFrameSteps` enforce required steps as blocking errors.
- **Examples are swappable.** Changing an example must not change the mechanism it illustrates. `check:suggestions` flags an example that restates its mechanism's definition; it advises and never fails a check, and no check reads `constraints.examplesMustBeSwappable`.
- **A model may draft a chapter; it does not decide the book.** A chapter's prose is a content binding, so `bookkit draft` lets writer models draft a stub and judge models choose between the drafts. The stub's claim, the mechanism contracts, and the reading order stay author decisions: a draft keeps the stub's slug, title, status, and prerequisites, binds only mechanisms the book defines (`UNKNOWN_MECHANISM`), and has to pass the chapter's checks before a judge reads it. No check can tell whether a draft says what the author would say. That is the judges' question, and then the author's: a draft reaches the chapter only through `bookkit draft apply`.

---

## Pillar 3: Machine-parseable content

People read the book, and programs and AI agents can query and check it too. The content has enough structure for a tool to answer these without guessing:

- Validate structure: "Does this book cover its required frame steps?"
- Check boundaries: "Do these mechanism definitions overlap?"
- Discover content: "What mechanisms does this book define, and what tools are bound to each?"
- Trigger builds: "Compile this book and generate the export artifacts."

---

## What changes for the author

- `validate` checks the frame steps, so nobody has to remember them.
- You can change a case study without changing the mechanism it illustrates.
- The same content compiles into web, PDF, EPUB, or API output.
- Your decisions are written down where a check can read them, so they outlast a change of tools.

---

## Architecture

```
content (MDX + typed frontmatter) + book configuration
        │
        ▼
  schema validation  (Zod frontmatter schemas)
        │
        ▼
  frame checks       (required structural steps)
        │
        ▼
  graph ordering     (prerequisite-based reading sequences)
        │
        ▼
  compiler outputs   (read UI, APIs, exports, MCP)
```

Each layer is independently testable. Validation fails with actionable errors: what failed, where, and how to fix it.
