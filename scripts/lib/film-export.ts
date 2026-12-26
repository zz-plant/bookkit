import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { repoRoot } from "../_lib";
import { type BookExportData, loadBookExportData } from "./book-export-data";
import {
	arrayValue,
	listContentFiles,
	parseFrontmatter,
	toStringValue,
} from "./content-frontmatter";

const FPS = 60;
const MECHANISM_FRAMES = 600;
const RELEASE_FRAMES = 480;
const INK = "#F2EFE8";
const MUTED = "#9AA4B2";
const DIM = "#6F7785";
const ACCENT = "#E76F51";
const PAPER = "#101216";

type Orientation = "landscape" | "vertical";

type FilmSize = { width: number; height: number };

const SIZES: Record<Orientation, FilmSize> = {
	landscape: { width: 1920, height: 1080 },
	vertical: { width: 1080, height: 1920 },
};

type FilmMarkerMap = Record<string, number>;

export type FilmProject = {
	version: 1;
	rate: string;
	size: [number, number];
	markers: FilmMarkerMap;
	media: Record<string, Record<string, unknown>>;
	clips: Array<Record<string, unknown>>;
};

export type FilmRelease = {
	id: string;
	title: string;
	version: string;
	date: string;
	summary: string;
	highlights: string[];
	changedSections: string[];
};

export type FilmManifestEntry = {
	kind: "mechanism" | "release";
	slug: string;
	title: string;
	landscape: string;
	vertical: string;
	captions: string;
	frames: number;
	markers: FilmMarkerMap;
};

export type FilmManifest = {
	$comment: string;
	schemaVersion: 1;
	book: string;
	title: string;
	version: string;
	renderer: "bloodshot";
	fps: number;
	mechanisms: FilmManifestEntry[];
	releases: FilmManifestEntry[];
};

export type FilmExport = {
	manifest: FilmManifest;
	files: Record<string, string>;
};

const wrapText = (value: string, width: number): string => {
	const words = value.replace(/\s+/g, " ").trim().split(" ");
	const lines: string[] = [];
	let current = "";
	for (const word of words) {
		if (current.length === 0) current = word;
		else if (current.length + 1 + word.length <= width) current += ` ${word}`;
		else {
			lines.push(current);
			current = word;
		}
	}
	if (current) lines.push(current);
	return lines.join("\n");
};

const bulletText = (items: readonly string[], width: number, max = 3): string =>
	items
		.slice(0, max)
		.map((item) => wrapText(`• ${item}`, width))
		.join("\n");

const textMedia = (
	text: string,
	options: {
		size: number;
		color: string;
		weight?: string;
		align?: "left" | "center" | "right";
		lineHeight?: number;
		tracking?: number;
	},
): Record<string, unknown> => ({
	type: "text",
	text,
	size: options.size,
	color: options.color,
	...(options.weight ? { weight: options.weight } : {}),
	align: options.align ?? "left",
	valign: "top",
	...(options.lineHeight ? { line_height: options.lineHeight } : {}),
	...(options.tracking !== undefined ? { tracking_em: options.tracking } : {}),
});

const singleLineTracking = (text: string, tracking: number) =>
	text.includes("\n") ? {} : { tracking_em: tracking };

const fadeIn = (frames: number) => ({
	opacity: [
		{ at: 0, value: 0, ease: "smooth" },
		{ at: frames, value: 1 },
	],
});

