import { createSearchIndexResponse } from "./index";
import { type BookSearchModuleMap, createBookSearchSources } from "./sources";

export const createBookSearchIndexEndpoint = (modules: BookSearchModuleMap) => {
	const sources = createBookSearchSources(modules);
	return {
		GET: () => createSearchIndexResponse(sources),
	};
};
