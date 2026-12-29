import { describe, expect, it, spyOn } from "bun:test";
import { BOOKKIT_COMMANDS } from "../bookkit-commands";
import { printHelp } from "./help";

describe("bookkit help overview", () => {
	it("lists every registered command", () => {
		const logged: string[] = [];
		const spy = spyOn(console, "log").mockImplementation((...args) => {
			logged.push(args.join(" "));
		});
		try {
			printHelp();
		} finally {
			spy.mockRestore();
		}
		const text = logged.join("\n");
		for (const command of BOOKKIT_COMMANDS) {
			const spoken = command.name.replaceAll("-", " ");
			expect(
				text.includes(command.name) || text.includes(spoken),
				`${command.name} missing from bookkit help`,
			).toBe(true);
		}
	});
});
