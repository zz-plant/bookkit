# Changelog

Dated, documented behavior changes to the Bookkit engine, schemas, validators, and scripts.
Per-book editorial history lives in each app's `src/content/book/releases/`.
This file holds the current month, newest first. Earlier months are in `docs/changelog/`, one file each; when a month ends, its entries move there.

## 2026-12-28 — Bun 1.4.5, for a certificate fix

Maintenance mode allows security updates (`AGENTS.md`).

- **Bun is pinned at 1.4.5** in `packageManager`, `engines`, `mise.toml`, `action.yml`, the devcontainer, the README, and `create-bookkit`. Bun before 1.4.4 can accept certificates it should reject (GHSA-26q8-h657-pf84), so someone on the network could change what it downloads. The lockfile is unchanged.
- **Migration:** install Bun 1.4.5 (`mise install`).

## 2026-12-26 — Developer setup and editor defaults

The owner overrode maintenance mode for this work (`AGENTS.md`).

- **`bun run setup`:** falls back to the `bun` on `PATH` with a clear message when `mise` is absent, then prints the next step (`bun run bookkit`) and the optional browser install (`bun run setup:browser`).
- **`bun run setup:browser`:** installs Playwright's Chromium once for `check:a11y` and `test:browser`; README and CONTRIBUTING point to it.
- **Devcontainer:** runs `bun run prepare` after install so the pre-commit hook is active.
- **`.editorconfig`:** matches Biome's tab/UTF-8/LF defaults for editors outside the devcontainer.
- **Migration:** none.

## 2026-12-26 — Factor out MCP metadata, CLI help checks, slug helpers, and film scaffolding

The owner overrode maintenance mode for this cleanup (`AGENTS.md`).

- **MCP tool metadata:** dropped duplicated fields (`expectedRuntime`, `sideEffectLevel`, `idempotencyGuarantee`, `retryGuidance`, `retryPolicyGuidance`, `failureClassTaxonomy`) and the contradictory `idempotent`/guarantee pairing. Each tool now declares `safety`, `runtimeClass`, `idempotent`, and optional `destructive`; annotations derive from those. Conformance fixture and tests trimmed.
- **CLI help:** added a coverage test that every registered command appears in `bookkit help`.
- **Slug helpers:** one shared `slugify` for scripts and create-bookkit, and one MCP `toSlug`; removed duplicate local copies.
- **Film export:** factored shared media and clip scaffolding (`frameMedia`, `frameClips`, `titleClip`) out of the mechanism, toolkit-action, and release builders.
- **Prompt rules:** shared blind-session and no-outside-session text across the draft, review, judge, corpus-judge, and define prompts.
- **Tests:** removed the redundant metadata loop and the tautological conformance assertion; the draft-note test now asserts literal reader copy.
- **Migration:** none.

## 2026-12-26 — Positioning narrative in README and PRODUCT

The owner overrode maintenance mode for this work (`AGENTS.md`).

- **README:** added “Why Bookkit exists” — what it is, where it fits among authoring, docs, AI, and publishing tools, the problem it solves, why the world is worse off without it, and why it is hard to build something better.
- **PRODUCT:** linked the narrative from positioning and recorded the ecosystem fit and moat.
- **Migration:** none.

## 2026-12-26 — Vocabulary consistency and prompt hardening

The owner overrode maintenance mode for this work (`AGENTS.md`).

- **Reader vocabulary:** `/read` is titled “Reading hub” everywhere; “toolkit action” replaces “ten-minute action”/“tool” in home counts, MCP prompts, release notes, and docs; “mechanism” replaces “pattern” in home/hub/index copy; draft chapters uniformly say “in progress”; Running Hot says “examples” instead of “case files”; triage says “No matching action yet.”
- **MCP prompts:** `run_tool` checks the trigger before starting even when a situation is supplied; `apply_mechanism` asks for missing facts, allows an inconclusive verdict, and names its output lines; `draft_chapter` requires plain Markdown, the book’s voice, and no web search.
- **`definePrompt`:** a duplicate mechanism now returns `{"duplicateOf":"<slug>","reason":"..."}`; `define` refuses to write it instead of putting “this is X under another name” into the definition.
- **Migration:** none.

## 2026-12-26 — Reader-facing copy cleanup

The owner overrode maintenance mode for this cleanup (`AGENTS.md`).