const mechanismLayout = (orientation: Orientation) =>
	orientation === "landscape"
		? {
				margin: 120,
				kicker: { rect: [120, 92, 1500, 36], size: 24 },
				rule: [120, 150, 72, 6],
				title: {
					rect: [120, 186, 1680, 260],
					size: 104,
					lineHeight: 122,
					wrap: 24,
				},
				definition: {
					rect: [120, 462, 1680, 190],
					size: 36,
					lineHeight: 46,
					wrap: 76,
				},
				isLabel: { rect: [120, 676, 400, 30], size: 21 },
				is: { rect: [120, 712, 800, 230], size: 27, lineHeight: 35, wrap: 52 },
				isNotLabel: { rect: [980, 676, 400, 30], size: 21 },
				isNot: {
					rect: [980, 712, 820, 230],
					size: 27,
					lineHeight: 35,
					wrap: 52,
				},
				test: {
					rect: [120, 930, 1680, 90],
					size: 23,
					lineHeight: 30,
					wrap: 96,
				},
				footer: { rect: [120, 1034, 900, 28], size: 20 },
			}
		: {
				margin: 72,
				kicker: { rect: [72, 120, 936, 36], size: 22 },
				rule: [72, 184, 64, 6],
				title: {
					rect: [72, 220, 936, 210],
					size: 78,
					lineHeight: 92,
					wrap: 20,
				},
				definition: {
					rect: [72, 450, 936, 330],
					size: 32,
					lineHeight: 42,
					wrap: 42,
				},
				isLabel: { rect: [72, 810, 400, 30], size: 21 },
				is: { rect: [72, 846, 936, 270], size: 26, lineHeight: 34, wrap: 44 },
				isNotLabel: { rect: [72, 1150, 400, 30], size: 21 },
				isNot: {
					rect: [72, 1186, 936, 270],
					size: 26,
					lineHeight: 34,
					wrap: 44,
				},
				test: {
					rect: [72, 1500, 936, 180],
					size: 24,
					lineHeight: 32,
					wrap: 44,
				},
				footer: { rect: [72, 1840, 900, 28], size: 20 },
			};

const releaseLayout = (orientation: Orientation) =>
	orientation === "landscape"
		? {
				kicker: { rect: [120, 92, 1500, 36], size: 24 },
				rule: [120, 150, 72, 6],
				version: { rect: [120, 184, 600, 54], size: 42 },
				title: {
					rect: [120, 248, 1680, 220],
					size: 84,
					lineHeight: 100,
					wrap: 30,
				},
				summary: {
					rect: [120, 480, 1680, 160],
					size: 38,
					lineHeight: 50,
					wrap: 68,
				},
				highlights: {
					rect: [120, 650, 1680, 250],
					size: 28,
					lineHeight: 40,
					wrap: 74,
				},
				sections: {
					rect: [120, 940, 1680, 40],
					size: 21,
					lineHeight: 28,
					wrap: 90,
				},
				date: { rect: [120, 1034, 800, 28], size: 20 },
			}
		: {
				kicker: { rect: [72, 120, 936, 36], size: 22 },
				rule: [72, 184, 64, 6],
				version: { rect: [72, 220, 600, 54], size: 40 },
				title: {
					rect: [72, 280, 936, 230],
					size: 62,
					lineHeight: 74,
					wrap: 22,
				},
				summary: {
					rect: [72, 530, 936, 250],
					size: 30,
					lineHeight: 40,
					wrap: 40,
				},
				highlights: {
					rect: [72, 790, 936, 380],
					size: 25,
					lineHeight: 33,
					wrap: 44,
				},
				sections: {
					rect: [72, 1220, 936, 100],
					size: 20,
					lineHeight: 28,
					wrap: 44,
				},
				date: { rect: [72, 1840, 800, 28], size: 20 },
			};

