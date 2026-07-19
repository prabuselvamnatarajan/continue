import { resolveInputPath } from "../../util/pathResolver";
import { getUriPathBasename } from "../../util/uri";
import { ToolImpl } from ".";
import { getStringArg } from "../parseArgs";
import { ContinueError, ContinueErrorReason } from "../../util/errors";

export const writeImpl: ToolImpl = async (args, extras) => {
  const filepath = getStringArg(args, [
    "path",
    "filepath",
    "file_path",
    "file",
    "target_file",
    "filename",
  ]);

  const contents = getStringArg(args, ["contents", "content", "code", "text"]);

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
