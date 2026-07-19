import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const EditNotebookTool: Tool = {
  type: "function",
  displayTitle: "Edit Notebook",
  wouldLikeTo: "edit the notebook {{{ target_notebook }}}",
  isCurrently: "editing the notebook {{{ target_notebook }}}",
  hasAlready: "edited the notebook {{{ target_notebook }}}",
  readonly: false,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.EditNotebook,
    description:
      "Use this tool to edit a jupyter notebook cell. Cell indices are 0-based. 'old_string' and 'new_string' should be a valid cell content, i.e. WITHOUT any JSON syntax that notebook files use under the hood. If you need to create a new notebook, just set 'is_new_cell' to true and cell_idx to 0.",
    parameters: {
      type: "object",
      required: [
        "target_notebook",
        "cell_idx",
        "is_new_cell",
        "cell_language",
        "old_string",
        "new_string",
      ],
      properties: {
        target_notebook: {
          type: "string",
          description: "The path to the notebook file you want to edit.",
        },
        cell_idx: {
          type: "number",
          description: "The index of the cell to edit (0-based)",
        },
        is_new_cell: {
          type: "boolean",
          description:
            "If true, a new cell will be created at the specified cell index. If false, the cell at the specified cell index will be edited.",
        },
        cell_language: {
          type: "string",
          description:
            "The language of the cell to edit. Should be STRICTLY one of these: 'python', 'markdown', 'javascript', 'typescript', 'r', 'sql', 'shell', 'raw' or 'other'.",
        },
        old_string: {
          type: "string",
          description:
            "The text to replace (must be unique within the cell, and must match the cell contents exactly, including all whitespace and indentation).",
        },
        new_string: {
          type: "string",
          description:
            "The edited text to replace the old_string or the content for the new cell.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithPermission",
};
