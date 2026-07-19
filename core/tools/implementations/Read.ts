import { resolveInputPath } from "../../util/pathResolver";
import { getUriPathBasename } from "../../util/uri";
import { ToolImpl } from ".";
import { getStringArg } from "../parseArgs";
import { ContinueError, ContinueErrorReason } from "../../util/errors";
import { throwIfFileIsSecurityConcern } from "../../indexing/ignore";

export const readImpl: ToolImpl = async (args, extras) => {
  const filepath =
    args?.path ||
    args?.filepath ||
    args?.file_path ||
    args?.file ||
    args?.target_file ||
    args?.filename ||
    args?.uri ||
    getStringArg(args, "path");
  const limitRaw = args?.limit;
  const limit =
    typeof limitRaw === "number" && !isNaN(limitRaw)
      ? Math.floor(limitRaw)
      : typeof limitRaw === "string" && !isNaN(parseInt(limitRaw, 10))
        ? parseInt(limitRaw, 10)
        : undefined;
  const offsetRaw = args?.offset;
  const offset =
    typeof offsetRaw === "number" && !isNaN(offsetRaw)
      ? Math.floor(offsetRaw)
      : typeof offsetRaw === "string" && !isNaN(parseInt(offsetRaw, 10))
        ? parseInt(offsetRaw, 10)
        : undefined;

  const resolvedPath = await resolveInputPath(extras.ide, filepath);
  if (!resolvedPath) {
    throw new ContinueError(
      ContinueErrorReason.FileNotFound,
      `File "${filepath}" does not exist or is not accessible.`,
    );
  }

  throwIfFileIsSecurityConcern(resolvedPath.displayPath);

  const content = await extras.ide.readFile(resolvedPath.uri);
  const lines = content.split(/\r?\n/);
  const totalLines = lines.length;

  let startIdx = 0;
  if (offset !== undefined) {
    if (offset > 0) {
      startIdx = offset - 1;
    } else if (offset < 0) {
      startIdx = totalLines + offset;
    }
  }

  // Bound start index
  startIdx = Math.max(0, Math.min(startIdx, totalLines));

  let endIdx = totalLines;
  if (limit !== undefined && limit > 0) {
    endIdx = startIdx + limit;
  }
  endIdx = Math.max(0, Math.min(endIdx, totalLines));

  const slicedContent = lines.slice(startIdx, endIdx).join("\n");

  return [
    {
      name: getUriPathBasename(resolvedPath.uri),
      description: resolvedPath.displayPath,
      content: slicedContent,
      uri: {
        type: "file",
        value: resolvedPath.uri,
      },
    },
  ];
};
