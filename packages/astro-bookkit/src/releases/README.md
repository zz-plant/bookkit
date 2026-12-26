# Release integration helpers

Shared utilities support release-note workflows across books:

- `createReleaseNotes()` for normalized release data
- `createReleaseNotesRss()` + endpoint helper for RSS feeds
- `createVersionEntries()` and `versionHref()` for the version archive

## Endpoint usage

```ts
import { createReleaseNotesRssEndpoint } from "@bookkit/astro-bookkit";

// Example for an RSS feed endpoint (e.g., src/pages/release-notes.xml.ts)
export const { GET } = createReleaseNotesRssEndpoint({
  modules: releaseModules,
  siteUrl,
  bookTitle,
});
```

## Section-level change metadata

`createReleaseNotes()` supports optional `sectionSnapshots` frontmatter to derive
`changedSections` from deterministic per-section fingerprints.

```yaml
sectionSnapshots:
  overview: sha256:...
  chapters: sha256:...
  mechanisms: sha256:...
```

When snapshots are present, `changedSections` is computed by diffing each release
against the previous release snapshot, and `sectionChangeSource` is set to
`"snapshot-diff"`. This keeps “updated” labels grounded in objective deltas while
remaining backward-compatible with manual `changedSections` when snapshots are not
provided.

For repo-wide contribution rules, see root `CONTRIBUTING.md` and `AGENTS.md`.
