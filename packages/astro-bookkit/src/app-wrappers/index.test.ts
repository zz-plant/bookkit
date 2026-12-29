import { describe, expect, it } from "bun:test";

import { buildReleaseNotesPageProps } from ".";

const book = {
	title: "On-Call Runbook",
	status: "draft",
	slug: "on-call",
	site: { url: "https://on-call.example" },
};

describe("page props for release notes", () => {
	it("carries the book, its version, and its metadata", () => {
		const notes = buildReleaseNotesPageProps({
			book,
			releases: [],
			requestUrl: "https://on-call.example/release-notes",
			ogImage: "/og/release-notes.png",
		});

		expect(notes.bookTitle).toBe("On-Call Runbook");
		expect(notes.bookVersion).toBe("draft");
		expect(notes.bookKey).toBe("on-call");
		expect(notes.ogImage).toBeTruthy();
		expect(notes.rssUrl).toBe("/release-notes.xml");
	});
});
