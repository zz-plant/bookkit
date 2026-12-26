import type { BookVersionEntry } from "../releases/versions";
import { buildSeoProps, resolveBookSite, type SeoProps } from "../seo/config";
import { canonicalPathname } from "../seo/urls";
import {
	type BookAuthor,
	computeLayoutMetadata,
	type LayoutMetadataState,
} from "./layout-metadata";

type BookLayoutAstroProps = {
	title?: string;
	hasMermaid?: boolean;
	description?: string;
	ogTitle?: string;
	ogDescription?: string;
	ogImage?: string;
	ogType?: string;
	twitterCard?: "summary" | "summary_large_image" | "app" | "player";
	twitterTitle?: string;
	twitterDescription?: string;
	twitterImage?: string;
	ogSiteName?: string;
	ogLocale?: string;
	ogImageAlt?: string;
	twitterImageAlt?: string;
	structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
	robots?: string;
	canonicalPath?: string;
	canonicalUrl?: string;
};

type BookLayoutAstroContext = {
	props: BookLayoutAstroProps;
	locals?: App.Locals;
	url: URL;
};

export type BookLayoutConfig = {
	site: Parameters<typeof buildSeoProps>[0]["site"];
	title: string;
	/** The byline: shown in the colophon, previews, and metadata. */
	author?: BookAuthor;
	status?: string;
	slug?: string;
};

export type BookLayoutRouteState = {
	requestPathname: string;
	normalizedPath: string;
	isArchivePage: boolean;
	isReadRoute: boolean;
	isDownloadsRoute: boolean;
	isReadDetailRoute: boolean;
};

export type BookLayoutVersionDisplayState = {
	entries: BookVersionEntry[];
	hasVersions: boolean;
	resolvedVersion?: string;
	currentVersionIsLatest: boolean;
	badgeLabel: string | null;
	archivePath: string;
};

export type BookLayoutRenderState = {
	pageTitle: string;
	lang: string;
	hasMermaid: boolean;
	metaDescription?: string;
	ogImage?: string;
	ogType: string;
	version: BookLayoutVersionDisplayState;
	routes: BookLayoutRouteState;
	head: LayoutMetadataState;
};

export type BookLayoutState = {
	seoProps: SeoProps;
	versionEntries: BookVersionEntry[];
	resolvedVersion?: string;
	bookTitle: string;
	bookKey: string;
	renderState: BookLayoutRenderState;
};

export type CreateBookLayoutRenderStateOptions = {
	title?: string;
	hasMermaid?: boolean;
	bookTitle: string;
	author?: BookAuthor;
	bookVersion?: string;
	seoProps: SeoProps;
	requestPathname: string;
	versionEntries: BookVersionEntry[];
	versionArchivePath?: string;
	versionArchiveNoindex?: boolean;
};

export type BookLayoutOptions = {
	astro: BookLayoutAstroContext;
	bookConfig: BookLayoutConfig;
	versionEntries: BookVersionEntry[];
};

const normalizePath = (pathname: string): string =>
	pathname.replace(/\/$/, "") || "/";

