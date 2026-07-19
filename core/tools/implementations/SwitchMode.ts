import { ToolImpl } from ".";
import { getStringArg } from "../parseArgs";

export const switchModeImpl: ToolImpl = async (args, extras) => {
  const targetModeId = getStringArg(args, "target_mode_id");
  const explanation =
    getStringArg(args, "explanation") || "Requested mode switch";

  return [
    {
      name: "Switch Mode Request",
      description: `Switch mode to ${targetModeId}`,
      content: `Mode switch to '${targetModeId}' requested.\nReason: ${explanation}`,
    },
  ];
};
