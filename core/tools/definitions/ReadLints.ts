import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const ReadLintsTool: Tool = {
  type: "function",
  displayTitle: "Read Lints",
  wouldLikeTo: "read linter errors in workspace",
  isCurrently: "reading linter errors in workspace",
  hasAlready: "read linter errors in workspace",
  readonly: true,
  isInstant: true,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.ReadLints,
    description:
      "Read linter errors from the current workspace. You can provide paths to files or directories to read linter errors for, or omit the argument to get diagnostics for all files in the workspace.",
    parameters: {
      type: "object",
      properties: {
        paths: {
          type: "array",
          items: {
            type: "string",
          },
          description:
            "Optional. An array of paths to files or directories to read linter errors for.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithoutPermission",
};
