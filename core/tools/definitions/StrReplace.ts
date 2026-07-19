import { ToolPolicy } from "@continuedev/terminal-security";
import { Tool } from "../..";
import { ResolvedPath, resolveInputPath } from "../../util/pathResolver";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";
import { evaluateFileAccessPolicy } from "../policies/fileAccess";

export const StrReplaceTool: Tool = {
  type: "function",
  displayTitle: "String Replace",
  wouldLikeTo: "replace text in {{{ path }}}",
  isCurrently: "replacing text in {{{ path }}}",
  hasAlready: "replaced text in {{{ path }}}",
  readonly: false,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.StrReplace,
    description: "Performs exact string replacements in files.",
    parameters: {
      type: "object",
      required: ["path", "old_string", "new_string"],
      properties: {
        path: {
          type: "string",
          description: "The absolute path to the file to modify",
        },
        old_string: {
          type: "string",
          description: "The text to replace",
        },
        new_string: {
          type: "string",
          description:
            "The text to replace it with (must be different from old_string)",
        },
        replace_all: {
          type: "boolean",
          description: "Replace all occurrences of old_string (default false)",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithPermission",
  preprocessArgs: async (args, { ide }) => {
    const filepath = args.path as string;
    const resolvedPath = await resolveInputPath(ide, filepath);
    return {
      resolvedPath,
    };
  },
  evaluateToolCallPolicy: (
    basePolicy: ToolPolicy,
    _: Record<string, unknown>,
    processedArgs?: Record<string, unknown>,
  ): ToolPolicy => {
    const resolvedPath = processedArgs?.resolvedPath as
      | ResolvedPath
      | null
      | undefined;
    if (!resolvedPath) return basePolicy;
    return evaluateFileAccessPolicy(basePolicy, resolvedPath.isWithinWorkspace);
  },
};
