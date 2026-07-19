import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const DeleteTool: Tool = {
  type: "function",
  displayTitle: "Delete File",
  wouldLikeTo: "delete the file at {{{ path }}}",
  isCurrently: "deleting the file at {{{ path }}}",
  hasAlready: "deleted the file at {{{ path }}}",
  readonly: false,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.Delete,
    description:
      "Deletes a file at the specified path. The operation will fail if the file doesn't exist, is rejected for security reasons, or cannot be deleted.",
    parameters: {
      type: "object",
      required: ["path"],
      properties: {
        path: {
          type: "string",
          description: "The absolute path of the file to delete",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithPermission",
};
