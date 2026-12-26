import type { ReleaseNote } from "./notes";

export type BookVersionEntry = {
	version: string;
	title?: string;
	label?: string;
	date?: string;
	summary?: string;
	highlights?: string[];
	isLatest?: boolean;
};

type VersionEntryOptions = {
	latestVersion?: string;
	latestLabel?: string;
};

export const createVersionEntries = (
	releases: ReleaseNote[],
	{ latestVersion, latestLabel = "Latest" }: VersionEntryOptions = {},
): BookVersionEntry[] => {
	return releases.map((release) => ({
		version: release.version,
		title: release.title,
		label:
			release.version === latestVersion
				? latestLabel
				: release.title || release.version,
		date: release.date,
		summary: release.summary,
		highlights: release.highlights,
		isLatest: release.version === latestVersion,
	}));
};

/** An older version's entry in the release notes, whose card has this id. */
export const releaseNotesEntryPath = (version: string): string =>
	`/release-notes#release-${version}`;

/**
 * Where a link to `entry` goes from `pathname`: for the latest version, the
 * same page; for an older one, what changed in it. A book keeps one copy of
 * its content, so there is no archived page to link to.
 */
export const versionHref = (
	pathname: string,
	entry: BookVersionEntry,
): string => (entry.isLatest ? pathname : releaseNotesEntryPath(entry.version));
