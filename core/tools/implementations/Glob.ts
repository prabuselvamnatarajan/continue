import { ToolImpl } from ".";
import { getStringArg } from "../parseArgs";

export const globImpl: ToolImpl = async (args, extras) => {
  const globPattern = getStringArg(args, "glob_pattern");
  // We can use extras.ide.getFileResults to match files recursively
  const files = await extras.ide.getFileResults(globPattern);

  return [
    {
      name: "Glob Results",
      description: `Matching files for pattern: ${globPattern}`,
      content: files.join("\n"),
    },
  ];
};
