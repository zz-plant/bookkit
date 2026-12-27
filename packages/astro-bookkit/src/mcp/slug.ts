/** A name made into a slug: lowercase words joined by hyphens. */
export const toSlug = (raw: string): string =>
	raw
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/(^-|-$)/g, "");
