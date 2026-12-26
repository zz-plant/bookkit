import { describe, expect, it } from "bun:test";

import { jsonResponse, tryParseJsonBody } from "./http";

describe("http utils", () => {
	it("returns JSON responses with status and content type", async () => {
		const response = jsonResponse({ ok: true }, 201);

		expect(response.status).toBe(201);
		expect(response.headers.get("content-type")).toBe(
			"application/json; charset=utf-8",
		);
		expect(await response.json()).toEqual({ ok: true });
	});

	it("returns parse status for valid JSON", async () => {
		const request = new Request("http://localhost/test", {
			method: "POST",
			body: JSON.stringify({ ok: true }),
			headers: { "content-type": "application/json" },
		});

		await expect(tryParseJsonBody(request)).resolves.toEqual({
			ok: true,
			value: { ok: true },
		});
	});

	it("returns parse status for invalid JSON", async () => {
		const request = new Request("http://localhost/test", {
			method: "POST",
			body: "not json",
			headers: { "content-type": "application/json" },
		});

		await expect(tryParseJsonBody(request)).resolves.toMatchObject({
			ok: false,
			error: expect.stringContaining("JSON"),
		});
	});
});

describe("tryParseJsonBody with maxBytes", () => {
	const post = (body: BodyInit, headers: Record<string, string> = {}) =>
		new Request("http://localhost/test", { method: "POST", body, headers });

	it("parses a body within the limit", async () => {
		await expect(
			tryParseJsonBody(post('{"ok":true}'), { maxBytes: 11 }),
		).resolves.toEqual({ ok: true, value: { ok: true } });
	});

	it("refuses a declared Content-Length over the limit without reading", async () => {
		const request = post('{"ok":true}', { "content-length": "5000" });
		await expect(
			tryParseJsonBody(request, { maxBytes: 100 }),
		).resolves.toMatchObject({ ok: false, tooLarge: true });
		expect(request.bodyUsed).toBe(false);
	});

	it("stops reading a streamed body once it passes the limit", async () => {
		let pulls = 0;
		const stream = new ReadableStream<Uint8Array>({
			pull(controller) {
				pulls += 1;
				controller.enqueue(new Uint8Array(64).fill(32));
				if (pulls > 1000) controller.close();
			},
		});
		const request = new Request("http://localhost/test", {
			method: "POST",
			body: stream,
			// @ts-expect-error: required by the fetch spec for a stream body; not in lib.dom yet
			duplex: "half",
		});

		await expect(
			tryParseJsonBody(request, { maxBytes: 256 }),
		).resolves.toMatchObject({
			ok: false,
			tooLarge: true,
			error: "the request body is larger than 256 bytes",
		});
		expect(pulls).toBeLessThan(10);
	});
});
