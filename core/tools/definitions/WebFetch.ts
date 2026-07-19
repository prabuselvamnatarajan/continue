import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const WebFetchTool: Tool = {
  type: "function",
  displayTitle: "Web Fetch",
  wouldLikeTo: "fetch the content from {{{ url }}}",
  isCurrently: "fetching the content from {{{ url }}}",
  hasAlready: "fetched the content from {{{ url }}}",
  readonly: true,
  isInstant: true,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.WebFetch,
    description:
      "Fetch content from a specified URL and return its contents in a readable markdown format.",
    parameters: {
      type: "object",
      required: ["url"],
      properties: {
        url: {
          type: "string",
          description:
            "The URL to fetch. The content will be converted to a readable markdown format.",
        },
        requestSmartModeApproval: {
          type: "boolean",
          description:
            "Set to true when retrying the exact same fetch after Auto-review blocks it.",
        },
        smartModeBlockReason: {
          type: "string",
          description:
            "Provide the exact block reason returned by Auto-review.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithoutPermission",
};
