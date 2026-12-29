import type { ReleaseModule } from "./notes";
import { createReleaseNotes } from "./notes";
import {
	createReleaseNotesRssResponse,
	type ReleaseNotesRssOptions,
} from "./rss";

export const createReleaseNotesRssEndpoint = ({
	modules,
	siteUrl,
	bookTitle,
	rss,
}: {
	modules: Record<string, ReleaseModule>;
	siteUrl: string;
	bookTitle: string;
	rss?: Partial<ReleaseNotesRssOptions> & { releaseNotesPath?: string };
}) => {
	return {
		GET: () => {
			const releases = createReleaseNotes(modules);
			return createReleaseNotesRssResponse({
				siteUrl,
				bookTitle,
				releases,
				...(rss ?? {}),
			});
		},
	};
};
