import { ToolImpl } from ".";

export const askQuestionImpl: ToolImpl = async (args, extras) => {
  const questions = (args.questions as any[]) || [];
  const title = args.title || "User Questions";

  const content =
    `${title}\n\n` +
    questions
      .map((q, idx) => {
        const opts = q.options
          ? q.options
              .map((o: any) => `- [ ] ${o.label} (ID: ${o.id})`)
              .join("\n")
          : "";
        return `Question ${idx + 1}: ${q.prompt}\n${opts}`;
      })
      .join("\n\n");

  return [
    {
      name: "Questions",
      description: "Structured multiple-choice questions for the user",
      content,
    },
  ];
};
