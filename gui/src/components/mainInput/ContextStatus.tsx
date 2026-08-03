import { useMemo, useRef } from "react";
import { useContextBreakdown } from "../../hooks/useContextBreakdown";
import { useAppSelector } from "../../redux/hooks";
import { ToolTip } from "../gui/Tooltip";
import { ContextProgressCircle } from "./ContextProgressCircle";
import { ContextUsagePopover } from "./ContextUsagePopover";

const ContextStatus = () => {
  const breakdown = useContextBreakdown();
  const selectedChatModel = useAppSelector(
    (state) => state.config.config.selectedModelByRole.chat?.model,
  );
  const previousHistoryLength = useRef<number | null>(null);
  const previousSelectedChatModel = useRef<string | null>(null);
  const history = useAppSelector((state) => state.session.history);

  const isDifferentModelAndSameHistory = useMemo(() => {
    if (!selectedChatModel) return false;
    // only reset if history changes
    if (previousHistoryLength.current !== history.length) {
      previousHistoryLength.current = history.length;
      previousSelectedChatModel.current = selectedChatModel;
      return false;
    }
    return previousSelectedChatModel.current !== selectedChatModel;
  }, [history.length, selectedChatModel]);

  // Hide if no model selected or if switching models without new input
  if (!selectedChatModel || isDifferentModelAndSameHistory) {
    return null;
  }

  return (
    <div className="flex items-center" data-testid="context-status-container">
      <ToolTip
        closeEvents={{
          mouseleave: true,
          click: true,
          mouseup: false,
        }}
        clickable
        place="top"
        style={{
          padding: 0,
          backgroundColor: "transparent",
          outline: "none",
          border: "none",
        }}
        content={<ContextUsagePopover breakdown={breakdown} />}
      >
        <div className="flex items-center gap-1">
          <ContextProgressCircle breakdown={breakdown} />
        </div>
      </ToolTip>
    </div>
  );
};

export default ContextStatus;
