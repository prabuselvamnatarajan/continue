import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const AskQuestionTool: Tool = {
  type: "function",
  displayTitle: "Ask Question",
  wouldLikeTo: "ask questions to user",
  isCurrently: "asking questions to user",
  hasAlready: "asked questions to user",
  readonly: false,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.AskQuestion,
    description:
      "Collect structured multiple-choice answers from the user. Use this tool only when you are blocked on a decision that is genuinely the user's to make.",
    parameters: {
      type: "object",
      required: ["questions"],
      properties: {
        questions: {
          type: "array",
          items: {
            type: "object",
            required: ["id", "prompt", "options"],
            properties: {
              id: {
                type: "string",
                description: "Unique identifier for this question",
              },
              prompt: {
                type: "string",
                description:
                  "The question text to display to the user, without the options.",
              },
              allow_multiple: {
                type: "boolean",
                description:
                  "If true, user can select multiple options. Defaults to false.",
              },
              options: {
                type: "array",
                items: {
                  type: "object",
                  required: ["id", "label"],
                  properties: {
                    id: {
                      type: "string",
                      description: "Unique identifier for this option",
                    },
                    label: {
                      type: "string",
                      description: "Display text for this option",
                    },
                  },
                },
                description: "Array of answer options (minimum 2 required)",
              },
            },
          },
          description:
            "Array of questions to present to the user (minimum 1 required)",
        },
        title: {
          type: "string",
          description: "Optional title for the questions form",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithoutPermission",
};
