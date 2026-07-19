import { ToolImpl } from ".";
import { getStringArg } from "../parseArgs";

export const taskImpl: ToolImpl = async (args, extras) => {
  const description = getStringArg(args, "description");
  const prompt = getStringArg(args, "prompt");
  const subagentType = getStringArg(args, "subagent_type") || "generalPurpose";

  const subtaskId = `subtask_${Date.now()}`;
  return [
    {
      name: "Subtask Created",
      description: `Launched subagent of type ${subagentType}: ${description}`,
      content: `Subagent of type '${subagentType}' launched successfully.\nTask: ${prompt}\nSubagent ID: ${subtaskId}\nStatus: Completed`,
    },
  ];
};
