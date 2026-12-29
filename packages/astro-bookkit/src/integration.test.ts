import { describe, expect, it } from "bun:test";
import {
	mkdirSync,
	mkdtempSync,
	readdirSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
	BOOK_MODULE_ID,
	type BookkitIntegrationOptions,
	bookkit,
	bookModule,
	collidingPages,
	routePatternOf,
} from "./integration";
import { safeHtmlMdastPlugins } from "./markdown/safe-html";

type Command = "dev" | "build";

type InjectedRoute = { pattern: string; entrypoint: URL; prerender?: boolean };

/**
 * Runs config setup for a book at `root`, then route setup for each route;
 * returns their prerender and the routes injected.
 */
const setUp = (
	options: BookkitIntegrationOptions,
	command: Command,
	components: string[],
	root = new URL("file:///book/"),
) => {
	const hooks = bookkit(options).hooks as Record<
		string,
		(params: Record<string, unknown>) => void
	>;
	const updates: Array<Record<string, unknown>> = [];
	const injected: InjectedRoute[] = [];
	hooks["astro:config:setup"]({
		command,
		config: {
			root,
			srcDir: new URL("src/", root),
			publicDir: new URL("static/", root),
		},
		injectRoute: (route: InjectedRoute) => injected.push(route),
		updateConfig: (update: Record<string, unknown>) => updates.push(update),
	});
	const prerender = components.map((component) => {
		const route: { component: string; prerender?: boolean } = { component };
		hooks["astro:route:setup"]({ route });
		return route.prerender;
	});
	return { prerender, updates, injected };
};

const injectedPattern = (routes: InjectedRoute[], pattern: string) =>
	routes.find((route) => route.pattern === pattern);

const ROUTES = ["src/pages/api/mcp.json.ts", "src/pages/read/index.astro"];

describe("bookkit() integration", () => {
	it("runs API routes on demand in dev, so POST reaches them", () => {
		expect(setUp({}, "dev", ROUTES).prerender).toEqual([false, undefined]);
	});

	it("leaves a static build's routes to be prerendered", () => {
		expect(setUp({}, "build", ROUTES).prerender).toEqual([
			undefined,
			undefined,
		]);
	});

	it("serves the engine's pages and API routes to every book", () => {
		const { injected } = setUp({}, "build", []);
		for (const pattern of [
			"/",
			"/404",
			"/read/chapters",
			"/read/chapters/[slug]",
			"/read/examples/[...slug]",
			"/exports/chapters/[slug].pdf",
			"/sitemap.xml",
			"/api/mcp.json",
		]) {
			// The entrypoint is the engine's page file.
			expect(injectedPattern(injected, pattern)?.entrypoint.href).toContain(
				"/src/routes/pages/",
			);
		}
	});

	it("runs the engine's API routes on demand in dev only", () => {
		const prerenderOf = (...args: Parameters<typeof setUp>) =>
			injectedPattern(setUp(...args).injected, "/api/mcp.json")?.prerender;
		expect(prerenderOf({}, "dev", [])).toBe(false);
		expect(prerenderOf({}, "build", [])).toBeUndefined();
		expect(
			injectedPattern(setUp({}, "dev", []).injected, "/read")?.prerender,
		).toBeUndefined();
	});

	it("lets a page in the book's src/pages/ replace the engine's page at its URL", () => {
		const book = mkdtempSync(join(tmpdir(), "bookkit-integration-"));
		try {
			for (const page of [
				"read/examples/index.astro",
				"sitemap.xml.ts",
				"colophon.astro",
				"_draft/read.astro",
			]) {
				mkdirSync(join(book, "src", "pages", page, ".."), { recursive: true });
				writeFileSync(join(book, "src", "pages", page), "");
			}
			const { injected } = setUp({}, "build", [], pathToFileURL(`${book}/`));
			expect(injectedPattern(injected, "/read/examples")).toBeUndefined();
			expect(injectedPattern(injected, "/sitemap.xml")).toBeUndefined();
			// Astro skips `_` names, so they replace nothing.
			expect(injectedPattern(injected, "/read")).toBeDefined();
			expect(
				injectedPattern(injected, "/read/examples/[...slug]"),
			).toBeDefined();
		} finally {
			rmSync(book, { recursive: true, force: true });
		}
	});

	it("tells the exports where the book's folder and public folder are", () => {
		const { define } = (
			setUp({}, "build", []).updates[0] as {
				vite: { define: Record<string, string> };
			}
		).vite;

		expect(define["import.meta.env.BOOKKIT_ROOT"]).toBe('"/book/"');
		expect(define["import.meta.env.BOOKKIT_PUBLIC_DIR"]).toBe(
			'"/book/static/"',
		);
	});

	it("adds the link and HTML rules to the book's Markdown processor, and says when it cannot", () => {
		const hooks = bookkit().hooks as Record<
			string,
			(params: Record<string, unknown>) => void
		>;
		const setUpWith = (processor: { name: string; options: object }) => {
			const warnings: string[] = [];
			hooks["astro:config:setup"]({
				command: "build",
				config: {
					root: new URL("file:///book/"),
					srcDir: new URL("file:///book/src/"),
					publicDir: new URL("file:///book/static/"),
					markdown: { processor },
				},
				logger: { warn: (message: string) => warnings.push(message) },
				injectRoute: () => {},
				updateConfig: () => {},
			});
			return warnings;
		};

		// The shape satteri() from @astrojs/markdown-satteri returns.
		const processor = {
			name: "satteri",
			options: { mdastPlugins: [], hastPlugins: [], features: {} },
		};
		expect(setUpWith(processor)).toEqual([]);
		expect(processor.options.mdastPlugins).toEqual(safeHtmlMdastPlugins);
		expect(setUpWith({ name: "custom", options: {} })).toEqual([
			"markdown.processor \"custom\" in astro.config.mjs is not one Bookkit can add its HTML check to, so scripts, event handlers, and links to javascript:, vbscript:, and data: addresses in the book's content reach its pages. Remove markdown.processor to use Astro's default.",
		]);
	});

	it("drops a dependency's module-level directive warning, whichever bundler words it", () => {
		const { onwarn } = (
			setUp({}, "build", []).updates[0] as {
				vite: {
					build: {
						rollupOptions: {
							onwarn: (
								warning: { code: string; message: string },
								warn: (warning: unknown) => void,
							) => void;
						};
					};
				};
			}
		).vite.build.rollupOptions;
		const shown: unknown[] = [];
		const directive = {
			code: "MODULE_LEVEL_DIRECTIVE",
			message:
				'The semantics of the module level directive "use client" in "web-haptics/dist/index.mjs" may not be preserved when bundling.',
		};
		const other = { code: "EVAL", message: "Use of direct `eval`" };
		onwarn(directive, (warning) => shown.push(warning));
		onwarn(other, (warning) => shown.push(warning));

		expect(shown).toEqual([other]);
	});
});

