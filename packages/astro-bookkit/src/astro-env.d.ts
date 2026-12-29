/// <reference types="astro/client" />
/// <reference path="./virtual-book.d.ts" />

// What the engine puts on `Astro.locals` and `import.meta.env`. Book apps
// load this through `"types": ["@bookkit/astro-bookkit/env"]` in their tsconfig.

declare global {
	namespace App {
		interface Locals {
			/** Set by middleware when a request is rewritten to another path. */
			originalUrl?: string;
		}
	}

	interface ImportMetaEnv {
		readonly SITE_URL?: string;
		/** The book's folder (Astro's root), set by the bookkit() integration. */
		readonly BOOKKIT_ROOT?: string;
		/** Astro's public folder, set by the bookkit() integration. */
		readonly BOOKKIT_PUBLIC_DIR?: string;
	}
}

export {};