- **Authoring jargon removed from reader pages:** On-Call’s bounded-escalation mechanism no longer mentions `frontmatter`; the drills chapter says “toolkit action” and names controls without referencing the CLI compliance matrix; draft notes no longer talk about stable mechanism contracts; stub chapters say “in progress” instead of “outline.”
- **Release notes rewritten for readers:** removed “frame”/“control mechanisms” and editorial progress language from On-Call, Bad People, Match Day to July 1, Crumple Zone, and Running Hot release notes.
- **Match Day to July 1 example:** the Ohio defaults caveat is phrased as a national-assumption qualification, not “placeholders.”
- **Migration:** none.

## 2026-12-26 — Sunset author studio, author tools, and the version archive

The owner overrode maintenance mode for this cleanup (`AGENTS.md`).

- **Removed `/new-book` and `/read/tools`:** the static author studio and the author-tools link page duplicated `bookkit new` / `create-bookkit`; removed their components, routes, exports, menu links, keyboard shortcuts (`g a`, `g b`), and the read-hub "For authors" card.
- **Removed `/versions`:** with `/v/<version>/` routes gone, the archive only linked back to release notes. Removed the page, `VersionArchivePage`, version-entry helpers, and archive display state; release notes now derive the book version from the latest release.
- **Migration:** none for readers; book content and config are unchanged.

## 2026-12-26 — 2026 standards: license boundary, MCP conformance fixture, rollback, devcontainer

The owner overrode maintenance mode for this work (`AGENTS.md`).

- **Supply chain:** CI/deploy/action installs now use `--ignore-scripts --minimum-release-age=604800`; new `bun run check:licenses` enforces the permissive/weak-copyleft boundary (rejects AGPL/GPL/unknown) and runs in `verify --all` and when `bun.lock`/package config changes. Status recorded in `docs/security/2026-standards.md`.
- **Agent boundaries:** `docs/guide/ai.md` documents MCP permission scopes and data boundaries; `packages/astro-bookkit/src/mcp/fixtures/conformance.json` plus `conformance.test.ts` pin every tool's safety class, side effects, and idempotency.
- **Rollback:** new `bun run bookkit rollback <book> --list` / `--to <version-id>` and the [deploy rollback and stale-cache drill](./docs/runbooks/deploy-rollback.md).
- **Ergonomics:** `.devcontainer/devcontainer.json` gives a one-command pinned Bun toolchain.
- **Migration:** none.

## 2026-12-26 — Home page proof line and counts on runbook books

The owner overrode maintenance mode for this work (`AGENTS.md`).

- **Home page proof line:** `home.proof` in `book.config.ts` adds one quiet sentence under the home lede, alongside the latest release version and date, mechanism count, and ten-minute action count in the apparatus voice. On-Call sets "Every action has an owner, a drill, and an escalation."
- **Runbook home counts:** the "What's inside" stats line now shows on runbook home pages too, instead of being hidden when the page leads with actions.
- **README:** names what the repository carries today — five example books compiled to sites/PDFs/EPUBs, and deterministic Bloodshot film projects from the same records.
- **Migration:** none.

## 2026-12-26 — Film export restyled in Bookkit's reader typography

The owner overrode maintenance mode for this work (`AGENTS.md`).

- **Editorial look:** film projects now use Bookkit's one paper / one ink / one rubric palette (`#f7f4ed`, `#1d1b17`, `#a3301c`), Newsreader for the book voice and Fragment Mono for apparatus labels, hairline rules, and no gradients or cards. The accent rule draws in; blocks position from actual line counts.
- **Bundled fonts:** `export --film` copies `Newsreader-Regular`, `Newsreader-Medium`, `Newsreader-Italic`, and `FragmentMono-Regular` plus their SIL OFL licenses into `fonts/`, so projects render on any Bloodshot platform.
- **Unsupported glyphs:** film text maps `→` to `›` and `✓` to `yes` for Newsreader's coverage.
- **Migration:** none.

## 2026-12-26 — Film export improvements: toolkit actions, adaptive layout, render script

The owner overrode maintenance mode for this work (`AGENTS.md`).

- **Toolkit action films:** `export --film` now writes `tools/<slug>.json` and `.vertical.json` (10s: name, timebox, mechanism, trigger, numbered steps) plus captions, listed in `manifest.json` under `tools`.
- **Adaptive layouts:** mechanism and tool blocks position from their actual line counts, compact long bullet/step lists, and animate the accent rule in. All 160 generated projects across the five books pass `project validate --preflight` and `project measure` with zero text overflow.
- **`render.sh`:** the export folder includes an executable script that validates, measures, and renders every project into `renders/` from a Bloodshot checkout (`BLOODSHOT` overrides the script path).
- **Migration:** none.

## 2026-12-26 — `bookkit export --film`: Bloodshot projects from Bookkit records

The owner overrode maintenance mode for this feature (`AGENTS.md`).

