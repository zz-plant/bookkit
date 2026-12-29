const workingDirectory = (): string => globalThis.process?.cwd?.() ?? ".";

/**
 * The book's folder: Astro's root, which the bookkit() integration sets, or
 * the working directory where nothing set it (a plain `bun test`).
 */
export const bookRoot = (): string =>
	(typeof import.meta.env === "object" && import.meta.env.BOOKKIT_ROOT) ||
	workingDirectory();