export const buildMechanismFilm = (
	book: string,
	mechanism: BookExportData["mechanisms"][number],
	orientation: Orientation,
): FilmProject => {
	const size = SIZES[orientation];
	const layout = mechanismLayout(orientation);
	const titleText = mechanism.title.trim() || mechanism.slug;
	const title = wrapText(titleText, layout.title.wrap);
	const definition = wrapText(
		mechanism.definition.trim() || "No definition yet.",
		layout.definition.wrap,
	);
	let isText = bulletText(mechanism.is, layout.is.wrap) || "Not specified.";
	let isNotText =
		bulletText(mechanism.isNot, layout.isNot.wrap) || "Not specified.";
	const compact =
		isText.split("\n").length > 5 || isNotText.split("\n").length > 5;
	if (compact) {
		isText = bulletText(mechanism.is, layout.is.wrap + 8) || "Not specified.";
		isNotText =
			bulletText(mechanism.isNot, layout.isNot.wrap + 8) || "Not specified.";
	}
	const isSize = compact ? 22 : layout.is.size;
	const isLineHeight = compact ? 27 : layout.is.lineHeight;
	const isNotSize = compact ? 22 : layout.isNot.size;
	const isNotLineHeight = compact ? 27 : layout.isNot.lineHeight;
	const testText = mechanism.tests[0]
		? wrapText(`Test: ${mechanism.tests[0]}`, layout.test.wrap)
		: "";
	const media: Record<string, Record<string, unknown>> = {
		bg: { type: "solid", color: PAPER },
		glow: { type: "gradient", from: "#E76F5122", to: "#10121600", angle: 90 },
		rule: { type: "solid", color: ACCENT, radius: 2 },
		kicker: textMedia(`${book.toUpperCase()}  ·  MECHANISM`, {
			size: layout.kicker.size,
			color: MUTED,
			weight: "bold",
			tracking: 0.16,
		}),
		title: textMedia(title, {
			size: layout.title.size,
			color: INK,
			weight: "bold",
			lineHeight: layout.title.lineHeight,
			...singleLineTracking(title, -0.035),
		}),
		def: textMedia(definition, {
			size: layout.definition.size,
			color: "#D8D2C7",
			lineHeight: layout.definition.lineHeight,
		}),
		is: textMedia(isText, {
			size: isSize,
			color: "#E8E2D7",
			lineHeight: isLineHeight,
		}),
		isnot: textMedia(isNotText, {
			size: isNotSize,
			color: "#C9C2B6",
			lineHeight: isNotLineHeight,
		}),
		label_is: textMedia("IS", {
			size: layout.isLabel.size,
			color: ACCENT,
			weight: "bold",
			tracking: 0.18,
		}),
		label_isnot: textMedia("IS NOT", {
			size: layout.isNotLabel.size,
			color: MUTED,
			weight: "bold",
			tracking: 0.18,
		}),
		footer: textMedia(`${mechanism.slug}  ·  mechanism`, {
			size: layout.footer.size,
			color: DIM,
		}),
	};
	if (testText) {
		media.test = textMedia(testText, {
			size: layout.test.size,
			color: MUTED,
			lineHeight: layout.test.lineHeight,
		});
	}
	const markers: FilmMarkerMap = {
		title: 0,
		definition: 60,
		is: 180,
		isNot: 270,
		...(testText ? { test: 400 } : {}),
	};
	const full: [number, number, number, number] = [
		0,
		0,
		size.width,
		size.height,
	];
	const clips: Array<Record<string, unknown>> = [
		{
			id: "bg",
			src: "bg",
			track: 0,
			at: 0,
			in: 0,
			duration: MECHANISM_FRAMES,
			rect: full,
		},
		{
			id: "glow",
			src: "glow",
			track: 1,
			at: 0,
			in: 0,
			duration: MECHANISM_FRAMES,
			rect: [0, 0, size.width, Math.round(size.height * 0.48)],
			opacity: 0.8,
		},
		{
			id: "rule",
			src: "rule",
			track: 2,
			at: 0,
			in: 0,
			duration: MECHANISM_FRAMES,
			rect: layout.rule,
		},
		{
			id: "kicker",
			src: "kicker",
			track: 3,
			at: 0,
			in: 0,
			duration: MECHANISM_FRAMES,
			rect: layout.kicker.rect,
		},
		{
			id: "title",
			src: "title",
			track: 4,
			at: 0,
			in: 0,
			duration: MECHANISM_FRAMES,
			rect: layout.title.rect,
			transform: {
				ty: [
					{ at: 0, value: 24, ease: "smooth" },
					{ at: 24, value: 0 },
				],
				...fadeIn(20),
			},
		},
		{
			id: "def",
			src: "def",
			track: 5,
			at: 60,
			in: 0,
			duration: MECHANISM_FRAMES - 60,
			rect: layout.definition.rect,
			transform: fadeIn(24),
		},
		{
			id: "label_is",
			src: "label_is",
			track: 6,
			at: 180,
			in: 0,
			duration: MECHANISM_FRAMES - 180,
			rect: layout.isLabel.rect,
			transform: fadeIn(18),
		},
		{
			id: "is",
			src: "is",
			track: 7,
			at: 180,
			in: 0,
			duration: MECHANISM_FRAMES - 180,
			rect: layout.is.rect,
			transform: fadeIn(24),
		},
		{
			id: "label_isnot",
			src: "label_isnot",
			track: 8,
			at: 270,
			in: 0,
			duration: MECHANISM_FRAMES - 270,
			rect: layout.isNotLabel.rect,
			transform: fadeIn(18),
		},
		{
			id: "isnot",
			src: "isnot",
			track: 9,
			at: 270,
			in: 0,
			duration: MECHANISM_FRAMES - 270,
			rect: layout.isNot.rect,
			transform: fadeIn(24),
		},
		{
			id: "footer",
			src: "footer",
			track: 11,
			at: 0,
			in: 0,
			duration: MECHANISM_FRAMES,
			rect: layout.footer.rect,
		},
	];
	if (testText) {
		clips.push({
			id: "test",
			src: "test",
			track: 10,
			at: 400,
			in: 0,
			duration: MECHANISM_FRAMES - 400,
			rect: layout.test.rect,
			transform: fadeIn(20),
		});
	}
	return {
		version: 1,
		rate: String(FPS),
		size: [size.width, size.height],
		markers,
		media,
		clips,
	};
};

