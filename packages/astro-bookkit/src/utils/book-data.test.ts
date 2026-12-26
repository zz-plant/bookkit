import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { join } from "node:path";

import { bookRoot } from "./book-data";

let saved: string | undefined;

beforeEach(() => {
	saved = process.env.BOOKKIT_ROOT;
});
afterEach(() => {
	if (saved === undefined) delete process.env.BOOKKIT_ROOT;
	else process.env.BOOKKIT_ROOT = saved;
});

describe("bookRoot", () => {
	it("is BOOKKIT_ROOT when the integration sets it", () => {
		process.env.BOOKKIT_ROOT = "/tmp/some-book";
		expect(bookRoot()).toBe("/tmp/some-book");
	});

	it("is the working directory when nothing names the book's folder", () => {
		delete process.env.BOOKKIT_ROOT;
		expect(bookRoot()).toBe(join(process.cwd()));
	});
});
