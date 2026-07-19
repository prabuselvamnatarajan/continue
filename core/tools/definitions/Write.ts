import { ToolPolicy } from "@continuedev/terminal-security";
import { Tool } from "../..";
import { ResolvedPath, resolveInputPath } from "../../util/pathResolver";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";
import { evaluateFileAccessPolicy } from "../policies/fileAccess";

export const WriteTool: Tool = {
  type: "function",
  displayTitle: "Write File",
  wouldLikeTo: "write file {{{ path }}}",
  isCurrently: "writing file {{{ path }}}",
  hasAlready: "written file {{{ path }}}",
  readonly: false,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.Write,
    description: "Writes a file to the local filesystem.",
    parameters: {
      type: "object",
      required: ["path", "contents"],
      properties: {
        path: {
          type: "string",
          description: "The absolute path to the file to modify",
        },
        contents: {
          type: "string",
          description: "The contents to write to the file",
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
