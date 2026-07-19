import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const SwitchModeTool: Tool = {
  type: "function",
  displayTitle: "Switch Mode",
  wouldLikeTo: "switch mode to {{{ target_mode_id }}}",
  isCurrently: "switching mode to {{{ target_mode_id }}}",
  hasAlready: "switched mode to {{{ target_mode_id }}}",
  readonly: false,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.SwitchMode,
    description:
      "Switch the interaction mode to better match the current task. Switch modes proactively when task type changes, complexity emerges, debugging or planning is needed.",
    parameters: {
      type: "object",
      required: ["target_mode_id"],
      properties: {
        target_mode_id: {
          type: "string",
          description:
            "The mode to switch to. Allowed values: 'plan', 'agent'.",
        },
        explanation: {
          type: "string",
          description:
            "Optional explanation for why the mode switch is requested.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithPermission",
};
