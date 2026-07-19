import { ConfigDependentToolParams, Tool } from "..";
import { isRecommendedAgentModel } from "../llm/toolSupport";
import * as toolDefinitions from "./definitions";

// I'm writing these as functions because we've messed up 3 TIMES by pushing to const, causing duplicate tool definitions on subsequent config loads.
export const getBaseToolDefinitions = () => [
  toolDefinitions.ReadTool,
  toolDefinitions.WriteTool,
  toolDefinitions.ShellTool,
  toolDefinitions.GlobTool,
  toolDefinitions.viewDiffTool,
  toolDefinitions.readCurrentlyOpenFileTool,
  toolDefinitions.lsTool,
  toolDefinitions.createRuleBlock,
  toolDefinitions.WebFetchTool,
  toolDefinitions.DeleteTool,
  toolDefinitions.GenerateImageTool,
  toolDefinitions.ReadLintsTool,
  toolDefinitions.EditNotebookTool,
  toolDefinitions.TodoWriteTool,
  toolDefinitions.AskQuestionTool,
  toolDefinitions.TaskTool,
  toolDefinitions.AwaitTool,
  toolDefinitions.GetMcpToolsTool,
  toolDefinitions.FetchMcpResourceTool,
  toolDefinitions.SwitchModeTool,
  toolDefinitions.CallMcpToolTool,
];

export const getConfigDependentToolDefinitions = async (
  params: ConfigDependentToolParams,
): Promise<Tool[]> => {
  const { modelName, enableExperimentalTools, isRemote } = params;
  const tools: Tool[] = [];

  tools.push(await toolDefinitions.requestRuleTool(params));
  tools.push(await toolDefinitions.readSkillTool(params));

  tools.push(toolDefinitions.WebSearchTool);

  if (enableExperimentalTools) {
    tools.push(
      toolDefinitions.viewRepoMapTool,
      toolDefinitions.viewSubdirectoryTool,
      toolDefinitions.codebaseTool,
    );
  }

  if (modelName && isRecommendedAgentModel(modelName)) {
    tools.push(toolDefinitions.multiEditTool);
  } else {
    tools.push(toolDefinitions.editFileTool);
    tools.push(toolDefinitions.StrReplaceTool);
  }

  // missing support for remote os calls: https://github.com/microsoft/vscode/issues/252269
  if (!isRemote) {
    tools.push(toolDefinitions.GrepTool);
  }

  return tools;
};

export function serializeTool(tool: Tool) {
  const { preprocessArgs, evaluateToolCallPolicy, ...rest } = tool;
  return rest;
}
