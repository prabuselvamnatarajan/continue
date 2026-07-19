import { setMode } from "../../redux/slices/sessionSlice";
import { ClientToolImpl } from "./callClientTool";
import { MessageModes } from "core";

export const switchModeImpl: ClientToolImpl = async (
  args,
  toolCallId,
  extras,
) => {
  const targetModeId = args.target_mode_id as MessageModes;
  const explanation = args.explanation || "Mode switch requested";

  if (["chat", "agent", "plan", "background"].includes(targetModeId)) {
    extras.dispatch(setMode(targetModeId));
  }

  return {
    respondImmediately: true,
    output: [
      {
        name: "Mode Switch Confirmation",
        description: "Interaction mode changed dynamically",
        content: `Mode successfully switched to "${targetModeId}". Explanation: ${explanation}`,
      },
    ],
  };
};
