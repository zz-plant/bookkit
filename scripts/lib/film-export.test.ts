import { afterEach, describe, expect, it } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadBookExportData } from "./book-export-data";
import {
	buildFilmExport,
	exportBookFilms,
	loadFilmReleases,
} from "./film-export";

const dirs: string[] = [];
const tempDir = () => {
	const dir = mkdtempSync(join(tmpdir(), "bookkit-film-export-"));
	dirs.push(dir);
	return dir;
};

afterEach(() => {
	while (dirs.length > 0) {
		rmSync(dirs.pop() as string, { recursive: true, force: true });
	}
});

describe("buildFilmExport", () => {
	it("builds deterministic landscape and vertical projects with captions", async () => {
		const data = await loadBookExportData("on-call");
		const releases = loadFilmReleases("on-call");
		const a = buildFilmExport(data, releases);
		const b = buildFilmExport(data, releases);

		expect(a.manifest.version).toBe(b.manifest.version);
		expect(a.manifest.book).toBe("on-call");
		expect(a.manifest.fps).toBe(60);
		expect(a.manifest.mechanisms.length).toBe(data.mechanisms.length);
		expect(a.manifest.tools.length).toBe(data.tools.length);
		expect(a.manifest.releases.length).toBe(releases.length);

		const entry = a.manifest.mechanisms.find(
			(item) => item.slug === "incident-triage",
		);
		expect(entry).toBeDefined();
		if (!entry) return;
		const landscape = JSON.parse(a.files[entry.landscape]);
		const vertical = JSON.parse(a.files[entry.vertical]);
		expect(landscape.size).toEqual([1920, 1080]);
		expect(vertical.size).toEqual([1080, 1920]);
		expect(landscape.rate).toBe("60");
		expect(landscape.clips.length).toBeGreaterThan(8);
		expect(landscape.media.title.text).toBe("Incident Triage");
		expect(a.files[entry.captions]).toContain("Incident Triage");
		expect(a.files[entry.captions]).toContain("-->");
		expect(a.files["manifest.json"]).toContain('"renderer": "bloodshot"');
		expect(a.files["README.md"]).toContain("render.sh");
		expect(a.files["render.sh"]).toContain("project validate");
		expect(landscape.media.title.font).toBe("../fonts/Newsreader-Medium.ttf");
		expect(landscape.media.kicker.font).toBe(
			"../fonts/FragmentMono-Regular.ttf",
		);
		const toolEntry = a.manifest.tools.find(
			(item) => item.slug === "classify-alert-severity",
		);
		expect(toolEntry).toBeDefined();
		if (toolEntry) {
			const toolProject = JSON.parse(a.files[toolEntry.landscape]);
			expect(toolProject.markers.steps).toBe(150);
			expect(toolProject.media.meta.text).toContain("min");
			expect(a.files[toolEntry.captions]).toContain("Steps:");
		}
	});

	it("builds a release-note film from the book's releases", async () => {
		const data = await loadBookExportData("on-call");
		const exportData = buildFilmExport(data, loadFilmReleases("on-call"));
		const release = exportData.manifest.releases[0];
		expect(release).toBeDefined();
		if (!release) return;
		const project = JSON.parse(exportData.files[release.landscape]);
		expect(project.markers.sections).toBe(300);
		expect(project.media.version.text).toContain("v");
		expect(exportData.files[release.captions]).toContain("Highlights:");
	});
});

describe("exportBookFilms", () => {
	it("writes film projects, captions, manifest, and README to a custom folder", async () => {
		const dir = join(tempDir(), "film");
		const result = await exportBookFilms("on-call", dir);
		expect("error" in result).toBe(false);
		if ("error" in result) return;
		expect(result.files).toContain("manifest.json");
		expect(result.files).toContain("README.md");
		expect(result.files).toContain("mechanisms/incident-triage.json");
		expect(result.files).toContain("mechanisms/incident-triage.vertical.json");
		expect(result.files).toContain("mechanisms/incident-triage.srt");
		expect(result.files).toContain("tools/classify-alert-severity.json");
		expect(result.files).toContain("render.sh");
		expect(result.files).toContain("fonts/Newsreader-Regular.ttf");
		expect(existsSync(join(dir, "fonts", "FragmentMono-Regular.ttf"))).toBe(
			true,
		);
		expect(existsSync(join(dir, "manifest.json"))).toBe(true);
		const manifest = JSON.parse(
			readFileSync(join(dir, "manifest.json"), "utf8"),
		);
		expect(manifest.version).toBe(result.manifest.version);
	});

	it("returns an error for a missing book", async () => {
		const result = await exportBookFilms("does-not-exist", tempDir());
		expect("error" in result).toBe(true);
	});
});
