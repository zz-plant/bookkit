import type { BookSeoConfig } from "../seo/config";
import type { BookLayoutConfig } from "./layout";
import type { ReadHubQuickStartCard } from "./read-hub";
import type { BookRuntimeConfig } from "./runtime";

/** A mechanism the book commits to covering, as `book.config.ts` lists it. */
export type BookConfigMechanism = {
	/** The mechanism file's slug in `src/content/book/mechanisms/`. */
	slug: string;
	/** What the book uses it to explain, in one sentence. */
	focus: string;
	/** How many toolkit actions this mechanism should end up with. */
	actionPrimitiveCountTarget?: number;
};

/** Another book linked from this book's home page. */
export type RelatedBook = {
	title: string;
	href: string;
	description?: string;
};

/**
 * The home page's copy. Leave out any field, or `home` altogether, for the
 * default in `defaultBookHomeCopy`.
 */
export type BookHomeConfig = {
	/** A short label above the title, such as "Field guide". Empty for none. */
	kicker?: string;
	/**
	 * One quiet sentence of proof under the home page's lede, shown with the
	 * release version, date, and counts in the apparatus voice.
	 */
	proof?: string;
	/** The "Where to start" card that opens the mechanisms index. */
	mechanismsCard?: {
		title?: string;
		description?: string;
	};
};

/**
 * The reading hub's copy (/read). Leave out any field, or `readHub`
 * altogether, for the default in `defaultReadHubConfig`.
 */
export type BookReadHubConfig = {
	/** The line under the "Reading hub" title. */
	lede?: string;
	/** The "Where to start" cards, in order. An empty list shows none. */
	quickStartCards?: readonly ReadHubQuickStartCard[];
};

/** How soon a reader facing a mechanism should act on it. */
export type MechanismUrgency = "urgent" | "high-leverage" | "stabilize";

/**
 * The mechanisms index's copy (/read/mechanisms). Leave out any field, or
 * `mechanismsIndex` altogether, for the default in
 * `defaultMechanismsIndexCopy`.
 */
export type BookMechanismsIndexConfig = {
	/** The line under the "Mechanisms" title. */
	lede?: string;
	/**
	 * Urgency by mechanism slug. The index lists urgent mechanisms first, then
	 * high-leverage, then stabilize, then the rest, each group by title; it
	 * tags each entry with its level and offers a filter for each level that
	 * not every mechanism shares.
	 */
	urgency?: Readonly<Record<string, MechanismUrgency>>;
};

/**
 * Everything a book decides in `src/book.config.ts`. Each part is the type the
 * engine reads it as (layout, runtime, preview access, SEO), so a config that
 * satisfies this type type-checks wherever the app passes it to the engine.
 *
 *   export const bookConfig = { ... } as const satisfies BookConfig;
 */
export type BookConfig = BookLayoutConfig &
	// The runtime reads only each mechanism's slug; the full entry is below.
	// Intersecting both array types would type every element as `{ slug }`.
	Omit<BookRuntimeConfig, "mechanisms"> & {
		slug: string;
		status: string;
		site: BookSeoConfig & { url: string };
		/** Who the reader is at the start, who they are at the end, and the change between. */
		objectives: {
			readerStart: string;
			readerEnd: string;
			transformation: string;
		};
		/** The frame the overview chapter follows (`validate` checks it). */
		frame: {
			/** One of the frames: intervention, explainer, field-guide, runbook. */
			slug: string;
			/** The steps the overview must carry, by id: every one the frame requires, and any of its optional ones. */
			steps: readonly string[];
			intent: string;
		};
		/** The book's core claim about what causes the problem it covers. */
		causalStance: string;
		constraints: {
			mechanismCountTarget: readonly [number, number];
			actionPrimitiveMaxMinutes: number;
			examplesMustBeSwappable: boolean;
			orderingModel: string;
		};
		mechanisms: readonly BookConfigMechanism[];
		glossaryFocus: readonly string[];
		/** Copy on the home page; see `BookHomeConfig`. */
		home?: BookHomeConfig;
		/** Copy on the reading hub; see `BookReadHubConfig`. */
		readHub?: BookReadHubConfig;
		/** Copy and urgency on the mechanisms index; see `BookMechanismsIndexConfig`. */
		mechanismsIndex?: BookMechanismsIndexConfig;
		/** Books listed under "Other books" on the home page. Leave empty for none. */
		relatedBooks?: readonly RelatedBook[];
		/**
		 * For a runbook book whose content is an example: the day (YYYY-MM-DD)
		 * `check:runbooks` judges review cadence on, instead of today, so its
		 * fixture dates never fall overdue. The check prints the date it used.
		 * Leave it out for real runbooks.
		 */
		reviewsAsOf?: string;
	};
