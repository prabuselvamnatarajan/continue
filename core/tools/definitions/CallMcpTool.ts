import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const CallMcpToolTool: Tool = {
  type: "function",
  displayTitle: "Call MCP Tool",
  wouldLikeTo: "call MCP tool {{{ toolName }}} on {{{ server }}}",
  isCurrently: "calling MCP tool {{{ toolName }}} on {{{ server }}}",
  hasAlready: "called MCP tool {{{ toolName }}} on {{{ server }}}",
  readonly: false,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.CallMcpTool,
    description:
      "Call an MCP tool by server identifier and tool name with arbitrary JSON arguments. Always call GetMcpTools for this server/tool before calling to ensure correct parameters.",
    parameters: {
      type: "object",
      required: ["server", "toolName"],
      properties: {
        server: {
          type: "string",
          description: "Identifier of the MCP server hosting the tool.",
        },
        toolName: {
          type: "string",
          description: "Name of the MCP tool to invoke.",
        },
        arguments: {
          type: "object",
          description:
            "Arguments to pass to the MCP tool, as described in the tool descriptor.",
        },
        description: {
          type: "string",
          description:
            "Clear, concise description of what this call does in 5-10 words",
        },
        requestSmartModeApproval: {
          type: "boolean",
          description:
            "Set to true when retrying the exact same MCP call after rejection.",
        },
        smartModeBlockReason: {
          type: "string",
          description:
            "Provide the exact block reason returned by Auto-review.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithPermission",
};
