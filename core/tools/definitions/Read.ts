import { ToolPolicy } from "@continuedev/terminal-security";
import { Tool } from "../..";
import { ResolvedPath, resolveInputPath } from "../../util/pathResolver";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";
import { evaluateFileAccessPolicy } from "../policies/fileAccess";

export const ReadTool: Tool = {
  type: "function",
  displayTitle: "Read",
  wouldLikeTo: "read file {{{ path }}}",
  isCurrently: "reading file {{{ path }}}",
  hasAlready: "read file {{{ path }}}",
  readonly: true,
  isInstant: true,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.Read,
    description:
      "Reads a file from the local filesystem. This tool can also read image files when called with the appropriate path. Formats supported: jpeg/jpg, png, gif, webp.",
    parameters: {
      type: "object",
      required: ["path"],
      properties: {
        path: {
          type: "string",
          description: "The absolute path of the file to read.",
        },
        limit: {
          type: "integer",
          description:
            "The number of lines to read. Only provide if the file is too large to read at once.",
        },
        offset: {
          type: "integer",
          description:
            "The line number to start reading from. Positive values are 1-indexed from the start of the file. Negative values count backwards from the end (e.g. -1 is the last line). Only provide if the file is too large to read at once.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithoutPermission",
  preprocessArgs: async (args, { ide }) => {
    const filepath = (args.path ||
      args.filepath ||
      args.file_path ||
      args.file ||
      args.target_file ||
      args.filename ||
      args.uri) as string;
    const resolvedPath = filepath
      ? await resolveInputPath(ide, filepath)
      : null;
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
