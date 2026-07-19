import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const TaskTool: Tool = {
  type: "function",
  displayTitle: "Task",
  wouldLikeTo: "launch a subtask: {{{ description }}}",
  isCurrently: "running a subtask: {{{ description }}}",
  hasAlready: "completed a subtask: {{{ description }}}",
  readonly: false,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.Task,
    description:
      "Launch a new agent to handle complex, multi-step tasks autonomously.",
    parameters: {
      type: "object",
      required: ["description", "prompt"],
      properties: {
        description: {
          type: "string",
          description: "A short, user-friendly title for the subagent.",
        },
        prompt: {
          type: "string",
          description: "The task for the agent to perform",
        },
        subagent_type: {
          type: "string",
          enum: [
            "generalPurpose",
            "explore",
            "shell",
            "Continue-guide",
            "ci-investigator",
            "bugbot",
            "security-review",
            "best-of-n-runner",
          ],
          description: "Subagent type to use for this task.",
        },
        model: {
          type: "string",
          description: "Optional model slug for this agent.",
        },
        resume: {
          type: "string",
          description: "Optional agent ID to resume from.",
        },
        interrupt: {
          type: "boolean",
          description:
            "If true and resume targets a running async agent, interrupt the current run and send this prompt immediately.",
        },
        readonly: {
          type: "boolean",
          description:
            "If true, the subagent will run in readonly mode with restricted write operations and no MCP or internet access.",
        },
        run_in_background: {
          type: "boolean",
          description: "Run the agent in the background.",
        },
        file_attachments: {
          type: "array",
          items: {
            type: "string",
          },
          description:
            "Optional array of file paths to images or videos to pass to subagents.",
        },
        environment: {
          type: "string",
          enum: ["local", "cloud"],
          description:
            "Optional execution environment for the subagent. Default is local.",
        },
        cloud_base_branch: {
          type: "string",
          description:
            "Base branch for the cloud subagent's branch to start from. Default is current branch.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithPermission",
};
