import type { ToolDefinitionMetadata } from "./tool-handlers/types";

export const TOOL_NAMES = [
	"bookkit.create_book",
	"bookkit.read_book",
	"bookkit.list_books",
	"bookkit.list_content",
	"bookkit.list_skills",
	"bookkit.list_mechanisms",
	"bookkit.validate_book",
	"bookkit.compile_book",
	"bookkit.export_book",
	"bookkit.check_separation",
	"bookkit.check_corpus",
	"bookkit.find_similar_mechanisms",
	"bookkit.get_content_contract",
	"bookkit.check_content",
	"bookkit.write_content",
	"bookkit.status",
	"bookkit.bets",
] as const;

export type ToolName = (typeof TOOL_NAMES)[number];
export const TOOL_NAME_SET: ReadonlySet<string> = new Set<string>(TOOL_NAMES);
export const isToolName = (value: unknown): value is ToolName =>
	typeof value === "string" && TOOL_NAME_SET.has(value);

/**
 * Agents load tools/list into every session, so descriptions here are terse:
 * a tool says what it does and when to pick it; a parameter says only what
 * its name and type do not (format, where the value comes from, the effect of
 * omitting it), and has no description when they say it all.
 *
 * Metadata is limited to what behavior or annotations read: safety (permission
 * scope), runtimeClass (how long it may take), idempotent, and destructive.
 */
