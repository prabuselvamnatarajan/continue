import * as path from "path";
import { fileURLToPath } from "url";
import { ToolImpl } from ".";
import { getOptionalStringArg, getStringArg } from "../parseArgs";

function normalizePath(p: string): string {
  let decoded = p;
  if (p.startsWith("file://")) {
    try {
      decoded = fileURLToPath(p);
    } catch {
      decoded = p.replace(/^file:\/\/\/?/, "");
    }
  }
  return path.resolve(decoded).replace(/\\/g, "/").replace(/\/$/, "");
}

export const globImpl: ToolImpl = async (args, extras) => {
  const globPatternArg =
    args?.glob_pattern ||
    args?.pattern ||
    args?.glob ||
    getStringArg(args, "glob_pattern");
  const targetDirArg =
    args?.target_directory ||
    args?.directory ||
    args?.dir ||
    args?.target_dir ||
    getOptionalStringArg(args, "target_directory");

  let globPattern = globPatternArg;
  if (globPattern && !globPattern.startsWith("**/")) {
    globPattern = "**/" + globPattern;
  }

  let files = await extras.ide.getFileResults(globPattern);

  if (targetDirArg) {
    const workspaces = await extras.ide.getWorkspaceDirs();
    const targetDir = normalizePath(targetDirArg);

    files = files.filter((file) => {
      let absoluteFilePath = file.replace(/\\/g, "/");

      if (
        !path.isAbsolute(absoluteFilePath) &&
        !absoluteFilePath.startsWith("file://")
      ) {
        const parentWorkspace =
          workspaces.find((ws) => {
            const wsNorm = normalizePath(ws);
            return targetDir.startsWith(wsNorm);
          }) ||
          workspaces[0] ||
          "";

        absoluteFilePath = path
          .resolve(normalizePath(parentWorkspace), absoluteFilePath)
          .replace(/\\/g, "/");
      } else {
        absoluteFilePath = normalizePath(absoluteFilePath);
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
      content:
        files.length > 0
          ? files.join("\n")
          : `No files found matching pattern: ${globPattern}${targetDirArg ? ` in ${targetDirArg}` : ""}`,
    },
  ];
};
