import { describe, expect, it } from "bun:test";

import { buildReleaseNotesPageProps, buildVersionArchivePageProps } from ".";

const book = {
	title: "On-Call Runbook",
	status: "draft",
	slug: "on-call",
	site: { url: "https://on-call.example" },
};

describe("page props for release notes and the version archive", () => {
	it("carries the book, its version, and its metadata", () => {
		const notes = buildReleaseNotesPageProps({
			book,
			releases: [],
			versionEntries: [{ version: "0.1.0", isLatest: true }],
			requestUrl: "https://on-call.example/release-notes",
			ogImage: "/og/release-notes.png",
		});
		const archive = buildVersionArchivePageProps({
			book,
			versionEntries: [{ version: "0.1.0", isLatest: true }],
			requestUrl: "https://on-call.example/versions",
			ogImage: "/og/versions.png",
		});

		for (const props of [notes, archive]) {
			expect(props.bookTitle).toBe("On-Call Runbook");
			expect(props.bookVersion).toBe("0.1.0");
			expect(props.bookKey).toBe("on-call");
			expect(props.ogImage).toBeTruthy();
		}
		expect(notes.rssUrl).toBe("/release-notes.xml");
	});
});
