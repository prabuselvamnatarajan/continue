import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const FetchMcpResourceTool: Tool = {
  type: "function",
  displayTitle: "Fetch MCP Resource",
  wouldLikeTo: "fetch MCP resource {{{ uri }}}",
  isCurrently: "fetching MCP resource {{{ uri }}}",
  hasAlready: "fetched MCP resource {{{ uri }}}",
  readonly: true,
  isInstant: true,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.FetchMcpResource,
    description:
      "Reads a specific resource from an MCP server, identified by server name and resource URI.",
    parameters: {
      type: "object",
      required: ["server", "uri"],
      properties: {
        server: {
          type: "string",
          description: "The MCP server identifier",
        },
        uri: {
          type: "string",
          description: "The resource URI to read",
        },
        downloadPath: {
          type: "string",
          description:
            "Optional relative path in the workspace to save the resource to.",
        },
        requestSmartModeApproval: {
          type: "boolean",
          description:
            "Set to true when retrying the exact same resource fetch after rejection.",
        },
        smartModeBlockReason: {
          type: "string",
          description:
            "Provide the exact block reason returned by Auto-review.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithoutPermission",
};
