import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const GetMcpToolsTool: Tool = {
  type: "function",
  displayTitle: "Get MCP Tools",
  wouldLikeTo: "get MCP tools",
  isCurrently: "getting MCP tools",
  hasAlready: "got MCP tools",
  readonly: true,
  isInstant: true,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.GetMcpTools,
    description:
      "Discover and inspect MCP tools. Server and single-tool lookups return the complete description, so fetch the tool directly when you need the full text.",
    parameters: {
      type: "object",
      properties: {
        pattern: {
          type: "string",
          description: "RE2 regex pattern to search server and tool names.",
        },
        server: {
          type: "string",
          description: "MCP server identifier to inspect.",
        },
        toolName: {
          type: "string",
          description:
            "Tool name within the server. Requires server to be set.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithoutPermission",
};
