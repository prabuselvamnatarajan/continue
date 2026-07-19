import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

export const GenerateImageTool: Tool = {
  type: "function",
  displayTitle: "Generate Image",
  wouldLikeTo: "generate an image for {{{ description }}}",
  isCurrently: "generating an image for {{{ description }}}",
  hasAlready: "generated an image for {{{ description }}}",
  readonly: false,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.GenerateImage,
    description: "Generate an image file from a text description.",
    parameters: {
      type: "object",
      required: ["description"],
      properties: {
        description: {
          type: "string",
          description: "A detailed description of the image.",
        },
        aspect_ratio: {
          type: "string",
          enum: ["1:1", "4:3", "3:4", "16:9", "9:16"],
          description: "Optional aspect ratio for the generated image.",
        },
        filename: {
          type: "string",
          description:
            "Optional filename for the generated image (e.g., 'diagram.png'). Do not include a directory path.",
        },
        reference_image_paths: {
          type: "array",
          items: {
            type: "string",
          },
          description:
            "Optional array of file paths to reference images as additional inputs.",
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithPermission",
};
