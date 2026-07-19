import { CallToolResultSchema } from "@modelcontextprotocol/sdk/types.js";
import { ContextItem, McpUiState, Tool, ToolCall, ToolExtras } from "..";
import { MCPManagerSingleton } from "../context/mcp/MCPManagerSingleton";
import { ContinueError, ContinueErrorReason } from "../util/errors";
import { canParseUrl } from "../util/url";
import { BuiltInToolNames, normalizeBuiltInToolName } from "./builtIn";

import { codebaseToolImpl } from "./implementations/codebaseTool";
import { createRuleBlockImpl } from "./implementations/createRuleBlock";
import { lsToolImpl } from "./implementations/lsTool";
import { readCurrentlyOpenFileImpl } from "./implementations/readCurrentlyOpenFile";
import { readSkillImpl } from "./implementations/readSkill";
import { requestRuleImpl } from "./implementations/requestRule";
import { viewDiffImpl } from "./implementations/viewDiff";
import { viewRepoMapImpl } from "./implementations/viewRepoMap";
import { viewSubdirectoryImpl } from "./implementations/viewSubdirectory";

import { shellImpl } from "./implementations/Shell";
import { grepImpl } from "./implementations/Grep";
import { deleteImpl } from "./implementations/Delete";
import { webSearchImpl } from "./implementations/WebSearch";
import { webFetchImpl } from "./implementations/WebFetch";
import { generateImageImpl } from "./implementations/GenerateImage";
import { readLintsImpl } from "./implementations/ReadLints";
import { editNotebookImpl } from "./implementations/EditNotebook";
import { todoWriteImpl } from "./implementations/TodoWrite";
import { writeImpl } from "./implementations/Write";
import { readImpl } from "./implementations/Read";
import { globImpl } from "./implementations/Glob";
import { askQuestionImpl } from "./implementations/AskQuestion";
import { taskImpl } from "./implementations/Task";
import { awaitImpl } from "./implementations/Await";
import { getMcpToolsImpl } from "./implementations/GetMcpTools";
import { fetchMcpResourceImpl } from "./implementations/FetchMcpResource";
import { switchModeImpl } from "./implementations/SwitchMode";
import { callMcpToolImpl } from "./implementations/CallMcpTool";

import { coerceArgsToSchema, safeParseToolCallArgs } from "./parseArgs";

async function callHttpTool(
  url: string,
  args: any,
  extras: ToolExtras,
): Promise<ContextItem[]> {
  const response = await extras.fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      arguments: args,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(`Failed to call tool at ${url}:\n${JSON.stringify(data)}`);
  }

  return data.output;
}

export function encodeMCPToolUri(mcpId: string, toolName: string): string {
  return `mcp://${encodeURIComponent(mcpId)}/${encodeURIComponent(toolName)}`;
}

export function decodeMCPToolUri(uri: string): [string, string] | null {
  const url = new URL(uri);
  if (url.protocol !== "mcp:") {
    return null;
  }
  return [
    decodeURIComponent(url.hostname),
    decodeURIComponent(url.pathname).slice(1), // to remove leading '/'
  ];
}

async function callToolFromUri(
  uri: string,
  args: any,
  extras: ToolExtras,
): Promise<{
  contextItems: ContextItem[];
  mcpUiState?: McpUiState;
}> {
  const parseable = canParseUrl(uri);
  if (!parseable) {
    throw new Error(`Invalid URI: ${uri}`);
  }
  const parsedUri = new URL(uri);

  switch (parsedUri?.protocol) {
    case "http:":
    case "https:":
      return {
        contextItems: await callHttpTool(uri, args, extras),
      };
    case "mcp:":
      const decoded = decodeMCPToolUri(uri);
      if (!decoded) {
        throw new Error(`Invalid MCP tool URI: ${uri}`);
      }
      const [mcpId, toolName] = decoded;
      const client = MCPManagerSingleton.getInstance().getConnection(mcpId);

      if (!client) {
        throw new Error("MCP connection not found");
      }
      const coercedArgs = coerceArgsToSchema(
        args,
        extras.tool?.function?.parameters,
      );
      const response = await client.client.callTool(
        {
          name: toolName,
          arguments: coercedArgs,
        },
        CallToolResultSchema,
        { timeout: client.options.timeout },
      );

      if (response.isError === true) {
        throw new Error(JSON.stringify(response.content));
      }

      let mcpUiState: McpUiState | undefined = undefined;
      const uiResourceUri =
        extras.tool?.mcpMeta?.ui?.resourceUri ||
        extras.tool?.mcpMeta?.["ui/resourceUri"];
      if (uiResourceUri) {
        try {
          const resource = await client.getResource(uiResourceUri);
          // only single content supported for UI for now
          if (resource.contents?.length) {
            for (const c of resource.contents) {
              if ("text" in c && typeof c.text === "string") {
                mcpUiState = {
                  content: c,
                };
              }
            }
          }

          if (!mcpUiState) {
            console.error(
              "Invalid MCP UI resource content",
              JSON.stringify(resource),
            );
          }
        } catch (e) {
          console.error("Error fetching MCP UI resource", e);
        }
      }

      const contextItems: ContextItem[] = [];
      (response.content as any).forEach((item: any) => {
        if (item.type === "text") {
          contextItems.push({
            name: extras.tool.displayTitle,
            description: "Tool output",
            content: item.text,
            icon: extras.tool.faviconUrl,
          });
        } else if (item.type === "resource") {
          // TODO resource change subscribers https://modelcontextprotocol.io/docs/concepts/resources
          if (item.resource?.blob) {
            contextItems.push({
              name: extras.tool.displayTitle,
              description: "MCP Item Error",
              content:
                "Error: tool call received unsupported blob resource item",
              icon: extras.tool.faviconUrl,
            });
          }
          // TODO account for mimetype? // const mimeType = item.resource.mimeType
          // const uri = item.resource.uri;
          contextItems.push({
            name: extras.tool.displayTitle,
            description: "Tool output",
            content: item.resource.text,
            icon: extras.tool.faviconUrl,
          });
        } else {
          contextItems.push({
            name: extras.tool.displayTitle,
            description: "MCP Item Error",
            content: `Error: tool call received unsupported item of type "${item.type}"`,
            icon: extras.tool.faviconUrl,
          });
        }
      });
      return { contextItems, mcpUiState };
    default:
      throw new Error(`Unsupported protocol: ${parsedUri?.protocol}`);
  }
}

