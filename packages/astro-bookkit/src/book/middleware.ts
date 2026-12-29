import type { MiddlewareHandler } from "astro";

export type BookMiddlewareOptions = Record<string, never>;

export const createBookMiddleware =
	(_options: BookMiddlewareOptions = {}): MiddlewareHandler =>
	(_context, next) =>
		next();
