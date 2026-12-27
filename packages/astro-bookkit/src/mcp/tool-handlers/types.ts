import type { ToolName } from "../tool-definitions";
import type { McpEndpointOptions, ToolResponse } from "../types";

export type ToolRuntimeClass = "instant" | "short" | "moderate" | "long";

export type ToolSafetyLevel = "read_only" | "mutating" | "requires_guard";

export type ToolDefinitionMetadata = {
	name: ToolName;
	description: string;
	safety: ToolSafetyLevel;
	runtimeClass: ToolRuntimeClass;
	idempotent: boolean;
	/** True when a call can overwrite existing work; drives destructiveHint. */
	destructive?: true;
	inputSchema: {
		type: "object";
		properties: Record<string, unknown>;
		required?: readonly string[];
		additionalProperties: boolean;
	};
};

export type ToolHandlerContext = {
	options: McpEndpointOptions;
	args?: Record<string, unknown>;
};

export type ToolHandler = (
	context: ToolHandlerContext,
) => ToolResponse | Promise<ToolResponse>;

export type ToolHandlerMap = Record<ToolName, ToolHandler>;
