# 2026 supply-chain, agent, and release standards

Bookkit is a static book compiler and CLI; it publishes no npm package and
runs no backend in production. This table records which parts of the 2026
standards apply here, where they are enforced, and what remains a deliberate
non-goal.

## Supply chain and agent boundaries

| Standard | Status | Where |
| --- | --- | --- |
| Frozen lockfile + no lifecycle scripts | Enforced | CI and deploy installs use `bun install --frozen-lockfile --ignore-scripts`; `action.yml` too. |
| Dependency cooldown | Enforced | Dependabot `cooldown.default-days: 7`; workflow installs use `--minimum-release-age=604800`. |
| License drift (AGPL/GPL/unknown) | Enforced | `bun run check:licenses` (in `verify --all` and when `bun.lock` or package config changes). |
| Secret scanning / dependency audit | Partial | `bun audit --audit-level=high` in CI; GitHub secret scanning is repository-side. |
| SLSA provenance / signed releases | Not wired | No packages or release artifacts are published; deployments carry the commit in the Cloudflare Worker version message and version ID. Add `actions/attest-build-provenance` if book `dist/` artifacts become release artifacts. |
| Trusted publishing | Not applicable | Nothing is published to npm or another registry. |
| Agent/MCP permission scopes + data boundaries | Documented + pinned | [`docs/guide/ai.md`](../guide/ai.md#permission-scopes-and-data-boundaries); `packages/astro-bookkit/src/mcp/fixtures/conformance.json` + `conformance.test.ts` pin every tool's safety class, side effects, and idempotency. |

## Repo ergonomics

| Standard | Status | Where |
| --- | --- | --- |
| Single-command bootstrap + pinned toolchain | Enforced | `mise.toml` + `package.json` pin Bun 1.4.5 (`scripts/toolchain-pins.test.ts`); `.devcontainer/devcontainer.json` runs `bun install --frozen-lockfile --ignore-scripts`. |
| Machine-readable repo map | Enforced | `AGENTS.md`, `docs/architecture.md` (checked by `bun run check:architecture`). |
| Diff-scoped verification | Enforced | `bun run verify` plans gates from changed paths; `--quick` narrows tests; CI runs `verify --all`. |
| Living changelog + migration notes | Manual | `CHANGELOG.md` entries include migration notes for breaking schema/config changes. |

## Edge, release, and readiness

| Standard | Status | Where |
| --- | --- | --- |
| Atomic versioned deploys | Enforced | Cloudflare Workers static assets; deploy checks all books before publishing any, tags versions with commit, and refuses stale `dist/`. |
| Instant rollback + drill | Enforced / documented | `bun run bookkit rollback <book> --list` / `--to <version-id>`; [deploy-rollback runbook](../runbooks/deploy-rollback.md). |
| Cross-repo contract testing | Enforced | `standalone-project` CI job builds and verifies a fresh create-bookkit project against the vendored engine. |
| Idempotent migrations | Not applicable | No database or runtime state; migrations are content/config edits with changelog notes. |
| Trace context / telemetry | Not applicable | No production backend; the MCP HTTP endpoint runs only under `bookkit dev` on localhost. |
| Eval and behavior regression | Enforced | `bun run check:corpus --eval` scores embedding models against author rulings; `semantic-corpus` CI job runs the meaning pass. |