- **`bookkit export [book] --film [--out <dir>]`** writes deterministic Bloodshot JSON projects to `apps/<book>/exports/film/` (or `--out`): a 10-second landscape and vertical mechanism explainer per mechanism, an 8-second landscape and vertical release clip per release note, SRT captions timed to each film's markers, a content-hashed `manifest.json`, and a `README.md` with the Bloodshot validate/measure/render/QA commands.
- The generator lives in `scripts/lib/film-export.ts`; it uses `loadBookExportData` and the book's release notes, so no Bloodshot install is needed to export. Bloodshot's `project` commands run from a Bloodshot checkout.
- **Migration:** none.

## 2026-12-26 — Static only: translations, versioned routes, and server-runtime surfaces removed

The owner overrode maintenance mode for these removals (`AGENTS.md`).

- **Translations removed:** `localization` in `book.config.ts`, `locale:` frontmatter, locale routing, translation notices, `LanguageSwitcher`, and the localized content index are gone. Content pages, search, sitemap, exports, and validators read one record per slug in file order. `contentEntries()` in `utils/content-index.ts` replaces the localized index helpers.
- **Versioned routes removed:** `/v/<version>/` middleware and route rewriting are gone. Release notes and the `/versions` archive remain, and older versions still link to their entry in the release notes.
- **Server-runtime surfaces removed:** `site.runtime`, `previewAccess`, `features.aiQa`, the reader Ask panel and its in-browser model runtime (`embeddings/`, `rerank/`), reader analytics, feedback, preview tokens, release webhooks/email, and the `/api/*` handlers other than the MCP manifest are gone. The MCP endpoint still answers tool calls under `bookkit dev` and over stdio. `astro.config.mjs` books now call `bookkit()` with no runtime option.
- **Migration:** remove `site.runtime`, `localization`, `previewAccess`, and `features` from `book.config.ts`; delete translated files (`*.es.mdx` etc.); replace `bookkit({ runtime: ... })` with `bookkit()`; remove `@bookkit/astro-bookkit/localization`, `/preview`, and `/analytics` imports. New books from the starter need no change.

## 2026-11-26 — Faster builds: icons and link previews no longer scan system fonts

The owner overrode maintenance mode for this work (`AGENTS.md`).

- **Builds:** resvg scanned the system's fonts on every render, though icons and link-preview cards are paths with no text. Turning that off cuts each icon render from about 110ms to under 1ms and each card from about 130ms to 10ms, with byte-identical images. A warm build saves about 0.6s; a cold build of `running-hot` went from 4.5s to 2.9s, and the test suite from about 38s to 32s.
- **CLI:** `scripts/bookkit.ts` imports each command group when its command runs, so `--help` and light commands start about 10ms sooner.
- **Migration:** none. The link-preview cache is keyed on `og-render.ts`, so each book re-renders its cards once.

## 2026-11-15 — External workflows: zero-clone creation, CI action, agent exports, richer import, and folder MCP

The owner overrode maintenance mode for this work (`AGENTS.md`).

- **Zero-clone project creation and upgrades:** `packages/create-bookkit` is no longer `private`, removes static workspace imports from its entrypoint so `bunx create-bookkit` can shallow-clone upstream (`--ref` or `--source`), generates a starter `.github/workflows/ci.yml` on `createProject()` and `upgradeProject()`, and adds `bookkit upgrade [--dir <project>] [--source <repo>] [--ref <git-ref>]`.
- **Reusable GitHub Action & annotations:** `/action.yml` runs `bookkit check` against any Markdown folder or Bookkit app in CI. `bookkit check <folder>` gains `--format github` (with automatic emission when `GITHUB_ACTIONS=true`), writing GitHub workflow error/warning annotations, `$GITHUB_STEP_SUMMARY`, and `GITHUB_OUTPUT`.
- **Agent-native exports:** `bookkit export [book] --skills [--out <dir>]` writes a portable Agent Skill pack (`SKILL.md` + `references/`) and `bookkit export [book] --json [--out <file>]` writes a versioned JSON bundle + graph (`format: "bookkit.json.v1"`). MCP `bookkit.export_book` accepts `format: "bundle" | "skills" | "json"`.
- **Richer Markdown imports:** `import-markdown.ts` strips trailing Notion UUID/32-hex suffixes, converts Docusaurus/MkDocs `:::` admonitions into blockquotes outside fenced code, honors `_category_.json` positions when sorting folders, and adds `--classify` (routing notes to `mechanisms/`, `toolkit/`, `examples/`, `glossary/`) and `--propose` to `bookkit import`.
- **Folder-mode MCP server:** `bun run mcp -- --dir <folder> [--frame <slug>] [--release]` (also `bun run bookkit mcp`) serves Bookkit MCP tools (`list_books`, `validate_book`) against a plain Markdown folder without scaffolding an `apps/` workspace first.
- **Migration:** none. Standalone projects gain `.github/workflows/ci.yml` on their next `bookkit upgrade` if one does not already exist.

