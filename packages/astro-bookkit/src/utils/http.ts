const JSON_RESPONSE_HEADERS = {
	"Content-Type": "application/json; charset=utf-8",
};

export type JsonParseResult =
	| { ok: true; value: unknown }
	| { ok: false; error: string; tooLarge?: true };

export const jsonResponse = (
	payload: unknown,
	status = 200,
	headers: Record<string, string> = {},
) => {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { ...JSON_RESPONSE_HEADERS, ...headers },
	});
};

/**
 * The body as text, or null when it is longer than `maxBytes`. A declared
 * Content-Length over the limit is refused before reading; a body sent without
 * one is read only up to the limit.
 */
const readBodyText = async (
	request: Request,
	maxBytes?: number,
): Promise<string | null> => {
	if (maxBytes === undefined) return request.text();
	const declared = Number(request.headers.get("content-length"));
	if (Number.isFinite(declared) && declared > maxBytes) return null;
	if (!request.body) return "";
	const reader = request.body.getReader();
	const chunks: Uint8Array[] = [];
	let size = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		size += value.byteLength;
		if (size > maxBytes) {
			await reader.cancel();
			return null;
		}
		chunks.push(value);
	}
	const bytes = new Uint8Array(size);
	let offset = 0;
	for (const chunk of chunks) {
		bytes.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return new TextDecoder().decode(bytes);
};

export const tryParseJsonBody = async (
	request: Request,
	options: { maxBytes?: number } = {},
): Promise<JsonParseResult> => {
	try {
		const text = await readBodyText(request, options.maxBytes);
		if (text === null)
			return {
				ok: false,
				tooLarge: true,
				error: `the request body is larger than ${options.maxBytes} bytes`,
			};
		return { ok: true, value: JSON.parse(text) };
	} catch (error) {
		return {
			ok: false,
			error: error instanceof Error ? error.message : String(error),
		};
	}
};
