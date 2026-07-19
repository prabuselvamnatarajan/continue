import { ToolImpl } from ".";
import { MCPManagerSingleton } from "../../context/mcp/MCPManagerSingleton";
import { getStringArg } from "../parseArgs";

export const getMcpToolsImpl: ToolImpl = async (args, extras) => {
  const serverId = getStringArg(args, "server");
  const toolName = getStringArg(args, "toolName");
  const pattern = getStringArg(args, "pattern");

  const manager = MCPManagerSingleton.getInstance();
  const statuses = manager.getStatuses();

  let content = "";

  if (serverId) {
    const status = statuses.find((s) => s.id === serverId);
    if (status) {
      try {
        const toolsResponse = await status.client.listTools();
        const tools = toolsResponse.tools || [];
        if (toolName) {
          const tool = tools.find((t) => t.name === toolName);
          content = tool
            ? JSON.stringify(tool, null, 2)
            : `Tool "${toolName}" not found on server "${serverId}".`;
        } else {
          content = JSON.stringify(tools, null, 2);
        }
      } catch (e: any) {
        content = `Error listing tools for server "${serverId}": ${e.message}`;
      }
    } else {
      content = `Server "${serverId}" not found or not connected.`;
    }
  } else {
    // List all tools across all connected servers
    const allTools: any[] = [];
    for (const status of statuses) {
      try {
        const toolsResponse = await status.client.listTools();
        const tools = toolsResponse.tools || [];
        const filtered = pattern
          ? tools.filter((t) => new RegExp(pattern, "i").test(t.name))
          : tools;
        allTools.push({
          server: status.id,
          status: status.status,
          tools: filtered,
        });
      } catch (e: any) {
        allTools.push({
          server: status.id,
          status: status.status,
          error: e.message,
        });
      }
    }
    content = JSON.stringify(allTools, null, 2);
  }

  return [
    {
      name: "MCP Tools Catalog",
      description: "List of available MCP tools and parameters",
      content,
    },
  ];
};
