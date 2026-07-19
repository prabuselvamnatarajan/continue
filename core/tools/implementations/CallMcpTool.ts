import { ToolImpl } from ".";
import { MCPManagerSingleton } from "../../context/mcp/MCPManagerSingleton";
import { getStringArg } from "../parseArgs";
import { CallToolResultSchema } from "@modelcontextprotocol/sdk/types.js";

export const callMcpToolImpl: ToolImpl = async (args, extras) => {
  const server = getStringArg(args, "server");
  const toolName = getStringArg(args, "toolName");
  const toolArgs = args.arguments || {};

  const connection = MCPManagerSingleton.getInstance().getConnection(server);
  if (!connection) {
    throw new Error(`MCP Server connection not found: ${server}`);
  }

  const response = await connection.client.callTool(
    {
      name: toolName,
      arguments: toolArgs,
    },
    CallToolResultSchema,
    { timeout: connection.options.timeout },
  );

  if (response.isError) {
    throw new Error(`MCP execution error: ${JSON.stringify(response.content)}`);
  }

  // Format content as text
  const textContent = (response.content as any[])
    .map((item) => {
      if (item.type === "text") {
        return item.text;
      }
      return JSON.stringify(item);
    })
    .join("\n");

  return [
    {
      name: "MCP Tool Response",
      description: `Output from tool "${toolName}" on server "${server}"`,
      content: textContent,
    },
  ];
};
