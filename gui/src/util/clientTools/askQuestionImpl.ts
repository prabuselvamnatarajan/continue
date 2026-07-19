import { ClientToolImpl } from "./callClientTool";

export const askQuestionImpl: ClientToolImpl = async (
  args,
  toolCallId,
  extras,
) => {
  const answers = args.answers || [];

  const content = answers
    .map((ans: any) => {
      const optsStr =
        ans.selectedOptions && ans.selectedOptions.length > 0
          ? `Selected option(s): ${ans.selectedOptions.join(", ")}`
          : "";
      const msgStr = ans.customMessage
        ? `Custom response: "${ans.customMessage}"`
        : "";
      return `Question ID: "${ans.questionId}"\n${[optsStr, msgStr].filter(Boolean).join("\n")}`;
    })
    .join("\n\n");

  return {
    respondImmediately: true,
    output: [
      {
        name: "Answers submitted",
        description: "User submitted form selections",
        content: content || "No answers were selected.",
      },
    ],
  };
};
