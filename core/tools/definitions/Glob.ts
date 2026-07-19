import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const GlobTool: Tool = {
  type: "function",
  displayTitle: "Glob",
  wouldLikeTo: "search for files matching {{{ glob_pattern }}}",
  isCurrently: "searching for files matching {{{ glob_pattern }}}",
  hasAlready: "searched for files matching {{{ glob_pattern }}}",
  readonly: true,
  isInstant: true,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.Glob,
    description: "Tool to search for files matching a glob pattern.",
    parameters: {
      type: "object",
      required: ["glob_pattern"],
      properties: {
        glob_pattern: {
          type: "string",
          description:
            'The glob pattern to match files against. Patterns not starting with "**/" are automatically prepended with "**/" to enable recursive searching.',
        },
        target_directory: {
          type: "string",
          description:
            "Absolute path to directory to search for files in. If not provided, defaults to Continue workspace root.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithoutPermission",
};
