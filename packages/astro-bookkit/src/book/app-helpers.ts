import type { ReleaseModule, ReleaseNote } from "../releases/notes";
import {
	type BookContentModules,
	type BookContentRawModules,
	type BookEntryPoints,
	createBookEntryPoints,
} from "./entrypoints";
import { createBookExportHelpersFromConfig } from "./exports";
import { createReleaseNotesFromModules } from "./releases";

export type BookEntrypointModules = {
	contentModules: BookContentModules;
	contentRawModules: BookContentRawModules;
	releaseModules: Record<string, ReleaseModule>;
};

export const createBookEntryPointsFromModules = (
	modules: BookEntrypointModules,
): BookEntryPoints => {
	return createBookEntryPoints({
		contentModules: modules.contentModules,
		contentRawModules: modules.contentRawModules,
		releaseModules: modules.releaseModules,
	});
};

export const createReleaseNoteHelpers = (
	releaseModules: Record<string, ReleaseModule>,
): {
	releaseModules: Record<string, ReleaseModule>;
	getReleaseNotes: () => ReleaseNote[];
} => {
	return {
		releaseModules,
		getReleaseNotes: () => createReleaseNotesFromModules(releaseModules),
	};
};

export const createChapterExportSlugs = (
	chapterModules: Record<string, unknown>,
): string[] => {
	return Object.values(chapterModules)
		.map((module) => {
			const typedModule = module as { frontmatter?: { slug?: string } };
			return typedModule.frontmatter?.slug;
		})
		.filter(
			(slug): slug is string => typeof slug === "string" && slug.length > 0,
		);
};

export { createBookExportHelpersFromConfig };
