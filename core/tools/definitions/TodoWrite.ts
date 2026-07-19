import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const TodoWriteTool: Tool = {
  type: "function",
  displayTitle: "Todo Write",
  wouldLikeTo: "write to todo list",
  isCurrently: "writing to todo list",
  hasAlready: "wrote to todo list",
  readonly: false,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.TodoWrite,
    description:
      "Use this tool to create and manage a structured task list for your current session.",
    parameters: {
      type: "object",
      required: ["todos", "merge"],
      properties: {
        merge: {
          type: "boolean",
          description:
            "Whether to merge the todos with the existing todos. If true, the todos will be merged into the existing todos based on the id field. If false, the new todos will replace the existing todos.",
        },
        todos: {
          type: "array",
          items: {
            type: "object",
            required: ["id", "content", "status"],
            properties: {
              id: {
                type: "string",
                description: "Unique identifier for the TODO item",
              },
              content: {
                type: "string",
                description: "The description/content of the TODO item",
              },
              status: {
                type: "string",
                enum: ["pending", "in_progress", "completed", "cancelled"],
                description: "The current status of the TODO item",
              },
            },
          },
          description: "Array of TODO items to update or create",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithoutPermission",
};
