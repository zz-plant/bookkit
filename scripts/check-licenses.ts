import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { repoRoot } from "./_lib";
import { exitOnHelp } from "./lib/cli";

/**
 * Dependency license boundary: every installed package's declared license must
 * be permissive or weak-copyleft allowed by this repo. Rejects AGPL, GPL,
 * SSPL, BUSL, and unknown licenses so a dependency update cannot silently
 * change the license boundary. `SEE LICENSE IN <file>` and missing license
 * fields are read from the package's license file.
 */

exitOnHelp({
	summary:
		"Checks every installed dependency's license against the repo's\npermissive/weak-copyleft boundary.",
	usage: ["bun run check:licenses [--json]"],
	options: [["--json", "The report as JSON"]],
	notes:
		"Reads node_modules after bun install; CI runs it through verify --all.",
	examples: ["bun run check:licenses"],
});

const ALLOWED = new Set([
	"MIT",
	"ISC",
	"Apache-2.0",
	"BSD-2-Clause",
	"BSD-3-Clause",
	"0BSD",
	"MPL-2.0",
	"CC0-1.0",
	"OFL-1.1",
	"BlueOak-1.0.0",
	"PSF-2.0",
	"Unlicense",
	"Zlib",
	"WTFPL",
	"LGPL-3.0-or-later",
]);

const DENIED = new Set([
	"AGPL-3.0",
	"AGPL-3.0-only",
	"AGPL-3.0-or-later",
	"GPL-2.0",
	"GPL-2.0-only",
	"GPL-2.0-or-later",
	"GPL-3.0",
	"GPL-3.0-only",
	"GPL-3.0-or-later",
	"SSPL-1.0",
	"BUSL-1.1",
]);

type Token = {
	kind: "word" | "and" | "or" | "lparen" | "rparen";
	value: string;
};

const tokenize = (expression: string): Token[] => {
	const tokens: Token[] = [];
	let i = 0;
	while (i < expression.length) {
		const ch = expression[i];
		if (/\s/.test(ch)) {
			i += 1;
			continue;
		}
		if (ch === "(") {
			tokens.push({ kind: "lparen", value: ch });
			i += 1;
			continue;
		}
		if (ch === ")") {
			tokens.push({ kind: "rparen", value: ch });
			i += 1;
			continue;
		}
		let j = i;
		while (j < expression.length && !/[\s()]/.test(expression[j])) j += 1;
		const word = expression.slice(i, j);
		const upper = word.toUpperCase();
		if (upper === "AND") tokens.push({ kind: "and", value: "AND" });
		else if (upper === "OR") tokens.push({ kind: "or", value: "OR" });
		else tokens.push({ kind: "word", value: word });
		i = j;
	}
	return tokens;
};

/**
 * Evaluates an SPDX expression against the allowed boundary: an OR is allowed
 * when either side is; an AND is allowed only when both sides are. A denied
 * atomic license is never allowed even inside an OR.
 */
export const evaluateLicenseExpression = (expression: string): boolean => {
	const tokens = tokenize(expression);
	let pos = 0;
	const peek = () => tokens[pos];
	const parseAtom = (): boolean => {
		const token = peek();
		if (!token) return false;
		if (token.kind === "lparen") {
			pos += 1;
			const value = parseOr();
			if (peek()?.kind === "rparen") pos += 1;
			return value;
		}
		if (token.kind !== "word") return false;
		pos += 1;
		if (DENIED.has(token.value)) return false;
		return ALLOWED.has(token.value);
	};
	const parseAnd = (): boolean => {
		let value = parseAtom();
		while (peek()?.kind === "and") {
			pos += 1;
			value = parseAtom() && value;
		}
		return value;
	};
	const parseOr = (): boolean => {
		let value = parseAnd();
		while (peek()?.kind === "or") {
			pos += 1;
			value = parseAnd() || value;
		}
		return value;
	};
	return parseOr();
};

const sniffLicenseFile = (packageDir: string): string | null => {
	for (const name of ["LICENSE", "LICENSE.md", "LICENSE.txt", "license"]) {
		const path = join(packageDir, name);
		if (!existsSync(path)) continue;
		const text = readFileSync(path, "utf8");
		if (/Apache License/i.test(text)) return "Apache-2.0";
		if (
			/MIT License|Permission is hereby granted, free of charge/i.test(text)
		) {
			return "MIT";
		}
		if (/ISC License/i.test(text)) return "ISC";
		if (/BSD 2-Clause/i.test(text)) return "BSD-2-Clause";
		if (/BSD 3-Clause/i.test(text)) return "BSD-3-Clause";
	}
	return null;
};

export const licenseOfPackage = (
	packageDir: string,
	packageJson: {
		name?: string;
		license?: string | { type?: string };
		licenses?: Array<{ type?: string }>;
	},
): string | null => {
	const raw =
		typeof packageJson.license === "string"
			? packageJson.license
			: (packageJson.license?.type ?? packageJson.licenses?.[0]?.type ?? "");
	if (!raw) return sniffLicenseFile(packageDir);
	const see = raw.match(/^SEE LICENSE IN\s+(.+)$/i);
	if (see) return sniffLicenseFile(packageDir);
	return raw;
};

const packageDirs = (root: string): Array<{ dir: string; name: string }> => {
	const nodeModules = join(root, "node_modules");
	if (!existsSync(nodeModules)) return [];
	const entries: Array<{ dir: string; name: string }> = [];
	for (const entry of readdirSync(nodeModules).sort()) {
		if (entry.startsWith(".")) continue;
		const full = join(nodeModules, entry);
		if (entry.startsWith("@")) {
			if (!existsSync(full) || !statSync(full).isDirectory()) continue;
			for (const child of readdirSync(full).sort()) {
				const dir = join(full, child);
				const pkg = join(dir, "package.json");
				if (!existsSync(pkg)) continue;
				entries.push({ dir, name: `${entry}/${child}` });
			}
		} else {
			const pkg = join(full, "package.json");
			if (!existsSync(pkg)) continue;
			entries.push({ dir: full, name: entry });
		}
	}
	return entries;
};

const main = () => {
	const root = repoRoot();
	const findings: Array<{ name: string; license: string; reason: string }> = [];
	let checked = 0;
	for (const { dir, name } of packageDirs(root)) {
		if (name.startsWith("@books/") || name.startsWith("@bookkit/")) continue;
		const pkgPath = join(dir, "package.json");
		let pkg: {
			name?: string;
			license?: string | { type?: string };
			licenses?: Array<{ type?: string }>;
		};
		try {
			pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
		} catch {
			continue;
		}
		const license = licenseOfPackage(dir, pkg);
		checked += 1;
		if (!license) {
			findings.push({ name, license: "none", reason: "no declared license" });
			continue;
		}
		if (!evaluateLicenseExpression(license)) {
			findings.push({ name, license, reason: "outside the allowed boundary" });
		}
	}
	if (process.argv.includes("--json")) {
		console.log(JSON.stringify({ checked, findings }, null, 2));
	} else {
		for (const finding of findings) {
			console.error(`${finding.name}: ${finding.license} — ${finding.reason}`);
		}
		if (findings.length === 0) {
			console.log(
				`licenses: ${checked} package(s) within the allowed boundary (no AGPL/GPL/unknown).`,
			);
		} else {
			console.error(
				`licenses: ${findings.length} of ${checked} package(s) outside the allowed boundary.`,
			);
		}
	}
	process.exit(findings.length === 0 ? 0 : 1);
};

if (import.meta.main) main();
