import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const ShellTool: Tool = {
  type: "function",
  displayTitle: "Shell",
  wouldLikeTo: "run the command {{{ command }}}",
  isCurrently: "running the command {{{ command }}}",
  hasAlready: "ran the command {{{ command }}}",
  readonly: false,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.Shell,
    description:
      "Executes a given command in a shell session with optional timeout and background execution.",
    parameters: {
      type: "object",
      required: ["command"],
      properties: {
        command: {
          type: "string",
          description: "The command to execute",
        },
        working_directory: {
          type: "string",
          description:
            "The absolute path to the working directory to execute the command in (defaults to current directory)",
        },
        description: {
          type: "string",
          description:
            "Clear, concise description of what this command does in 5-10 words.",
        },
        block_until_ms: {
          type: "number",
          description:
            "How long to block and wait for the command to complete before moving it to background (in milliseconds).",
        },
        notify_on_output: {
          type: "object",
          required: ["pattern", "reason"],
          properties: {
            pattern: {
              type: "string",
              description:
                "Regex pattern matched against stdout/stderr output.",
            },
            reason: {
              type: "string",
              description:
                "5 or less words describing why you are watching for this output.",
            },
            debounce_ms: {
              type: "number",
              description:
                "Milliseconds that must elapse between notifications.",
            },
          },
        },
        request_smart_mode_approval: {
          type: "boolean",
          description:
            "Set to true when retrying the exact same command after rejection.",
        },
        smart_mode_block_reason: {
          type: "string",
          description:
            "Provide the exact block reason returned by Auto-review.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithPermission",
};
