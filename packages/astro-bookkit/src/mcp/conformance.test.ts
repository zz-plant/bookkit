import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { TOOL_DEFINITIONS } from "./tool-definitions";

type ConformanceFixture = {
	schemaVersion: number;
	tools: Array<{
		name: string;
		safety: string;
		runtimeClass: string;
		idempotent: boolean;
		destructive?: true;
	}>;
};

const fixture = JSON.parse(
	readFileSync(join(import.meta.dir, "fixtures", "conformance.json"), "utf8"),
) as ConformanceFixture;

describe("MCP conformance fixture", () => {
	it("pins every tool's name, safety class, runtime class, idempotency, and destructive flag", () => {
		expect(fixture.schemaVersion).toBe(1);
		expect(
			TOOL_DEFINITIONS.map((tool) => ({
				name: tool.name,
				safety: tool.safety,
				runtimeClass: tool.runtimeClass,
				idempotent: tool.idempotent,
				...(tool.destructive ? { destructive: true } : {}),
			})),
		).toEqual(fixture.tools);
	});
});