## 2026-11-12 — `bookkit finish`: drafts taken the last mile

The owner overrode maintenance mode for this work (AGENTS.md).

- **`bookkit finish [book] [chapter]`** loops review, revision, and a blind judgment until a reviewer has nothing left to change in a drafted chapter, no revision beats the chapter, the findings stop falling, or `--rounds` runs out. It revises only chapters that still hold a draft exactly as `draft apply` wrote it, unless `--include-edited`. Each round's notes are the review's findings, the content check's warnings, and the labels `check:concepts` finds in the chapter. When it stops, it keeps the version with the fewest of them (the latest of a tie), so a round the judges liked and the reviewer did not is undone. A writer or judge that fails is asked once more before the chapter stops.
- **Shared pieces:** `runReview` (commands/review.ts) and `startChapterRevision` (draft-run.ts) are what `review`, `draft revise`, and `finish` use; `draftHeldBy` tells a model's draft from an author's edit.
- **Migration:** none.

## 2026-11-12 — One check context, routes Astro would merge, shared model replies

The owner overrode maintenance mode for these refactors (AGENTS.md).

- **One context for checking a file.** `bookCheckContext` (and `candidateCheckContext` for a file of a workspace book) in `validators/` gives a file the book's mechanisms, route slugs, retired slugs, frame, and release rule. `validate`, MCP `check_content`, a draft's gate, and `bookkit define` used to build it four times; they now share it, so a rule that needs more context reaches all four. One change in behavior: `check_content` on a book with no mechanisms now reports a reference to an unknown mechanism, as `validate` already did, instead of skipping the check.
- **Pages that would serve one URL are an error.** Astro drops a `.md`, `.mdx`, `.astro`, `.js`, or `.ts` ending from a route's last part, so `read/chapters/[slug].md.ts` served the same URL as `read/chapters/[slug].astro` and one of them was silently dropped. `routePatternOf` now reads patterns the way Astro does, and `bookkit()` stops the build or dev server, naming both files, when two engine pages or two of a book's own pages collide. A book page that collides with an engine page still replaces it, as before.
- **Model replies are read in one place.** `jsonInReply` (in `scripts/lib/model-command.ts`) finds the JSON in a reply for judges' ballots, reviews, definitions, and corpus judgments, and `freshPath` names a new request folder. `bookkit review` no longer names a second review in the same minute `…-2-3`.
- **`bookkit help` lists `triage`, `redteam`, and `probe`**, under Diagnose, and a test fails when a command is missing from it.
- **`/llms.txt` says why it lists nothing:** the book is a draft, or its `site.indexable` is false, as it is outside a production build in most books.
- **`docs/architecture.md`** records that some MCP tools run the workspace CLI as a subprocess, a dependency the import rule cannot see, and which tests keep it whole.
- **Migration:** none, unless a book's `src/pages/` has two pages that serve one URL; rename one.

## 2026-11-12 — Revisions, reviews, definitions, and the book for models

The owner overrode maintenance mode for this work (AGENTS.md).

- **`bookkit draft revise [folder]`** has the writers make the changes the judges named in a winning draft, then judges the revisions against the winner as it was. Judges are now asked for `fixes` in each ballot: what the author would still change in their first choice. A ballot without them is read as before, with no fixes.
- **`bookkit review [book] <chapter>`** has judge models read a written chapter against the draft rules and its mechanisms' contracts, and print each finding with its fix. It writes only under `.bookkit/reviewing/`.
- **`bookkit define [book] <mechanism>`** has a writer draft a mechanism's empty definition, `is`, `isNot`, predictions, and tests from the book's sentences that use it. `--apply` writes the proposal shown into the empty fields only, and refuses one that fails the check or scores 0.5 or more by wording against another mechanism.
- **MCP:** two tools, `bookkit.status` and `bookkit.bets`, and three prompts, `bookkit.apply_mechanism`, `bookkit.run_tool`, and `bookkit.draft_chapter`. `initialize` reports `capabilities.prompts`.
- **`/llms.txt` and `/md/<section>/<slug>.md`** on every built book: an index for language models and a Markdown copy of each entry, following the site's rule for crawlers (nothing for a book that is not indexable; no stub chapters).
- **Session start** prints the maintenance notice and `bookkit bets` in every Claude Code session, not only cloud ones, which still install the workspace first.
- **Migration:** none. A request folder made before this change revises from its judges' reasons, since its ballots have no fixes. A book's own page at `src/pages/llms.txt.ts` or `src/pages/md/[...path].ts` replaces the engine's.
## 2026-11-12 — A runbook opens on its actions

