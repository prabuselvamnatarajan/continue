import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const GrepTool: Tool = {
  type: "function",
  displayTitle: "Grep",
  wouldLikeTo: "search for {{{ pattern }}}",
  isCurrently: "searching for {{{ pattern }}}",
  hasAlready: "searched for {{{ pattern }}}",
  readonly: true,
  isInstant: true,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.Grep,
    description:
      'A search tool built on ripgrep. Results are capped to several thousand output lines for responsiveness; when truncation occurs, the results report "at least" counts, but are otherwise accurate.',
    parameters: {
      type: "object",
      required: ["pattern"],
      properties: {
        pattern: {
          type: "string",
          description:
            "The regular expression pattern to search for in file contents",
        },
        path: {
          type: "string",
          description:
            "File or directory to search in (rg pattern -- PATH). Defaults to Continue workspace root.",
        },
        glob: {
          type: "string",
          description:
            'Glob pattern to filter files (e.g. "*.js", "*.{ts,tsx}") - maps to rg --glob',
        },
        type: {
          type: "string",
          description:
            "File type to search (rg --type). Common types: js, py, rust, go, java, etc. More efficient than include for standard file types.",
        },
        output_mode: {
          type: "string",
          enum: ["content", "files_with_matches", "count"],
          description:
            'Output mode: "content" shows matching lines (supports -A/-B/-C context, -n line numbers, head_limit), "files_with_matches" shows file paths (supports head_limit), "count" shows match counts (supports head_limit). Defaults to "content".',
        },
        offset: {
          type: "number",
          minimum: 0,
          description: "Skip first N entries.",
        },
        head_limit: {
          type: "number",
          minimum: 0,
          description: "Limit output size.",
        },
        "-i": {
          type: "boolean",
          description: "Case insensitive search (rg -i) Defaults to false",
        },
        "-A": {
          type: "number",
          description:
            'Number of lines to show after each match (rg -A). Requires output_mode: "content", ignored otherwise.',
        },
        "-B": {
          type: "number",
          description:
            'Number of lines to show before each match (rg -B). Requires output_mode: "content", ignored otherwise.',
        },
        "-C": {
          type: "number",
          description:
            'Number of lines to show before and after each match (rg -C). Requires output_mode: "content", ignored otherwise.',
        },
        multiline: {
          type: "boolean",
          description:
            "Enable multiline mode where . matches newlines and patterns can span lines (rg -U --multiline-dotall). Default: false.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithoutPermission",
};
