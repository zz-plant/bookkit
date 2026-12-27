import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { TOOL_DEFINITIONS } from "./tool-definitions";

type ConformanceFixture = {
	schemaVersion: number;
	tools: Array<{
		name: string;
		safety: string;
		sideEffectLevel: string;
		idempotent: boolean;
		idempotencyGuarantee: string;
		expectedRuntimeClass: string;
	}>;
};

const fixture = JSON.parse(
	readFileSync(join(import.meta.dir, "fixtures", "conformance.json"), "utf8"),
) as ConformanceFixture;

describe("MCP conformance fixture", () => {
	it("pins every tool's name, safety class, side-effect level, and idempotency", () => {
		expect(fixture.schemaVersion).toBe(1);
		expect(
			TOOL_DEFINITIONS.map((tool) => ({
				name: tool.name,
				safety: tool.safety,
				sideEffectLevel: tool.sideEffectLevel,
				idempotent: tool.idempotent,
				idempotencyGuarantee: tool.idempotencyGuarantee,
				expectedRuntimeClass: tool.expectedRuntimeClass,
			})),
		).toEqual(fixture.tools);
	});

	it("never marks a local-write tool read-only", () => {
		for (const tool of TOOL_DEFINITIONS) {
			if (tool.sideEffectLevel === "read-only") {
				expect(tool.safety, tool.name).toBe("read_only");
			}
		}
	});
});