export const buildReleaseFilm = (
	book: string,
	release: FilmRelease,
	orientation: Orientation,
): FilmProject => {
	const size = SIZES[orientation];
	const layout = releaseLayout(orientation);
	const releaseTitle = release.title.trim() || release.id;
	const title = wrapText(releaseTitle, layout.title.wrap);
	const summaryText =
		release.summary.trim() || `What changed in v${release.version}.`;
	const summary = wrapText(summaryText, layout.summary.wrap);
	const highlights =
		bulletText(release.highlights, layout.highlights.wrap) ||
		wrapText(summaryText, layout.highlights.wrap);
	const sectionsText =
		release.changedSections.join("  ·  ").trim() || "Release notes";
	const sections = wrapText(sectionsText, layout.sections.wrap);
	const media: Record<string, Record<string, unknown>> = {
		bg: { type: "solid", color: PAPER },
		glow: { type: "gradient", from: "#E76F5130", to: "#10121600", angle: 90 },
		rule: { type: "solid", color: ACCENT, radius: 2 },
		kicker: textMedia(`${book.toUpperCase()}  ·  RELEASE NOTES`, {
			size: layout.kicker.size,
			color: MUTED,
			weight: "bold",
			tracking: 0.16,
		}),
		version: textMedia(`v${release.version}`, {
			size: layout.version.size,
			color: ACCENT,
			weight: "bold",
		}),
		title: textMedia(title, {
			size: layout.title.size,
			color: INK,
			weight: "bold",
			lineHeight: layout.title.lineHeight,
			...singleLineTracking(title, -0.03),
		}),
		summary: textMedia(summary, {
			size: layout.summary.size,
			color: "#D8D2C7",
			lineHeight: layout.summary.lineHeight,
		}),
		highlights: textMedia(highlights, {
			size: layout.highlights.size,
			color: "#E8E2D7",
			lineHeight: layout.highlights.lineHeight,
		}),
		sections: textMedia(sections, {
			size: layout.sections.size,
			color: MUTED,
			lineHeight: layout.sections.lineHeight,
			...singleLineTracking(sections, 0.08),
		}),
		date: textMedia(release.date, {
			size: layout.date.size,
			color: DIM,
		}),
	};
	const markers: FilmMarkerMap = {
		title: 0,
		summary: 60,
		highlights: 150,
		sections: 300,
	};
	const full: [number, number, number, number] = [
		0,
		0,
		size.width,
		size.height,
	];
	return {
		version: 1,
		rate: String(FPS),
		size: [size.width, size.height],
		markers,
		media,
		clips: [
			{
				id: "bg",
				src: "bg",
				track: 0,
				at: 0,
				in: 0,
				duration: RELEASE_FRAMES,
				rect: full,
			},
			{
				id: "glow",
				src: "glow",
				track: 1,
				at: 0,
				in: 0,
				duration: RELEASE_FRAMES,
				rect: [0, 0, size.width, Math.round(size.height * 0.52)],
				opacity: 0.85,
			},
			{
				id: "rule",
				src: "rule",
				track: 2,
				at: 0,
				in: 0,
				duration: RELEASE_FRAMES,
				rect: layout.rule,
			},
			{
				id: "kicker",
				src: "kicker",
				track: 3,
				at: 0,
				in: 0,
				duration: RELEASE_FRAMES,
				rect: layout.kicker.rect,
			},
			{
				id: "version",
				src: "version",
				track: 4,
				at: 0,
				in: 0,
				duration: RELEASE_FRAMES,
				rect: layout.version.rect,
				transform: fadeIn(18),
			},
			{
				id: "title",
				src: "title",
				track: 5,
				at: 0,
				in: 0,
				duration: RELEASE_FRAMES,
				rect: layout.title.rect,
				transform: {
					ty: [
						{ at: 0, value: 22, ease: "smooth" },
						{ at: 24, value: 0 },
					],
					...fadeIn(20),
				},
			},
			{
				id: "summary",
				src: "summary",
				track: 6,
				at: 60,
				in: 0,
				duration: RELEASE_FRAMES - 60,
				rect: layout.summary.rect,
				transform: fadeIn(24),
			},
			{
				id: "highlights",
				src: "highlights",
				track: 7,
				at: 150,
				in: 0,
				duration: RELEASE_FRAMES - 150,
				rect: layout.highlights.rect,
				transform: fadeIn(24),
			},
			{
				id: "sections",
				src: "sections",
				track: 8,
				at: 300,
				in: 0,
				duration: RELEASE_FRAMES - 300,
				rect: layout.sections.rect,
				transform: fadeIn(20),
			},
			{
				id: "date",
				src: "date",
				track: 9,
				at: 0,
				in: 0,
				duration: RELEASE_FRAMES,
				rect: layout.date.rect,
			},
		],
	};
};

