import { ToolImpl } from ".";
import { MCPManagerSingleton } from "../../context/mcp/MCPManagerSingleton";
import { getStringArg } from "../parseArgs";
import { ReadResourceResultSchema } from "@modelcontextprotocol/sdk/types.js";

export const fetchMcpResourceImpl: ToolImpl = async (args, extras) => {
  const server = getStringArg(args, "server");
  const uri = getStringArg(args, "uri");

  const connection = MCPManagerSingleton.getInstance().getConnection(server);
  if (!connection) {
    throw new Error(`MCP Server connection not found: ${server}`);
  }

  const response = await connection.client.readResource(
    { uri },
    { timeout: connection.options.timeout },
  );

  const textContent = (response.contents as any[])
    .map((item) => {
      if ("text" in item) {
        return item.text;
      }
      return JSON.stringify(item);
    })
    .join("\n");

  return [
    {
      name: "MCP Resource Content",
      description: `Resource content fetched from ${uri}`,
      content: textContent,
    },
  ];
};
