import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const WebSearchTool: Tool = {
  type: "function",
  displayTitle: "Web Search",
  wouldLikeTo: "search the web for {{{ search_term }}}",
  isCurrently: "searching the web for {{{ search_term }}}",
  hasAlready: "searched the web for {{{ search_term }}}",
  readonly: true,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.WebSearch,
    description:
      "Search web for real-time info on topics not in training data, like current events or tech updates. Results include snippets and URLs.",
    parameters: {
      type: "object",
      required: ["search_term", "explanation"],
      properties: {
        search_term: {
          type: "string",
          description:
            "The search term to look up on the web. Be specific and include relevant keywords for better results.",
        },
        explanation: {
          type: "string",
          description:
            "One sentence explanation as to why this tool is being used, and how it contributes to the goal.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithoutPermission",
};
