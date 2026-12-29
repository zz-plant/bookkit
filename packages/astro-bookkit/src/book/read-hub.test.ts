import { describe, expect, it } from "bun:test";

import { createReadHubSectionSummaries } from "./read-hub";

describe("read hub section summaries", () => {
	it("counts each section's entries, one per slug", () => {
		const summaries = createReadHubSectionSummaries({
			chapters: {
				"chapters/01-overview.mdx": { frontmatter: { slug: "overview" } },
				"chapters/01-overview-copy.mdx": { frontmatter: { slug: "overview" } },
				"chapters/02-next.mdx": { frontmatter: { slug: "next" } },
			},
			mechanisms: {
				"mechanisms/en.mdx": { frontmatter: { slug: "mechanism-1" } },
			},
			toolkit: {
				"toolkit/en.mdx": { frontmatter: { slug: "tool-1" } },
			},
			glossary: {
				"glossary/en.mdx": { frontmatter: { slug: "term-1" } },
			},
			examples: {
				"examples/en.mdx": { frontmatter: { slug: "example-1" } },
			},
		});

		expect(summaries.chapters.count).toBe(2);
		expect(summaries.chapters.entries.map((entry) => entry.slug)).toEqual([
			"overview",
			"next",
		]);
		expect(summaries.mechanisms.count).toBe(1);
		expect(summaries.toolkit.count).toBe(1);
		expect(summaries.glossary.count).toBe(1);
		expect(summaries.examples.count).toBe(1);
	});
});
