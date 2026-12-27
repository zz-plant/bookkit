import { describe, expect, it } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { evaluateLicenseExpression, licenseOfPackage } from "./check-licenses";

describe("evaluateLicenseExpression", () => {
	it("allows permissive and weak-copyleft licenses", () => {
		for (const expression of [
			"MIT",
			"ISC",
			"Apache-2.0",
			"BSD-3-Clause",
			"MPL-2.0",
			"LGPL-3.0-or-later",
			"(MIT OR GPL-3.0-or-later)",
			"(MIT AND Zlib)",
		]) {
			expect(evaluateLicenseExpression(expression), expression).toBe(true);
		}
	});

	it("rejects AGPL, GPL, and unknown licenses", () => {
		for (const expression of [
			"AGPL-3.0-or-later",
			"GPL-3.0-only",
			"(MIT AND GPL-3.0-only)",
			"BUSL-1.1",
			"Proprietary",
		]) {
			expect(evaluateLicenseExpression(expression), expression).toBe(false);
		}
	});
});

describe("licenseOfPackage", () => {
	it("reads SEE LICENSE IN files and missing license fields", () => {
		const dir = mkdtempSync(join(tmpdir(), "bookkit-license-"));
		try {
			writeFileSync(
				join(dir, "LICENSE.txt"),
				"Apache License\nVersion 2.0, January 2004",
			);
			expect(
				licenseOfPackage(dir, {
					license: "SEE LICENSE IN LICENSE.txt",
				}),
			).toBe("Apache-2.0");
			expect(licenseOfPackage(dir, {})).toBe("Apache-2.0");
			expect(licenseOfPackage(dir, { license: { type: "MIT" } })).toBe("MIT");
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	});
});
