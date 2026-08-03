import { ContextBreakdownResult } from "../../hooks/useContextBreakdown";

interface ContextProgressCircleProps {
  breakdown: ContextBreakdownResult;
  size?: number;
}

export function ContextProgressCircle({
  breakdown,
  size = 18,
}: ContextProgressCircleProps) {
  const { totalTokens, maxTokens, categories, isPruned, contextPercentage } =
    breakdown;

  const radius = 9;
  const strokeWidth = 2.5;
  const circumference = 2 * Math.PI * radius; // ~56.5487

  // Total stroke length for used context ratio
  const usedRatio = Math.min(1, totalTokens / (maxTokens || 1));
  const isHighUsage = isPruned || usedRatio >= 0.9;

  // Calculate Dash Offset for multi-segment SVG stroke
  let accumulatedOffset = 0;
  const categorySegments = categories
    .filter((cat) => cat.tokens > 0)
    .map((cat) => {
      const segmentRatio = cat.tokens / (maxTokens || 1);
      const strokeLength = Math.min(
        circumference,
        segmentRatio * circumference,
      );
      const dashOffset = -accumulatedOffset;
      accumulatedOffset += strokeLength;

      return {
        ...cat,
        strokeLength,
        dashOffset,
      };
    });

  return (
    <div
      className="relative flex cursor-pointer items-center justify-center transition-transform duration-200 hover:scale-105"
      style={{ width: size, height: size }}
      data-testid="context-progress-circle"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="-rotate-90 transform"
      >
        {/* Background Circle Track */}
        <circle
          cx="12"
          cy="12"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-vsc-foreground-muted/20"
        />

        {/* Categorized Segment Arcs */}
        {!isHighUsage
          ? categorySegments.map((segment) => (
              <circle
                key={segment.id}
                cx="12"
                cy="12"
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${segment.strokeLength} ${circumference - segment.strokeLength}`}
                strokeDashoffset={segment.dashOffset}
                strokeLinecap="round"
                className="transition-all duration-300 ease-in-out"
              />
            ))
          : /* High usage / Pruned warning stroke */
            usedRatio > 0 && (
              <circle
                cx="12"
                cy="12"
                r={radius}
                fill="none"
                stroke="#EF4444"
                strokeWidth={strokeWidth}
                strokeDasharray={`${usedRatio * circumference} ${circumference - usedRatio * circumference}`}
                strokeDashoffset={0}
                strokeLinecap="round"
                className="transition-all duration-300 ease-in-out"
              />
            )}
      </svg>

      {/* Warning Center Dot */}
      {isHighUsage && (
        <span className="absolute h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
      )}
    </div>
  );
}
