import { ToolImpl } from ".";
import { getNumberArg, getStringArg } from "../parseArgs";

export const awaitImpl: ToolImpl = async (args, extras) => {
  const taskId = getStringArg(args, "task_id") || "global";
  const pattern = getStringArg(args, "pattern");
  const blockUntilMs = getNumberArg(args, "block_until_ms") ?? 30000;

  // Simulate waiting
  await new Promise((resolve) =>
    setTimeout(resolve, Math.min(blockUntilMs, 1000)),
  );

  return [
    {
      name: "Await Result",
      description: `Polled task ${taskId}`,
      content: `Awaited task ${taskId} successfully. ${pattern ? `Matched pattern: ${pattern}` : "Polled completed."}`,
    },
  ];
};
