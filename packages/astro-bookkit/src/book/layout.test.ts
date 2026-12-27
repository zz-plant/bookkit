import { describe, expect, it } from "bun:test";
import { createBookLayoutRenderState, createBookLayoutState } from "./layout";

describe("book layout state", () => {
	it("drops the trailing slash and keeps the page's canonical path", () => {
		const state = createBookLayoutState({
			astro: {
				props: {
					title: "Compliance traps",
					hasMermaid: true,
					description: "How to spot moral technology drift.",
				},
				url: new URL(
					"https://docs.example.com/read/chapters/compliance-traps/",
				),
			},
			bookConfig: {
				site: { url: "https://docs.example.com" },
				title: "Bad People",
				slug: "bad-people",
			},
			resolvedVersion: "2.0.0",
		});

		expect(state.resolvedVersion).toBe("2.0.0");
		expect(state.seoProps.canonicalPath).toBe(
			"/read/chapters/compliance-traps",
		);
		expect(state.seoProps.canonicalUrl).toBe(
			"https://docs.example.com/read/chapters/compliance-traps",
		);
		expect(state.renderState.hasMermaid).toBe(true);
		expect(state.renderState.version).toEqual({ resolvedVersion: "2.0.0" });
		expect(state.renderState.head.resolvedRobots).toBe("noindex, nofollow");
		expect(state.renderState.head.resolvedCanonical).toBe(
			"https://docs.example.com/read/chapters/compliance-traps",
		);
	});

	it("keeps read pages as articles and other pages as the site", () => {
		const renderState = createBookLayoutRenderState({
			title: "Compliance traps",
			bookTitle: "Bad People",
			bookVersion: "2.0.0",
			seoProps: {
				siteUrl: "https://docs.example.com",
				canonicalUrl: "https://docs.example.com/read/chapters/compliance-traps",
			},
			requestPathname: "/read/chapters/compliance-traps/",
		});

		expect(renderState.lang).toBe("en");
		expect(renderState.hasMermaid).toBe(false);
		expect(renderState.routes).toMatchObject({
			requestPathname: "/read/chapters/compliance-traps/",
			normalizedPath: "/read/chapters/compliance-traps",
			isReadRoute: true,
			isDownloadsRoute: false,
			isReadDetailRoute: true,
		});
		expect(renderState.version).toEqual({ resolvedVersion: "2.0.0" });
		expect(renderState.ogType).toBe("article");
	});

	it("carries the byline and the generated preview's size into page metadata", () => {
		const state = createBookLayoutState({
			astro: {
				props: {
					title: "Refusability Gap",
					ogImage: "/og/read/mechanisms/refusability-gap.png",
				},
				url: new URL(
					"https://crumple-zone.book/read/mechanisms/refusability-gap",
				),
			},
			bookConfig: {
				site: { url: "https://crumple-zone.book" },
				title: "The Crumple Zone",
				author: { name: "Kanav Jain" },
			},
		});
		const { head } = state.renderState;

		expect(head.author).toBe("Kanav Jain");
		expect(head.ogImageSize).toEqual({ width: 1200, height: 630 });
		expect(head.resolvedOgImageAlt).toBe(head.resolvedOgTitle);
		const page = head.structuredDataScripts[0] as {
			author?: { name: string };
			isPartOf?: { author?: { name: string } };
		};
		expect(page.author?.name).toBe("Kanav Jain");
		expect(page.isPartOf?.author?.name).toBe("Kanav Jain");
	});
});