At the owner's request, which overrides maintenance mode for this change.

- **A frame now sets the book's front door.** `FrameDefinition` takes `frontDoor: "reading" | "actions"` (left out, `reading`), and `frameFrontDoor(slug)` reads it. The built-in `runbook` frame is `actions`; `intervention`, `explainer`, and `field-guide` are unchanged.
- **Before:** every book's home page opened with three "Where to start" cards and a row of section counts, and a runbook reader reached an action through the mechanisms index or the toolkit index, which listed actions alphabetically by name with the mechanism's slug.
- **After, in a runbook book:** the home page and `/read/toolkit` list each action under the situation that calls for it (its `trigger`), with its time and its mechanism's title, in the order of `mechanisms` in `book.config.ts` and shortest first within a mechanism. A link under the list opens "Match what’s happening". "Where to start" follows as a ruled list titled "Read the book", and the section counts are gone from that home page. A runbook with no action yet keeps the old home page.
- **Short lists lose their tools.** The toolkit, glossary, and examples indexes showed a filter and a "Jump to letter" row at any length. They now follow the other indexes: a filter above 6 items, letters above 10.
- **On-Call Runbook:** the home page's mechanisms link no longer says "Mid-incident?", since the list above it does that job.
- **Migration:** none. A frame registered with `registerFrame` keeps the reading front door unless it sets `frontDoor`. A runbook action without `trigger` still lists, by name; `trigger` stays optional.

## 2026-11-12 — Checklists, page endings, search, and the default text size

At the owner's request, which overrides maintenance mode for this change. It follows a critique of the reader site; nothing here changes a schema, a check, or `book.config.ts`.