export const createBookLayoutRenderState = (
	options: CreateBookLayoutRenderStateOptions,
): BookLayoutRenderState => {
	const {
		title,
		hasMermaid = false,
		bookTitle,
		author,
		bookVersion,
		seoProps,
		requestPathname,
		versionEntries,
		versionArchivePath = "/versions",
		versionArchiveNoindex = true,
	} = options;

	const pageTitle = title ?? bookTitle;
	const normalizedPath = normalizePath(requestPathname || "/");
	const hasVersions = versionEntries.length > 0;
	const resolvedVersion = bookVersion;
	const currentVersionEntry =
		versionEntries.find((entry) => entry.version === resolvedVersion) ??
		versionEntries.find((entry) => entry.isLatest);
	const versionBadgeLabel = hasVersions
		? currentVersionEntry?.isLatest
			? "Latest"
			: resolvedVersion
				? `v${resolvedVersion}`
				: null
		: null;
	const normalizedArchivePath = normalizePath(versionArchivePath);
	const isArchivePage = normalizedPath === normalizedArchivePath;
	const isReadRoute =
		normalizedPath === "/read" || normalizedPath.startsWith("/read/");
	const isDownloadsRoute = normalizedPath === "/downloads";
	const isReadDetailRoute = isReadRoute && normalizedPath !== "/read";

	const head = computeLayoutMetadata({
		robots: seoProps.robots,
		versionArchiveNoindex,
		isArchivePage,
		ogTitle: seoProps.ogTitle,
		pageTitle,
		ogDescription: seoProps.ogDescription,
		metaDescription: seoProps.metaDescription,
		twitterCard: seoProps.twitterCard,
		twitterImage: seoProps.twitterImage,
		ogImage: seoProps.ogImage,
		twitterTitle: seoProps.twitterTitle,
		twitterDescription: seoProps.twitterDescription,
		ogSiteName: seoProps.ogSiteName,
		bookTitle,
		ogLocale: seoProps.ogLocale,
		ogImageAlt: seoProps.ogImageAlt,
		twitterImageAlt: seoProps.twitterImageAlt,
		resolvedCanonical: seoProps.canonicalUrl,
		structuredData: seoProps.structuredData,
		siteUrl: seoProps.siteUrl,
		author,
	});

	return {
		pageTitle,
		lang: "en",
		hasMermaid,
		metaDescription: seoProps.metaDescription,
		ogImage: seoProps.ogImage,
		// Read detail pages are articles in a book; hubs and indexes are the site.
		ogType: seoProps.ogType ?? (isReadDetailRoute ? "article" : "website"),
		version: {
			entries: versionEntries,
			hasVersions,
			resolvedVersion,
			currentVersionIsLatest: Boolean(currentVersionEntry?.isLatest),
			badgeLabel: versionBadgeLabel,
			archivePath: versionArchivePath,
		},
		routes: {
			requestPathname: requestPathname || "/",
			normalizedPath,
			isArchivePage,
			isReadRoute,
			isDownloadsRoute,
			isReadDetailRoute,
		},
		head,
	};
};

export const createBookLayoutState = (
	options: BookLayoutOptions,
): BookLayoutState => {
	const { astro, bookConfig, versionEntries } = options;
	const { props, locals, url } = astro;
	const originalUrl =
		typeof locals?.originalUrl === "string"
			? new URL(locals.originalUrl)
			: null;
	const requestUrl =
		typeof locals?.originalUrl === "string"
			? locals.originalUrl
			: url.toString();
	// Astro reports directory-format pages with a trailing slash; the host and
	// the sitemap serve them without one, so every derived URL drops it.
	const requestPathname = canonicalPathname(
		originalUrl?.pathname ?? url.pathname,
	);
	const latestVersion = versionEntries.find((entry) => entry.isLatest)?.version;
	const resolvedVersion = latestVersion ?? bookConfig.status;
	const seoProps = buildSeoProps({
		// An unreleased book's pages are noindex whatever site.indexable says.
		site: resolveBookSite(bookConfig),
		requestUrl,
		description: props.description,
		ogTitle: props.ogTitle,
		ogDescription: props.ogDescription,
		ogImage: props.ogImage,
		ogType: props.ogType,
		twitterCard: props.twitterCard,
		twitterTitle: props.twitterTitle,
		twitterDescription: props.twitterDescription,
		twitterImage: props.twitterImage,
		ogSiteName: props.ogSiteName,
		ogLocale: props.ogLocale,
		ogImageAlt: props.ogImageAlt,
		twitterImageAlt: props.twitterImageAlt,
		structuredData: props.structuredData,
		robots: props.robots,
		canonicalPath: props.canonicalPath ?? requestPathname,
		canonicalUrl: props.canonicalUrl,
	});
	const bookTitle = bookConfig.title;
	const bookKey = bookConfig.slug ?? "book";

	return {
		seoProps,
		versionEntries,
		resolvedVersion,
		bookTitle,
		bookKey,
		renderState: createBookLayoutRenderState({
			title: props.title,
			hasMermaid: props.hasMermaid ?? false,
			bookTitle,
			author: bookConfig.author,
			bookVersion: resolvedVersion,
			seoProps,
			requestPathname,
			versionEntries,
		}),
	};
};