export async function callBuiltInTool(
  functionName: string,
  args: any,
  extras: ToolExtras,
): Promise<ContextItem[]> {
  const normalizedName = normalizeBuiltInToolName(functionName);
  switch (normalizedName) {
    case BuiltInToolNames.Read:
      return await readImpl(args, extras);
    case BuiltInToolNames.Write:
      return await writeImpl(args, extras);
    case BuiltInToolNames.Shell:
      return await shellImpl(args, extras);
    case BuiltInToolNames.Grep:
      return await grepImpl(args, extras);
    case BuiltInToolNames.Glob:
      return await globImpl(args, extras);
    case BuiltInToolNames.Delete:
      return await deleteImpl(args, extras);
    case BuiltInToolNames.WebSearch:
      return await webSearchImpl(args, extras);
    case BuiltInToolNames.WebFetch:
      return await webFetchImpl(args, extras);
    case BuiltInToolNames.GenerateImage:
      return await generateImageImpl(args, extras);
    case BuiltInToolNames.ReadLints:
      return await readLintsImpl(args, extras);
    case BuiltInToolNames.EditNotebook:
      return await editNotebookImpl(args, extras);
    case BuiltInToolNames.TodoWrite:
      return await todoWriteImpl(args, extras);
    case BuiltInToolNames.AskQuestion:
      return await askQuestionImpl(args, extras);
    case BuiltInToolNames.Task:
      return await taskImpl(args, extras);
    case BuiltInToolNames.Await:
      return await awaitImpl(args, extras);
    case BuiltInToolNames.GetMcpTools:
      return await getMcpToolsImpl(args, extras);
    case BuiltInToolNames.FetchMcpResource:
      return await fetchMcpResourceImpl(args, extras);
    case BuiltInToolNames.SwitchMode:
      return await switchModeImpl(args, extras);
    case BuiltInToolNames.CallMcpTool:
      return await callMcpToolImpl(args, extras);

    case BuiltInToolNames.ViewDiff:
      return await viewDiffImpl(args, extras);
    case BuiltInToolNames.LSTool:
      return await lsToolImpl(args, extras);
    case BuiltInToolNames.ReadCurrentlyOpenFile:
      return await readCurrentlyOpenFileImpl(args, extras);
    case BuiltInToolNames.CreateRuleBlock:
      return await createRuleBlockImpl(args, extras);
    case BuiltInToolNames.RequestRule:
      return await requestRuleImpl(args, extras);
    case BuiltInToolNames.CodebaseTool:
      return await codebaseToolImpl(args, extras);
    case BuiltInToolNames.ReadSkill:
      return await readSkillImpl(args, extras);
    case BuiltInToolNames.ViewRepoMap:
      return await viewRepoMapImpl(args, extras);
    case BuiltInToolNames.ViewSubdirectory:
      return await viewSubdirectoryImpl(args, extras);
    default:
      throw new Error(`Tool "${functionName}" not found`);
  }
}

// Handles calls for core/non-client tools
// Returns an error context item if the tool call fails
// Note: Edit tool is handled on client
export async function callTool(
  tool: Tool,
  toolCall: ToolCall,
  extras: ToolExtras,
): Promise<{
  contextItems: ContextItem[];
  errorMessage: string | undefined;
  errorReason?: ContinueErrorReason;
  mcpUiState?: McpUiState;
}> {
  try {
    const args = safeParseToolCallArgs(toolCall);
    const { contextItems, mcpUiState } = tool.uri
      ? await callToolFromUri(tool.uri, args, extras)
      : {
          contextItems: await callBuiltInTool(tool.function.name, args, extras),
        };
    if (tool.faviconUrl) {
      contextItems.forEach((item) => {
        item.icon = tool.faviconUrl;
      });
    }

    return {
      contextItems,
      errorMessage: undefined,
      mcpUiState,
    };
  } catch (e) {
    let errorMessage = `${e}`;
    let errorReason: ContinueErrorReason | undefined;

    if (e instanceof ContinueError) {
      errorMessage = e.message;
      errorReason = e.reason;
    } else if (e instanceof Error) {
      errorMessage = e.message;
    }

    return {
      contextItems: [],
      errorMessage,
      errorReason,
    };
  }
}
