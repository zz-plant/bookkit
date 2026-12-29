# Deploy rollback and stale-cache drill

Static books deploy to Cloudflare Workers static assets as versioned,
atomic uploads: a deploy never serves a half-written site, and rolling back
shifts traffic to an already-uploaded Worker version. This runbook is the
game-day check before calling a release GA.

## Roll back a book

1. List the book's recent deployments and note the version ID to restore:

   ```sh
   bun run bookkit rollback on-call --list
   ```

2. Roll back:

   ```sh
   bun run bookkit rollback on-call --to <version-id> --message "why"
   ```

   This runs `wrangler rollback <version-id> --yes --message ...` in
   `apps/on-call/`.

3. Verify the live page and the Worker's current version:

   ```sh
   bunx wrangler deployments status --cwd apps/on-call
   ```

4. Re-publish forward when fixed:

   ```sh
   bun run bookkit deploy on-call --no-build
   ```

## Stale-cache drill

Cloudflare hashes `/_astro/*` assets and pages are served fresh from the
Worker, so a stale client should only hold old HTML briefly. To rehearse:

1. Open the live home page and a chapter in a browser, then run a fresh
   deploy that changes a page title or stylesheet.
2. Hard-reload once: the new page and hashed assets must appear, with no
   missing stylesheet or script in the network panel.
3. Roll back with the command above; reload: the previous page must return
   cleanly with its own hashed assets.
4. Re-deploy the current commit and confirm the page returns to the new
   version.

Record the version IDs used, the time to rollback, and any asset 404s in the
release note or PR. A rollback that takes longer than a single
`wrangler rollback` call, or a page that references missing hashed assets,
is a failed drill.
