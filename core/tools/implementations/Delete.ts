import { resolveInputPath } from "../../util/pathResolver";
import { getUriPathBasename } from "../../util/uri";
import { ToolImpl } from ".";
import { getStringArg } from "../parseArgs";
import { ContinueError, ContinueErrorReason } from "../../util/errors";

export const deleteImpl: ToolImpl = async (args, extras) => {
  const filepath = getStringArg(args, "path");

  const resolvedPath = await resolveInputPath(extras.ide, filepath);
  if (!resolvedPath) {
    throw new ContinueError(
      ContinueErrorReason.FileNotFound,
      `Cannot resolve delete path "${filepath}".`,
    );
  }

  await extras.ide.removeFile(resolvedPath.uri);

  return [
    {
      name: getUriPathBasename(resolvedPath.uri),
      description: resolvedPath.displayPath,
      content: `Successfully deleted file ${resolvedPath.displayPath}`,
      uri: {
        type: "file",
        value: resolvedPath.uri,
      },
    },
  ];
};