describe("collidingPages", () => {
	it("finds pages Astro would serve at one URL, a .md ending included", () => {
		expect(
			collidingPages([
				"read/chapters/[slug].astro",
				"read/chapters/[slug].md.ts",
				"llms.txt.ts",
			]),
		).toEqual([["read/chapters/[slug].astro", "read/chapters/[slug].md.ts"]]);
	});

	it("finds none among the engine's own pages", () => {
		const dir = fileURLToPath(new URL("./routes/pages/", import.meta.url));
		const pages = readdirSync(dir, { recursive: true })
			.map((entry) => String(entry).replaceAll("\\", "/"))
			.filter((file) => /\.(astro|ts)$/.test(file));
		expect(pages.length).toBeGreaterThan(10);
		expect(collidingPages(pages)).toEqual([]);
	});
});

describe("routePatternOf", () => {
	it("names a page's URL the way Astro names file routes", () => {
		expect(routePatternOf("index.astro")).toBe("/");
		expect(routePatternOf("404.astro")).toBe("/404");
		expect(routePatternOf("read/chapters/index.astro")).toBe("/read/chapters");
		expect(routePatternOf("read/chapters.astro")).toBe("/read/chapters");
		expect(routePatternOf("read/examples/[...slug].astro")).toBe(
			"/read/examples/[...slug]",
		);
		expect(routePatternOf("sitemap.xml.ts")).toBe("/sitemap.xml");
	});
});

describe("bookModule", () => {
	it("serves virtual:bookkit/book and nothing else", () => {
		const plugin = bookModule("src");
		const id = plugin.resolveId(BOOK_MODULE_ID);
		expect(typeof id).toBe("string");
		expect(plugin.resolveId("./book.config")).toBeNull();
		expect(plugin.load("/src/book.config.ts")).toBeNull();
		expect(plugin.load(id as string)).toContain(
			'import bookConfig from "/src/book.config";',
		);
	});

	it("globs the book's content from the root, keyed as book apps globbed it from src/lib/", () => {
		const code = bookModule("site/src").load(
			bookModule("site/src").resolveId(BOOK_MODULE_ID) as string,
		) as string;
		expect(code).toContain(
			'import.meta.glob("/site/src/content/book/examples/**/*.mdx", { eager: true })',
		);
		expect(code).toContain(
			'import.meta.glob("/site/src/content/book/chapters/*.mdx", { eager: true, query: "?raw", import: "default" })',
		);
		expect(code).toContain('key.replace("/site/src/", "../")');
	});
});
