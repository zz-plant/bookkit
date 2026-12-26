import type { APIRoute } from "astro";
import type { ExportBundle, ExportRenderOptions } from "../exports";
import { createExportResponse } from "../exports";
import type { ReleaseNote } from "../releases/notes";
import type { BookVersionEntry } from "../releases/versions";
import { createBookSearchIndexEndpoint } from "../search/endpoint";
import type { BookSearchModuleMap } from "../search/sources";
import type {
	BookSitemapContentModules,
	BookSitemapOptions,
} from "../seo/book";
import { createBookSitemapEntries } from "../seo/book";
import type { BookSeoConfig } from "../seo/config";
import { buildSeoProps } from "../seo/config";
import { createSitemapXml } from "../seo/sitemap";
import type { BookAuthor } from "../seo/structured-data";

export const createSearchIndexGetHandler = (options: {
	modules: BookSearchModuleMap;
}): APIRoute => {
	const endpoint = createBookSearchIndexEndpoint(options.modules);
	return () => endpoint.GET();
};

export const createSitemapGetHandler =
	(options: {
		site: BookSeoConfig;
		content: BookSitemapContentModules;
		contentRaw?: BookSitemapOptions["contentRaw"];
		defaultLastmod?: string;
	}): APIRoute =>
	() => {
		const entries = createBookSitemapEntries({
			site: options.site,
			content: options.content,
			contentRaw: options.contentRaw,
			defaultLastmod: options.defaultLastmod,
		});

		return new Response(createSitemapXml(entries), {
			headers: {
				"Content-Type": "application/xml; charset=utf-8",
			},
		});
	};

// A body-less response: a static build writes no file for it.
const notBuilt = () => new Response(null, { status: 404 });

export const createBookExportGetHandler =
	(options: {
		getBookExportBundle: () => ExportBundle;
		format: "pdf" | "epub";
		filename: string;
		/** `false` when the book turns this format off (`exports.pdf`). */
		enabled?: boolean;
		render?: ExportRenderOptions;
	}) =>
	async () =>
		options.enabled === false
			? notBuilt()
			: createExportResponse(
					options.getBookExportBundle(),
					options.format,
					options.filename,
					options.render,
				);

export const createChapterExportHandlers = (options: {
	chapterExportSlugs: readonly string[];
	getChapterExportBundle: (slug: string) => ExportBundle | null;
	format: "pdf" | "epub";
	filenamePrefix: string;
	/** `false` when the book turns this format off (`exports.pdf`). */
	enabled?: boolean;
	render?: ExportRenderOptions;
}) => ({
	getStaticPaths: () =>
		options.enabled === false
			? []
			: options.chapterExportSlugs.map((slug) => ({
					params: { slug },
				})),
	GET: async ({ params }: { params: { slug?: string } }) => {
		if (options.enabled === false) return notBuilt();
		const slug = params.slug ?? "";
		const bundle = options.getChapterExportBundle(slug);
		if (!bundle) {
			return new Response("Not found", { status: 404 });
		}
		return createExportResponse(
			bundle,
			options.format,
			`${options.filenamePrefix}-${slug}.${options.format}`,
			options.render,
		);
	},
});

export const buildVersionArchivePageProps = (options: {
	book: {
		title: string;
		status: string;
		slug?: string;
		site?: BookSeoConfig;
		author?: BookAuthor;
	};
	versionEntries: BookVersionEntry[];
	requestUrl: string;
	ogImage: string;
	description?: string;
}) => {
	const latestVersion =
		options.versionEntries.find((entry) => entry.isLatest)?.version ??
		options.book.status;
	const seoProps = buildSeoProps({
		site: options.book.site,
		requestUrl: options.requestUrl,
		ogImage: options.ogImage,
		description:
			options.description ??
			"Browse current and archived versions of the book.",
	});

	return {
		title: `Version archive • ${options.book.title}`,
		bookTitle: options.book.title,
		author: options.book.author,
		bookVersion: latestVersion,
		bookKey: options.book.slug ?? "book",
		versions: options.versionEntries,
		description: seoProps.metaDescription,
		...seoProps,
	};
};

export const buildReleaseNotesPageProps = (options: {
	book: {
		title: string;
		status: string;
		slug?: string;
		site?: BookSeoConfig;
		author?: BookAuthor;
	};
	releases: ReleaseNote[];
	versionEntries: BookVersionEntry[];
	requestUrl: string;
	ogImage: string;
	rssUrl?: string;
	description?: string;
}) => {
	const latestVersion =
		options.versionEntries.find((entry) => entry.isLatest)?.version ??
		options.book.status;
	const seoProps = buildSeoProps({
		site: options.book.site,
		requestUrl: options.requestUrl,
		ogImage: options.ogImage,
		description:
			options.description ??
			"What changed in each version of the book, newest first.",
	});

	return {
		title: `Release notes • ${options.book.title}`,
		bookTitle: options.book.title,
		author: options.book.author,
		bookVersion: latestVersion,
		bookKey: options.book.slug ?? "book",
		rssUrl: options.rssUrl ?? "/release-notes.xml",
		releases: options.releases,
		versions: options.versionEntries,
		description: seoProps.metaDescription,
		subscribeLabel: "RSS feed",
		...seoProps,
	};
};