- **A checklist step is one tap target.** The whole row of an action's step is its label, so a tap anywhere ticks it, and the checkbox is named by the step's number and text (it was "Step 1"). A ticked step keeps its text at full ink; it was struck through at 65% opacity. Under the list, "2 of 4 steps done." counts the ticks, with Reset beside it and away from Copy. On a touch screen both buttons are 44px tall.
- **No boxes at the end of a page.** "Keep going" on action and glossary pages, the results of "Match what’s happening", a release note, a mechanism's rulings, and "Tools for this chapter" are ruled rows; each was a bordered box, two of them with boxed links inside. "Tools for this chapter" loses its 4px accent border, its "Action" label, and a description that repeated its title. `NextActionPanel` no longer takes `variant`.
- **Home page counts are one line.** "What’s inside" was a row of boxed counts; it is one line of links ("16 chapters", "7 mechanisms"), singular for a count of one.
- **Three colour names that did not exist.** `reading-enhancements.css` used `--color-line`, `--color-surface-hover`, and `--color-ink-muted`, which no stylesheet defines, so the link preview popover had no border. They are `--color-border`, `--color-surface-muted`, and `--color-muted`.
- **Search does not dead-end.** A query no page fully matches falls back to pages with any of its words and says so ("No page has all of these words. 1 result with some of them."). With no match at all, the "Go to" links stay. In a runbook book an action goes ahead of a chapter or mechanism that scores about the same (`leadType` in `buildRankedResults`, set from the frame's front door). Results are ruled rows. The field's clear button is drawn in ink, not browser blue. On a touch screen the panel's close button says "Close", not "Esc", and the ⌘K hint is hidden.
- **Text is comfortable at every width, and a default is not saved.** A first visit under 720px set the density to compact (17.1px, leading 1.42) and saved it, so the same reader later got compact text on a desktop too. The default is comfortable everywhere (18px on a phone, 19px on a desktop, leading 1.5), and density and typeface are saved only when the reader picks one.
- **Migration:** none for a book. A reader whose browser already saved "compact" keeps it, since a saved default cannot be told from a choice; Menu → Appearance changes it.

## 2026-11-11 — No dead links in a project made by create-bookkit

- **A new book's README links to the guide on GitHub.** Its link to "A book's own pages" was `../../docs/guide/concepts.md`, which resolves inside this repository and nowhere in a project `create-bookkit` makes, since that project holds one book and the engine but not `docs/`. The engine's own README (to `packages/create-bookkit/README.md`) and `src/README.md` (to `docs/architecture.md`) had the same problem in the copy a project vendors. All three now link to the file on GitHub, and a create-bookkit test fails on any relative Markdown link to a file the project does not have.
- **Migration:** none. A book made earlier keeps its README, which is the author's; change the link by hand if it matters.

## 2026-11-10 — Social preview no longer cropped

- **`docs/assets/social-preview.png` is redrawn at 1280×640.** The On-Call Runbook panel on its right ran off the right and bottom edges and cut its steps short. It is now a whole card, 64px from every edge, with three steps that fit.
- **It has a source.** `docs/assets/social-preview.html` is the layout and `bun docs/assets/social-preview.ts` renders it with Playwright in the books' typefaces. The render writes nothing if a typeface fails to load, if anything leaves the 64px side and 48px top and bottom margins, or if the card clips its own text.
- **Removed: `.github/social-preview.png`** (1200×630, which GitHub crops to 2:1). Nothing referenced it. The image to upload under Settings → General → Social preview is `docs/assets/social-preview.png`.
- **Migration:** none.

## 2026-11-10 — Ask says who wrote the answer

- **A model's answer no longer looks like the book.** A passage quoted from the book and an answer written by the server's model were the same paragraph in the book's typeface, told apart by one word in a grey line under it ("assembled" or "synthesized"). A model's answer is now set in the apparatus face (Fragment Mono, at a 68-character measure); the book's own words keep Newsreader.
- **The line that says who wrote it comes first.** Above the answer: "The book’s own words, from the best match of 3 passages." or "Written by a model from 3 passages of this book, listed under Sources." The answer box carries `data-qa-written-by` (`book` or `model`), and no value while it holds no answer.
- **The panel's opening line covers both.** "Answers are drawn only from this book and cite the sections they come from." is "Answers come only from this book’s passages. Each says whether it is the book’s own words or a model’s, and lists the passages it used."
- **The waiting status says what is happening.** "Synthesizing answer…" is "Asking this site to write an answer…", which is also true of a server with no key. The status set when the server wrote nothing ("AI synthesis unavailable. Showing local results.") is removed: the passage count replaced it before it could be read.

No config field, schema, or endpoint changed.

## 2026-11-10 — Stubs drafted by writer models, a winner chosen by judge models

- **`bookkit draft [book] <chapter>`** drafts a stub chapter in three steps. Writer commands (`--writer`, or `BOOKKIT_DRAFT_COMMAND`, one per line) each write a candidate from one brief: the stub, the book's claim, its mechanisms' contracts, a drafted chapter for length and voice, and `--notes`. The compiler checks each candidate as the chapter it would replace. Judge commands (`--judge`, or `BOOKKIT_JUDGE_COMMAND`) rank the candidates that pass, blind to who wrote which, and reject any that break the brief. `--stubs` does this for every stub of a book.
- **A draft cannot change what the author decided.** A candidate is the stub's frontmatter with the draft's body, `mechanisms:`, and `summary:`. One that is still a stub, binds a mechanism the book does not define, or has any other error is out before a judge is asked.
- **The call is a table over the ballots, not a score.** A draft most judges reject is out; of the rest, the one most judges rank above each other draft wins; with no such draft the judges split and the author picks; with every draft out there is no winner.
- **`bookkit draft apply [folder] [--pick <n>]` is the only step that writes to the book.** It refuses when the chapter has changed since the brief or the candidate no longer passes the check. `draft resume` asks the writers and judges that have not answered, and takes replies saved by hand; `draft results` counts, per command, the drafts that passed, were rejected, and won.
- **Writers are asked one at a time**, each command's candidates together, and stopped after 300 s (`--parallel`, `--timeout`): asked all at once, three of four local writers waited out their time limit behind each other. A command's terminal codes and spinner frames are removed from what it printed.
- **`bookkit judge` runs its judge commands through the same runner** (`scripts/lib/model-command.ts`); its behavior and files are unchanged. `new chapter --after` also takes a file name without `.mdx`.
- `bookkit status` names the command for the next stub. Requests live in `.bookkit/drafting/`, which git ignores.
- **A command stopped at its time limit stops what it started.** Stopping only the shell left a command such as `ollama run … | tee` running, and its reply waited until that program ended on its own; on Linux this was true even of a lone program. On Windows only `cmd` is stopped, as before.

No schema, validator, or engine module changed. A chapter written by `draft apply` counts as drafted in `bookkit bets`, which cannot tell it from one the author wrote ([bets](./docs/bets.md)).

## 2026-11-10 — The bet's scope where the tools can read it

- **`corpus.json` records what the active bet excludes.** `bet` gains `title`, `focusBook`, and `isNot`: each exclusion's name and the path prefixes that work lives under (for B1: reader UI, new frames, MCP work). `since` and `killBy` are unchanged, and a `bet` without the new fields reads as before.
- **`verify` notes out-of-bet changes.** When changed files fall under an `isNot` path it prints one line naming the excluded work and the file count, and after `killBy` says the bet needs a ruling. It is a note: no run fails on it. `--json` carries it as `bet`.
- **`bookkit bets` names the next step.** It now shows days past `killBy` instead of a negative count, the focus book's stubs with their words against the stub threshold, and the share of engine lines under excluded paths. `--json` adds `title`, `daysPastKillBy`, `focusBook`, `nextStubs`, and `engine`.
- **Closed debt rows moved.** The twelve `Done` rows of `docs/tech-debt-register.md` are, unchanged, in `docs/changelog/tech-debt-closed.md`; the register lists open debt only.
- **`validate:release:seo` is gone.** It ran `bun run validate` and nothing named it. Use `bun run validate`.

## 2026-11-10 — Reader pages say what a reader needs, in a reader's words

- **A draft is not called usable.** The draft note on the home page, the reading hub, and the chapter index said "Drafts are complete enough to use." It now says a draft is still being written, that its mechanisms keep their names and meanings, and that chapters may be outlines.
- **A chapter too short to count as drafted is labelled "outline".** The line above a chapter's title read "Chapter 2 of 11 · draft" for a two-sentence stub. Below `minIndexableWords` (60 by default, the same threshold that keeps it out of search and out of `bookkit bets`) it reads "Chapter 2 of 11 · outline".
- **About this book opens with the claim.** The page now runs: core claim, what you'll get from it, approach, core mechanisms, ground rules. Frame steps show by their labels ("Failure Modes") instead of their ids ("failure-modes").
- **Chapter pages drop engine vocabulary.** "Unlocks / Deepens:" is "Leads to:". The tools panel loses its "Executable Procedures" eyebrow, describes its links as "Actions of ten minutes or less for the mechanisms in this chapter.", and badges each "Action".
- **The chapter index no longer shows "Role-Based Reading Pathways".** The four badges (Foundational, Fast-Path, Emergency Triage, Structural Governance) were not links, did not say which chapters they held, and named an emergency path in books that have no emergencies. `deriveRolePathways` and `deriveReaderPathways` are unchanged and still exported.
- **Mechanism pages say how a mechanism differs, not that the compiler checked.** "Distinctions from adjacent mechanisms" is "How it differs from its neighbours". A mechanism from another book in the corpus shows as words ("Death of slack", "from another book") instead of a slug.
- **`/read/triage` is "Match what’s happening".** It was "Incident Triage", the name of a mechanism in the on-call book. Its labels use the toolkit page's words (When to use this, Steps, Legitimate demand), and the invented "% Match" figure is gone.

No schema, validator, or config field changed. A book that overrides one of these pages keeps its own copy.

## 2026-11-09 — Quieter passing checks, a rendered verification matrix, the changelog by month

- **`verify --all` counts warnings.** Each check prints how many warnings it has, not the list: the same standing warnings no longer fill every run (a passing run printed 9 KB; it prints under 1 KB). `--warnings` lists them. Errors always print, `--json` carries every finding, and a run scoped to a change still lists the warnings in the files it touched.
- **`bun run lint` passes with no warnings.** The 38 standing ones are fixed. `!important` in the print rules and on `[hidden]` is suppressed with its reason beside the rule, so a new use still warns. `noDescendingSpecificity` is off for CSS: with the stylesheet in partials, Biome saw only the pairs that share a file. Three helpers nothing called are gone (`buildGovernanceResult`, `printGovernanceResult`, and a frontmatter coercer).
- **The verification matrix is rendered.** `bun run verify -- --matrix` prints the path-to-checks table from the plan `verify` runs, `--write` puts it in `CONTRIBUTING.md`, and a test fails when the two differ.
- **The changelog by month.** This file holds the current month; earlier months moved, unchanged, to `docs/changelog/`.
- **CLI tests sit beside the command modules.** The tests that run `bookkit` moved, with every assertion unchanged, to `scripts/lib/commands/<group>.test.ts`, so `verify --quick` runs them for a change to that module. Nine of the eleven modules have one; `new.ts` and `diagnose.ts` do not yet.
- **Four more engine files split by concern, as pure moves.** `validators/book-validator.ts`, `validators/content-check.ts`, and `utils/markdown.ts` are entry files that re-export from smaller ones beside them; no import path, finding, or message changed. `exports/pdf-generator.ts` lost only its text encoding and outline code: `createPdfExport` is one function over shared page state and stays whole.
- **Shorter MCP tool descriptions.** The name, description, and input schema of the 15 tools went from 9.7 KB to 7.6 KB. No tool name, parameter, type, or enum changed, except that the `section` enum no longer lists `glossary` twice. `create_book` now says it runs `bun install`.

## 2026-11-09 — A quick check while iterating; the CLI and the stylesheet in smaller files

- **`bun run verify -- --quick`.** The same gates, with the tests narrowed to the change: the engine's own tests for engine code (about 3 s against 35 s for the suite), the generator's for `create-bookkit`, and for a script the test file beside it. The tests under `scripts/` that build books wait for the full run. A quick pass says the suite did not run, and `--json` carries `quick` and `note`. `bun run verify` without the flag is still the gate before a commit; CI is unchanged.
- **`scripts/bookkit.ts` dispatches.** Its commands moved, unchanged, into one module per command group under `scripts/lib/commands/`; the header of `bookkit.ts` lists them. No command, flag, or line of output changed. A project scaffolded by `create-bookkit` gets the new files.
- **`bookkit.css` lists partials.** Its rules moved, unchanged, into 23 files under `styles/partials/`, one per reader surface. `bookkit.css` imports them in cascade order and is still the package export; the built CSS is byte for byte what it was. Biome lints CSS one file at a time, so five `noDescendingSpecificity` warnings between rules that now sit in different partials no longer show.
- **`check:architecture` rejects a module listed twice.** The module map in `docs/architecture.md` had ten rows twice and passed. The repeats are gone.
- **`.ignore`.** ripgrep, and the editors and agents built on it, skip `CHANGELOG.md`, `bun.lock`, `corpus-judgments.json`, `scratch/`, and `docs/assets/` unless the file is named. Biome and every check still read them.

## 2026-11-07 — Modernization: draft-time corpus governance and tooling configuration

- **Draft-time corpus hints in chapter checks (serving bet B1).** `chapterDraft` and `bookkit check <chapter.mdx>` now inspect draft prose against mechanisms defined across the shared corpus (`corpus.json` `books`). When draft prose touches or mentions existing mechanisms that are not yet bound, it surfaces actionable guidance: binding the slug locally if already present in the book, or sharing it from a sibling book with `bun run bookkit sync <slug> --to <book>`. The hints are surfaced directly in CLI output and in `--json` payloads for MCP clients and editors, preventing concept duplication at write time.
- **Modernized Biome configuration.** `biome.json` migrated to the 2.5/2.6 schema format with `"preset": "recommended"`, eliminating deprecation warnings during format and CI runs.

## 2026-11-06 — Strict architecture DAG: zero import cycles and enforced invariants

- **Zero import cycles across the engine.** The two historically declared import cycles (`frames` ↔ `validators`, `book` ↔ `components` ↔ `layouts`) are eliminated. `frames/` has zero dependencies (Tier 0); `validators/` (Tier 1) imports `frames/` strictly downward. `computeLayoutMetadata` lives in `book/layout-metadata.ts` (Tier 4), and reader shell components (`ReadingProgressBar`, `VersionSwitcher`, `LanguageSwitcher`) live in `layouts/book-layout/` (Tier 5), with thin wrappers in `components/` (Tier 6). The entire engine forms a strict DAG across tiers 0 to 7 verified by `bun run check:architecture`.
- **DAG cycle detection enforced on chapter prerequisites.** `detectCycles` in `utils/graph.ts` (re-exported by `book/graph.ts`) is now called by `checkBookContent`. Circular prerequisite chains between chapters emit a blocking `PREREQUISITE_CYCLE` error with actionable fixes, enforcing Invariant 4.
- **Frames are structurally enforceable.** Missing required frame steps (`FRAME_STEP_MISSING`) are surfaced on whole-book validation and blocked on standalone document checks (`validateFrameSteps`, `bookkit check --frame`), upholding Invariant 2.
- **Author decisions in `book.config.ts` are validated against content bindings.** The validator now checks that every slug declared in `book.config.ts` `mechanisms: [...]` exists in `src/content/book/mechanisms/` (`UNKNOWN_MECHANISM`), that mechanism files in content are registered in config (`UNLISTED_MECHANISM`), and that mechanism counts conform to `constraints.mechanismCountTarget` (`MECHANISM_COUNT_TARGET`).
- **Governance pipeline in `docs/architecture.md` documents `corpus.json`.** Architecture documentation now reflects cross-book mechanism identity governance, zero declared cycles, and updated module tiers.

## Earlier months

- [October 2026](./docs/changelog/2026-10.md)
- [September 2026](./docs/changelog/2026-09.md)