const srtTime = (frames: number): string => {
	const ms = Math.round((frames / FPS) * 1000);
	const hours = Math.floor(ms / 3_600_000);
	const minutes = Math.floor((ms % 3_600_000) / 60_000);
	const seconds = Math.floor((ms % 60_000) / 1000);
	const millis = ms % 1000;
	const pad = (value: number, width = 2) => String(value).padStart(width, "0");
	return `${pad(hours)}:${pad(minutes)}:${pad(seconds)},${pad(millis, 3)}`;
};

const buildSrt = (
	cues: Array<{ from: number; to: number; text: string }>,
): string =>
	`${cues
		.map(
			(cue, index) =>
				`${index + 1}\n${srtTime(cue.from)} --> ${srtTime(cue.to)}\n${cue.text}\n`,
		)
		.join("\n")}`;

const mechanismCaptions = (mechanism: BookExportData["mechanisms"][number]) =>
	buildSrt([
		{
			from: 0,
			to: 180,
			text: `${mechanism.title}. ${mechanism.definition}`,
		},
		{
			from: 180,
			to: 270,
			text: `Is: ${mechanism.is.slice(0, 3).join(" ")}`,
		},
		{
			from: 270,
			to: 400,
			text: `Is not: ${mechanism.isNot.slice(0, 3).join(" ")}`,
		},
		{
			from: 400,
			to: MECHANISM_FRAMES,
			text: mechanism.tests[0]
				? `Test: ${mechanism.tests[0]}`
				: `${mechanism.title} mechanism.`,
		},
	]);

const releaseCaptions = (release: FilmRelease) =>
	buildSrt([
		{
			from: 0,
			to: 150,
			text: `v${release.version} — ${release.title.trim() || release.id}. ${
				release.summary.trim() || `What changed in v${release.version}.`
			}`,
		},
		{
			from: 150,
			to: 300,
			text: release.highlights.length
				? `Highlights: ${release.highlights.join(" ")}`
				: release.summary,
		},
		{
			from: 300,
			to: RELEASE_FRAMES,
			text: release.changedSections.length
				? `Changed: ${release.changedSections.join(", ")}`
				: release.title,
		},
	]);

export const loadFilmReleases = (book: string): FilmRelease[] => {
	const dir = join(
		repoRoot(),
		"apps",
		book,
		"src",
		"content",
		"book",
		"releases",
	);
	if (!existsSync(dir)) return [];
	return listContentFiles(dir)
		.map((file) => {
			const { data } = parseFrontmatter(readFileSync(file, "utf8"));
			const id = (file.split("/").pop() ?? file).replace(/\.mdx?$/i, "");
			return {
				id,
				title: toStringValue(data.title) || id,
				version: toStringValue(data.version),
				date: toStringValue(data.date),
				summary: toStringValue(data.summary),
				highlights: arrayValue(data.highlights),
				changedSections: arrayValue(data.changedSections),
			};
		})
		.filter((release) => release.version.length > 0)
		.sort(
			(a, b) =>
				a.date.localeCompare(b.date) ||
				a.version.localeCompare(b.version) ||
				a.id.localeCompare(b.id),
		);
};

const projectJson = (project: FilmProject): string =>
	`${JSON.stringify(project, null, 2)}\n`;

