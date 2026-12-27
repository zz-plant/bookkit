import {
	createReleaseNotes,
	type ReleaseModule,
	type ReleaseNote,
} from "../releases/notes";

export const createReleaseNotesFromModules = (
	modules: Record<string, ReleaseModule>,
): ReleaseNote[] => {
	return createReleaseNotes(modules);
};
