export type ContentModuleLike = {
	frontmatter?: unknown;
};

export type ContentEntry<
	TModule extends ContentModuleLike = ContentModuleLike,
> = {
	slug: string;
	module: TModule;
};

const resolveSlugFromPath = (path: string): string =>
	path
		.split("/")
		.pop()
		?.replace(/\.mdx?$/, "") ?? path;

const slugOf = (module: ContentModuleLike): string | undefined => {
	const frontmatter = module.frontmatter as { slug?: unknown } | undefined;
	return typeof frontmatter?.slug === "string" && frontmatter.slug
		? frontmatter.slug
		: undefined;
};

/**
 * One entry per content record, keyed by slug: the record's frontmatter slug,
 * else its file name. Files are read in path order, so numbered chapter files
 * keep the author's order.
 */
export const contentEntries = <TModule extends ContentModuleLike>(
	modules: Record<string, TModule>,
): ContentEntry<TModule>[] => {
	const bySlug = new Map<string, TModule>();
	for (const [path, module] of Object.entries(modules).sort(([a], [b]) =>
		a.localeCompare(b),
	)) {
		const slug = slugOf(module) ?? resolveSlugFromPath(path);
		if (!slug || bySlug.has(slug)) continue;
		bySlug.set(slug, module);
	}
	return Array.from(bySlug, ([slug, module]) => ({ slug, module }));
};

export const contentSlugs = <TModule extends ContentModuleLike>(
	modules: Record<string, TModule>,
): string[] => contentEntries(modules).map((entry) => entry.slug);

export const contentModuleBySlug = <TModule extends ContentModuleLike>(
	modules: Record<string, TModule>,
	slug: string,
): TModule | null =>
	contentEntries(modules).find((entry) => entry.slug === slug)?.module ?? null;
