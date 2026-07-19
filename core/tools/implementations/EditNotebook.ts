import { ToolImpl } from ".";
import { resolveInputPath } from "../../util/pathResolver";
import { getStringArg, getNumberArg, getBooleanArg } from "../parseArgs";
import { ContinueError, ContinueErrorReason } from "../../util/errors";

export const editNotebookImpl: ToolImpl = async (args, extras) => {
  const targetNotebook = getStringArg(args, "target_notebook");
  const cellIdx = getNumberArg(args, "cell_idx");
  const isNewCell = getBooleanArg(args, "is_new_cell");
  const cellLanguage = getStringArg(args, "cell_language");
  const oldString = getStringArg(args, "old_string");
  const newString = getStringArg(args, "new_string");

  const resolved = await resolveInputPath(extras.ide, targetNotebook);
  if (!resolved) {
    throw new ContinueError(
      ContinueErrorReason.FileNotFound,
      `Notebook file not found: ${targetNotebook}`,
    );
  }

  let notebookData: any = {
    cells: [],
    metadata: {},
    nbformat: 4,
    nbformat_minor: 2,
  };
  try {
    const existingContent = await extras.ide.readFile(resolved.uri);
    notebookData = JSON.parse(existingContent);
  } catch (e) {
    // If it's a new notebook, start with empty structure
  }

  if (isNewCell) {
    const newCell = {
      cell_type: cellLanguage === "markdown" ? "markdown" : "code",
      metadata: {},
      source: newString
        .split("\n")
        .map((line: string, idx: number, arr: string[]) =>
          idx === arr.length - 1 ? line : line + "\n",
        ),
      outputs: [],
      execution_count: null,
    };
    notebookData.cells.splice(cellIdx, 0, newCell);
  } else {
    const cell = notebookData.cells[cellIdx];
    if (!cell) {
      throw new Error(`Cell index ${cellIdx} out of bounds`);
    }
    const sourceStr = Array.isArray(cell.source)
      ? cell.source.join("")
      : cell.source;
    if (!sourceStr.includes(oldString)) {
      throw new Error(
        `Could not find target text in notebook cell: ${oldString}`,
      );
    }
    const updatedSource = sourceStr.replace(oldString, newString);
    cell.source = updatedSource
      .split("\n")
      .map((line: string, idx: number, arr: string[]) =>
        idx === arr.length - 1 ? line : line + "\n",
      );
  }

  await extras.ide.writeFile(
    resolved.uri,
    JSON.stringify(notebookData, null, 1),
  );

  return [
    {
      name: resolved.displayPath,
      description: "Jupyter Notebook Cell Edit",
      content: `Successfully edited cell at index ${cellIdx}`,
      uri: {
        type: "file",
        value: resolved.uri,
      },
    },
  ];
};
