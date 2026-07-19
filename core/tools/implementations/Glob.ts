import * as path from "path";
import { ToolImpl } from ".";
import { getStringArg } from "../parseArgs";

export const globImpl: ToolImpl = async (args, extras) => {
  const globPatternArg = getStringArg(args, "glob_pattern");
  const targetDirArg = getStringArg(args, "target_directory");

  let globPattern = globPatternArg;
  if (globPattern && !globPattern.startsWith("**/")) {
    globPattern = "**/" + globPattern;
  }

  let files = await extras.ide.getFileResults(globPattern);

  if (targetDirArg) {
    const workspaces = await extras.ide.getWorkspaceDirs();
    const targetDir = path
      .resolve(targetDirArg)
      .replace(/\\/g, "/")
      .replace(/\/$/, "");

    files = files.filter((file) => {
      let absoluteFilePath = file.replace(/\\/g, "/");

      if (!path.isAbsolute(absoluteFilePath)) {
        const parentWorkspace =
          workspaces.find((ws) => {
            const wsNorm = ws.replace(/\\/g, "/").replace(/\/$/, "");
            return targetDir.startsWith(wsNorm);
          }) ||
          workspaces[0] ||
          "";

        absoluteFilePath = path
          .resolve(parentWorkspace.replace(/\\/g, "/"), absoluteFilePath)
          .replace(/\\/g, "/");
      }

      return absoluteFilePath.startsWith(targetDir + "/");
    });
  }

  return [
    {
      name: "Glob Results",
      description: `Matching files for pattern: ${globPattern}${
        targetDirArg ? ` in directory: ${targetDirArg}` : ""
      }`,
      content: files.join("\n"),
    },
  ];
};