/** Builds deterministic Bloodshot film projects, captions, manifest, and README for a book. */
export const buildFilmExport = (
	data: BookExportData,
	releases: readonly FilmRelease[],
): FilmExport => {
	const files: Record<string, string> = {};
	const mechanisms: FilmManifestEntry[] = [];
	for (const mechanism of data.mechanisms) {
		const base = `mechanisms/${mechanism.slug}`;
		const landscape = buildMechanismFilm(
			data.meta.slug,
			mechanism,
			"landscape",
		);
		const vertical = buildMechanismFilm(data.meta.slug, mechanism, "vertical");
		files[`${base}.json`] = projectJson(landscape);
		files[`${base}.vertical.json`] = projectJson(vertical);
		files[`${base}.srt`] = mechanismCaptions(mechanism);
		mechanisms.push({
			kind: "mechanism",
			slug: mechanism.slug,
			title: mechanism.title,
			landscape: `${base}.json`,
			vertical: `${base}.vertical.json`,
			captions: `${base}.srt`,
			frames: MECHANISM_FRAMES,
			markers: landscape.markers,
		});
	}
	const releaseEntries: FilmManifestEntry[] = [];
	for (const release of releases) {
		const base = `releases/${release.id}`;
		const landscape = buildReleaseFilm(data.meta.slug, release, "landscape");
		const vertical = buildReleaseFilm(data.meta.slug, release, "vertical");
		files[`${base}.json`] = projectJson(landscape);
		files[`${base}.vertical.json`] = projectJson(vertical);
		files[`${base}.srt`] = releaseCaptions(release);
		releaseEntries.push({
			kind: "release",
			slug: release.id,
			title: release.title,
			landscape: `${base}.json`,
			vertical: `${base}.vertical.json`,
			captions: `${base}.srt`,
			frames: RELEASE_FRAMES,
			markers: landscape.markers,
		});
	}
	const version = createHash("sha256")
		.update(JSON.stringify({ book: data.meta, releases, files }))
		.digest("hex")
		.slice(0, 12);
	const manifest: FilmManifest = {
		$comment:
			"Bloodshot project bundle written by bookkit export --film. version changes whenever the source records change.",
		schemaVersion: 1,
		book: data.meta.slug,
		title: data.meta.title,
		version,
		renderer: "bloodshot",
		fps: FPS,
		mechanisms,
		releases: releaseEntries,
	};
	const readme = `# Film projects for ${data.meta.title}

Generated by \`bun run bookkit export ${data.meta.slug} --film\` (bundle version ${version}).
${mechanisms.length} mechanism(s), ${releaseEntries.length} release note(s). Each record has a 1920×1080
landscape project, a 1080×1920 vertical project, and an SRT caption file.

These are Bloodshot JSON projects. Bloodshot's \`project\` commands require a
Bloodshot source checkout (the standalone CLI delegates them to \`scripts/bloodshot\`).

\`\`\`sh
# Preflight and text-overflow check
./scripts/bloodshot project validate mechanisms/<slug>.json --preflight
./scripts/bloodshot project measure mechanisms/<slug>.json

# Stills and render
./scripts/bloodshot project still mechanisms/<slug>.json --at f500 -o still.png
./scripts/bloodshot project render mechanisms/<slug>.json -o <slug>.mp4
./scripts/bloodshot project render mechanisms/<slug>.vertical.json -o <slug>-vertical.mp4

# Captions and QA
./scripts/bloodshot project captions mechanisms/<slug>.json --input mechanisms/<slug>.srt --prefix cc --track 12 --emit-ops
./scripts/bloodshot qa --frames <frames-dir> --fps ${FPS}
\`\`\`

Vertical caption rect: \`[72, 1630, 936, 140]\` (landscape default is fine for 16:9).
`;
	files["manifest.json"] = `${JSON.stringify(manifest, null, 2)}\n`;
	files["README.md"] = readme;
	return { manifest, files };
};

/** Writes Bloodshot film projects for `<book>` to `exports/film` or `outDir`. */
export async function exportBookFilms(
	book: string,
	outDir?: string,
): Promise<
	{ dir: string; manifest: FilmManifest; files: string[] } | { error: string }
> {
	const contentDir = join(repoRoot(), "apps", book, "src", "content", "book");
	if (!existsSync(contentDir)) {
		return { error: `No book "${book}" under apps/.` };
	}
	const data = await loadBookExportData(book);
	const { manifest, files } = buildFilmExport(data, loadFilmReleases(book));
	const dir = outDir ?? join(repoRoot(), "apps", book, "exports", "film");
	for (const [relativePath, content] of Object.entries(files)) {
		const path = join(dir, relativePath);
		mkdirSync(join(path, ".."), { recursive: true });
		writeFileSync(path, content, "utf8");
	}
	return { dir, manifest, files: Object.keys(files).sort() };
}
