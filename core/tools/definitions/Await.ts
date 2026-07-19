import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const AwaitTool: Tool = {
  type: "function",
  displayTitle: "Await",
  wouldLikeTo: "await background task",
  isCurrently: "awaiting background task",
  hasAlready: "awaited background task",
  readonly: true,
  isInstant: true,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.Await,
    description: "Poll a background shell.",
    parameters: {
      type: "object",
      properties: {
        task_id: {
          type: "string",
          description: "Optional shell id to poll.",
        },
        pattern: {
          type: "string",
          description: "Block until the regex matches stdout/stderr stream.",
        },
        block_until_ms: {
          type: "number",
          description:
            "Max sleep time to block before returning (in milliseconds).",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithoutPermission",
};
