import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { repoRoot } from "../../_lib";
import { flagValue } from "../cli";
import { args, exitCodeOf, requireBook } from "./context";

/**
 * `rollback <book> --list` or `rollback <book> --to <version-id>`: inspect a
 * book's Cloudflare Worker deployments or shift traffic back to a previous
 * version. Static assets deploy atomically, so a rollback is an instant
 * traffic shift to an already-uploaded version.
 */
export async function rollbackCommand() {
	const usage =
		"bun run bookkit rollback <book> [--list | --to <version-id> [--message <text>]]";
	const rest = args.slice(1);
	const bookArg = rest.find((arg) => !arg.startsWith("--"));
	const book = requireBook(bookArg, usage);
	const appDir = join(repoRoot(), "apps", book);
	if (!existsSync(join(appDir, "wrangler.jsonc"))) {
		console.error(
			`${book} has no wrangler.jsonc, so it is not deployed as a Cloudflare Worker.`,
		);
		process.exit(1);
	}
	const wranglerBin = join(repoRoot(), "node_modules", ".bin", "wrangler");
	if (!existsSync(wranglerBin)) {
		console.error(
			"wrangler is not installed. Run `bun install`; it is a workspace devDependency.",
		);
		process.exit(1);
	}
	const list = args.includes("--list");
	const to = flagValue(args, "--to");
	const message = flagValue(args, "--message");
	if (!list && !to) {
		console.error(
			`Pass --list to see deployments, or --to <version-id> to roll back.\nUsage: ${usage}`,
		);
		process.exit(1);
	}
	const target = to ?? "";
	const wranglerArgs: string[] = list
		? ["deployments", "list"]
		: [
				"rollback",
				target,
				"--yes",
				"--message",
				message ?? `Rollback to ${target}`,
			];
	const result = spawnSync(
		process.execPath,
		["--bun", wranglerBin, ...wranglerArgs],
		{ cwd: appDir, stdio: "inherit" },
	);
	process.exit(exitCodeOf(result, `wrangler ${wranglerArgs[0]}`));
}
