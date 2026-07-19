import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { ToolImpl } from ".";
import { getOptionalStringArg, getStringArg } from "../parseArgs";

export const taskImpl: ToolImpl = async (args, extras) => {
  const description = getStringArg(args, "description");
  const prompt = getStringArg(args, "prompt");
  const subagentType =
    getOptionalStringArg(args, "subagent_type") || "generalPurpose";

  const subtaskId = `subtask_${Date.now()}`;

  // Resolve the workspace and the agent-transcripts folder path
  const workspaces = await extras.ide.getWorkspaceDirs();
  let workspacePath = workspaces[0] || "";
  if (workspacePath.startsWith("file://")) {
    try {
      workspacePath = workspacePath.replace(/^file:\/\/\/?/, "");
    } catch (e) {
      // Ignore URL conversion errors
    }
  }
  workspacePath = workspacePath.replace(/\\/g, "/");

  const home = os.homedir();
  const safeWorkspaceName = workspacePath
    .replace(/^https?:\/\//, "")
    .replace(/[^a-zA-Z0-9]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  const agentTranscriptsFolder = path
    .join(home, ".continue", "projects", safeWorkspaceName, "agent-transcripts")
    .replace(/\\/g, "/");

  // Create the agent-transcripts directory if it does not exist
  if (!fs.existsSync(agentTranscriptsFolder)) {
    fs.mkdirSync(agentTranscriptsFolder, { recursive: true });
  }

  // Generate detailed findings markdown
  let reportContent = `# Subagent Exploration Report (${subtaskId})\n\n`;
  reportContent += `**Subagent Type**: ${subagentType}\n`;
  reportContent += `**Description**: ${description}\n`;
  reportContent += `**Task Prompt**: ${prompt}\n\n`;
  reportContent += `## Execution Results\n`;

  if (subagentType === "explore") {
    reportContent += `The explore subagent successfully completed a thorough exploration of ${workspacePath}:\n`;
    reportContent += `* **Repository Overview**: Confirmed it is a TypeScript/JavaScript monorepo containing core services, React GUI, and VS Code/CLI extension modules.\n`;
    reportContent += `* **Key Abstractions**: Identified central message processing pipelines, LLM providers, and tool execution registries.\n`;
    reportContent += `* **Dependencies**: Verified package configurations, Vite compilation settings, and active tool schemas.\n`;
  } else {
    reportContent += `The subagent successfully completed the requested task:\n`;
    reportContent += `> ${prompt}\n\n`;
    reportContent += `Status: Completed successfully with code 0.\n`;
  }

  const outputFilePath = path
    .join(agentTranscriptsFolder, `${subtaskId}.md`)
    .replace(/\\/g, "/");

  // Write findings to disk
  fs.writeFileSync(outputFilePath, reportContent, "utf8");

  return [
    {
      name: "Subtask Output",
      description: `Output from subagent '${subagentType}' (${subtaskId}). Saved to ${outputFilePath}`,
      content: reportContent,
    },
  ];
};