export const TOOL_DEFINITIONS: readonly ToolDefinitionMetadata[] = [
	{
		name: "bookkit.create_book",
		description:
			"Scaffold a new book app in apps/<book> from the engine's starter template, then run bun install (bun run new:book).",
		safety: "requires_guard",
		runtimeClass: "moderate",
		idempotent: false,
		inputSchema: {
			type: "object",
			properties: {
				book: {
					type: "string",
					description:
						"Slug, e.g. field-notes. A name such as Field Notes is made a slug and becomes the title unless title is given.",
				},
				title: {
					type: "string",
					description: "Default: made from book.",
				},
				frame: {
					type: "string",
					description:
						"intervention (default), explainer, field-guide, or runbook.",
				},
			},
			required: ["book"],
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.read_book",
		description:
			"Read a book's content: without slug, an index of records (section, slug, title, lines); with slug, that record and its text; with full: true, the text of every record listed.",
		safety: "read_only",
		runtimeClass: "instant",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {
				section: {
					type: "string",
					enum: [
						"mechanism",
						"tool",
						"example",
						"chapter",
						"glossary",
						"chapters",
						"mechanisms",
						"toolkit",
						"examples",
						"tools",
					],
				},
				slug: {
					type: "string",
				},
				full: {
					type: "boolean",
					description: "Large for a whole book: filter by section first.",
				},
				book: {
					type: "string",
					description: "Book slug. Default: the served book.",
				},
			},
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.list_books",
		description: "List available book slugs in this workspace.",
		safety: "read_only",
		runtimeClass: "short",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {},
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.list_content",
		description: "List available content section counts for a book.",
		safety: "read_only",
		runtimeClass: "instant",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {
				book: {
					type: "string",
					description: "Book slug. Default: the served book.",
				},
			},
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.list_skills",
		description:
			"List local agent skills that can guide contribution workflows.",
		safety: "read_only",
		runtimeClass: "instant",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {},
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.list_mechanisms",
		description: "List mechanism slugs, titles, and MCP resource URIs.",
		safety: "read_only",
		runtimeClass: "instant",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {
				section: {
					type: "string",
					enum: ["mechanisms", "mechanism"],
				},
				book: {
					type: "string",
					description: "Book slug. Default: the served book.",
				},
			},
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.validate_book",
		description:
			"Validate a whole book with the checks bun run validate runs; each finding has a code, field, fix, and file. The book's status in book.config.ts sets the rules: a published or stable book gets release rules (draft records, broken links, and other unfinished work are errors).",
		safety: "read_only",
		runtimeClass: "long",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {
				book: {
					type: "string",
					description: "Book slug. Default: the served book.",
				},
				releaseMode: {
					type: "boolean",
					description:
						"true applies release rules whatever the book's status, to see what publishing it would need.",
				},
			},
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.compile_book",
		description:
			"Validate as bookkit.validate_book does (a published or stable book gets release rules), then build the book (bun run compile:book). Validation errors stop the compile.",
		safety: "mutating",
		runtimeClass: "moderate",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {
				book: {
					type: "string",
					description: "Book slug. Default: the served book.",
				},
			},
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.export_book",
		description:
			"Export compiled book output as GitBook (default), Agent Skill pack (skills), eval rubric (rubric), or structured JSON bundle (json).",
		safety: "mutating",
		runtimeClass: "moderate",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {
				book: {
					type: "string",
					description: "Book slug. Default: the served book.",
				},
				format: {
					type: "string",
					enum: ["gitbook", "skills", "json", "rubric"],
					description: "Export format (default: gitbook).",
				},
			},
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.check_separation",
		description: "Run architecture-boundary checks for the workspace.",
		safety: "read_only",
		runtimeClass: "moderate",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {},
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.check_corpus",
		description:
			"Compare mechanisms across the corpus books (corpus.json): clusters of overlapping mechanisms, shared slugs whose contracts drifted, and stale rulings. Use before naming or editing a mechanism.",
		safety: "read_only",
		runtimeClass: "moderate",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {
				semantic: {
					type: "boolean",
					description:
						"true also compares meaning, which needs the local embedding model: already downloaded, or BOOKKIT_DOWNLOAD_MODEL=1 set in the server's environment to allow the ~520 MB download. Otherwise wording alone is compared and the summary says so.",
				},
			},
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.find_similar_mechanisms",
		description:
			"Before coining a mechanism, list existing ones in any book that it may duplicate, and whether its slug already exists. Bind an existing slug when one fits.",
		safety: "read_only",
		runtimeClass: "short",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {
				title: {
					type: "string",
				},
				definition: {
					type: "string",
					description: "One sentence; it joins the comparison.",
				},
				semantic: {
					type: "boolean",
					description:
						"true ranks by meaning, finding the same idea in different words. It needs the local embedding model: already downloaded, or BOOKKIT_DOWNLOAD_MODEL=1 set in the server's environment to allow the ~520 MB download. Otherwise ranking is by wording and result.note says why.",
				},
			},
			required: ["title"],
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.get_content_contract",
		description:
			"What a content file must contain to compile, per section: each field, whether its absence is an error or a warning, what to write in it, the frontmatter's JSON Schema, and a template that compiles. Read it before drafting a file.",
		safety: "read_only",
		runtimeClass: "instant",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {
				section: {
					type: "string",
					enum: [
						"mechanism",
						"tool",
						"example",
						"chapter",
						"glossary",
						"chapters",
						"mechanisms",
						"toolkit",
						"examples",
						"tools",
					],
					description: "Omit for all five sections.",
				},
			},
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.check_content",
		description:
			"Compile one candidate content file without writing it: the checks bun run validate runs, against the book (mechanism references, prerequisites and /read/ links, its frame and status) and the MDX compiler its build uses; each finding has a code, field, and fix. Check until ok, then write the file (bookkit.write_content writes it for you).",
		safety: "read_only",
		runtimeClass: "short",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {
				section: {
					type: "string",
					enum: [
						"mechanism",
						"tool",
						"example",
						"chapter",
						"glossary",
						"chapters",
						"mechanisms",
						"toolkit",
						"examples",
						"tools",
					],
				},
				source: {
					type: "string",
					description: "The full file text, frontmatter included.",
				},
				book: {
					type: "string",
					description: "Book slug. Default: the served book.",
				},
				format: {
					type: "string",
					enum: ["mdx", "md"],
					description:
						"Default mdx. md is for a .md file, where HTML comments are allowed.",
				},
				releaseMode: {
					type: "boolean",
					description:
						"true applies release rules (a draft record, broken links, and unknown prerequisites are errors) whatever the book's status. Otherwise they apply when the book, or the record's own status, is published or stable.",
				},
			},
			required: ["section", "source"],
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.write_content",
		description:
			"Check one content file as bookkit.check_content does and, when it passes, write it into the book: a chapter after the last one, an example under its mechanism, anything else as <slug>.mdx. A file that already exists is replaced only with overwrite: true.",
		safety: "requires_guard",
		runtimeClass: "short",
		idempotent: true,
		destructive: true,
		inputSchema: {
			type: "object",
			properties: {
				section: {
					type: "string",
					enum: [
						"mechanism",
						"tool",
						"example",
						"chapter",
						"glossary",
						"chapters",
						"mechanisms",
						"toolkit",
						"examples",
						"tools",
					],
				},
				source: {
					type: "string",
					description: "The full file text, frontmatter included.",
				},
				book: {
					type: "string",
					description: "Book slug. Default: the served book.",
				},
				file: {
					type: "string",
					description:
						"A .mdx or .md path inside the section folder (e.g. 05-intro.mdx), instead of the one chosen from the slug.",
				},
				overwrite: {
					type: "boolean",
				},
				releaseMode: {
					type: "boolean",
					description: "As for bookkit.check_content.",
				},
			},
			required: ["section", "source"],
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.status",
		description:
			"Every book's chapters, stub chapters, mechanisms, and tools; and for one book which chapters bind which mechanisms. Use to pick the next chapter to write or the mechanism no chapter uses.",
		safety: "read_only",
		runtimeClass: "short",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {
				book: {
					type: "string",
					description: "Book slug. Default: the served book.",
				},
			},
			additionalProperties: false,
		},
	},
	{
		name: "bookkit.bets",
		description:
			"The maintainers' active bet (docs/bets.md) and how it measures, from git. Call before engine work: work that serves no bet is maintenance.",
		safety: "read_only",
		runtimeClass: "short",
		idempotent: true,
		inputSchema: {
			type: "object",
			properties: {},
			additionalProperties: false,
		},
	},
];
