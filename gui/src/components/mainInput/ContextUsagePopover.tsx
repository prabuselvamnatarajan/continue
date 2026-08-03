import { ContextBreakdownResult } from "../../hooks/useContextBreakdown";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { saveCurrentSession } from "../../redux/thunks/session";
import { useCompactConversation } from "../../util/compactConversation";

interface ContextUsagePopoverProps {
  breakdown: ContextBreakdownResult;
}

export function ContextUsagePopover({ breakdown }: ContextUsagePopoverProps) {
  const dispatch = useAppDispatch();
  const history = useAppSelector((state) => state.session.history);
  const compactConversation = useCompactConversation();

  const { totalTokens, maxTokens, categories, isPruned } = breakdown;
  const usagePercentage = Math.round((totalTokens / (maxTokens || 1)) * 100);

  return (
    <div
      className="border-border/60 bg-vsc-background/95 flex min-w-[280px] flex-col gap-2.5 rounded-lg border p-3 text-xs shadow-xl backdrop-blur-md"
      data-testid="context-usage-popover"
    >
      {/* Header */}
      <div className="border-border/40 flex items-center justify-between border-b pb-2">
        <div className="flex flex-col">
          <span className="text-vsc-foreground font-semibold">
            Context Window Usage
          </span>
          <span className="text-2xs text-vsc-foreground-muted">
            {totalTokens.toLocaleString()} / {maxTokens.toLocaleString()} tokens
          </span>
        </div>

        <span
          className={`text-2xs rounded-full px-2 py-0.5 font-bold ${
            isPruned || usagePercentage >= 90
              ? "border border-red-500/30 bg-red-500/20 text-red-400"
              : usagePercentage >= 60
                ? "border border-amber-500/30 bg-amber-500/20 text-amber-400"
                : "bg-accent/15 text-accent border-accent/30 border"
          }`}
        >
          {usagePercentage}%
        </span>
      </div>

      {/* Multi-segment Horizontal Progress Bar */}
      <div className="bg-vsc-foreground-muted/15 flex h-2.5 w-full overflow-hidden rounded-full">
        {categories
          .filter((cat) => cat.tokens > 0)
          .map((cat) => {
            const segmentPct = (cat.tokens / (maxTokens || 1)) * 100;
            return (
              <div
                key={cat.id}
                style={{
                  width: `${segmentPct}%`,
                  backgroundColor: cat.color,
                }}
                className="h-full transition-all duration-300"
                title={`${cat.name}: ${cat.tokens.toLocaleString()} tokens`}
              />
            );
          })}
      </div>

      {/* Category Breakdown Table */}
      <div className="mt-1 flex flex-col gap-1.5">
        <div className="text-2xs text-vsc-foreground-muted border-border/20 grid grid-cols-12 border-b pb-1 font-semibold">
          <span className="col-span-6">Category</span>
          <span className="col-span-3 text-right">Tokens</span>
          <span className="col-span-3 text-right">Percentage</span>
        </div>

        {categories.map((cat) => {
          const usedPctDisplay = (cat.percentageOfUsed * 100).toFixed(1);
          return (
            <div
              key={cat.id}
              className="text-vsc-foreground grid grid-cols-12 items-center rounded px-1 py-0.5 text-xs transition-colors hover:bg-white/5"
            >
              <div className="col-span-6 flex items-center gap-1.5 truncate">
                <span
                  className="h-2 w-2 flex-shrink-0 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="truncate">{cat.name}</span>
              </div>
              <span className="text-2xs text-vsc-foreground-muted col-span-3 text-right font-mono">
                {cat.tokens.toLocaleString()}
              </span>
              <span className="text-2xs col-span-3 text-right font-mono font-medium">
                {usedPctDisplay}%
              </span>
            </div>
          );
        })}
      </div>

      {/* Pruning Warning Notice */}
      {isPruned && (
        <div className="text-2xs mt-1 rounded border border-red-500/20 bg-red-500/10 p-1.5 text-red-400">
          ⚠️ Context capacity reached. Oldest messages are being pruned.
        </div>
      )}

      {/* Footer Quick Actions */}
      {history.length > 0 && (
        <div className="border-border/40 text-2xs mt-1 flex items-center justify-between border-t pt-2">
          <button
            onClick={() => compactConversation(history.length - 1)}
            className="text-accent font-medium transition-colors hover:underline"
          >
            Compact Conversation
          </button>
          <button
            onClick={() => {
              void dispatch(
                saveCurrentSession({
                  openNewSession: true,
                  generateTitle: false,
                }),
              );
            }}
            className="text-vsc-foreground-muted hover:text-vsc-foreground transition-colors hover:underline"
          >
            Start New Session
          </button>
        </div>
      )}
    </div>
  );
}
