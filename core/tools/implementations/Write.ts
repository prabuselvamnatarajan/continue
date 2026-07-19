import { resolveInputPath } from "../../util/pathResolver";
import { getUriPathBasename } from "../../util/uri";
import { ToolImpl } from ".";
import { getStringArg } from "../parseArgs";
import { ContinueError, ContinueErrorReason } from "../../util/errors";

export const writeImpl: ToolImpl = async (args, extras) => {
  const filepath =
    args?.path ||
    args?.filepath ||
    args?.file_path ||
    args?.file ||
    args?.target_file ||
    args?.filename ||
    getStringArg(args, "path");

  const contents =
    args?.contents ??
    args?.content ??
    args?.code ??
    args?.text ??
    getStringArg(args, "contents");

  const resolvedPath = await resolveInputPath(extras.ide, filepath);
  if (!resolvedPath) {
    throw new ContinueError(
      ContinueErrorReason.FileNotFound,
      `Cannot resolve write path "${filepath}".`,
    );
  }

  await extras.ide.writeFile(resolvedPath.uri, contents);

  return [
    {
      name: getUriPathBasename(resolvedPath.uri),
      description: resolvedPath.displayPath,
      content: `Successfully wrote file to ${resolvedPath.displayPath}`,
      uri: {
        type: "file",
        value: resolvedPath.uri,
      },
    },
  ];
};
