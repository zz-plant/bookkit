import { spawnSync } from "node:child_process";
import { exitOnHelp } from "./lib/cli";

exitOnHelp({
	summary:
		"Sets up a clone with mise: trusts this repository's mise.toml, so mise\ninstalls the Bun version package.json pins, then runs bun install.",
	usage: ["bun run setup"],
	notes:
		"Without mise, install the Bun version package.json pins yourself and run\nbun install. Playwright's Chromium is optional: bun run setup:browser\ninstalls it for check:a11y and test:browser.",
	examples: ["bun run setup"],
});

const run = (command: string, args: string[]): number => {
	const result = spawnSync(command, args, { stdio: "inherit" });
	if (result.error) {
		console.error(`Could not run ${command}: ${result.error.message}`);
		return 1;
	}
	return result.status ?? 1;
};

const mise = spawnSync("mise", ["--version"], { stdio: "ignore" });
if (mise.status === 0) {
	const trusted = run("mise", ["trust"]);
	if (trusted !== 0) process.exit(trusted);
} else {
	console.warn(
		"mise not found; using the bun on PATH. Install mise or the Bun version package.json pins if the build fails.",
	);
}
const installed = run("bun", ["install"]);
if (installed !== 0) process.exit(installed);

console.log(
	"\nReady. Try `bun run bookkit` to see the books and commands. For the accessibility and browser checks, run `bun run setup:browser` once.",
);
