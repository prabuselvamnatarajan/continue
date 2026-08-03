import { useMemo } from "react";
import { useAppSelector } from "../redux/hooks";
import { selectSelectedChatModel } from "../redux/slices/configSlice";

export interface ContextCategory {
  id: "system" | "tools" | "conversation" | "others";
  name: string;
  tokens: number;
  percentageOfUsed: number; // e.g. 0.20 for 20% of used tokens
  percentageOfTotal: number; // e.g. 0.05 for 5% of max context window
  color: string;
}

export interface ContextBreakdownResult {
  totalTokens: number;
  maxTokens: number;
  contextPercentage: number;
  categories: ContextCategory[];
  isPruned: boolean;
}

// Estimate tokens from text (approx 4 chars per token average)
function estimateTokens(text: string | undefined | null): number {
  if (!text) return 0;
  return Math.ceil(text.length / 4);
}

export function useContextBreakdown(): ContextBreakdownResult {
  const selectedChatModel = useAppSelector(selectSelectedChatModel);
  const contextPercentage = useAppSelector(
    (state) => state.session.contextPercentage ?? 0,
  );
  const isPruned = useAppSelector((state) => state.session.isPruned ?? false);
  const history = useAppSelector((state) => state.session.history);
  const tools = useAppSelector((state) => state.config.config.tools ?? []);
  const rules = useAppSelector((state) => state.config.config.rules ?? []);

  return useMemo(() => {
    const maxTokens = selectedChatModel?.contextLength ?? 128000;

    // 1. Estimate System Prompt Tokens
    const rulesText = rules.map((r) => r.rule).join("\n");
    const systemTokens = Math.max(
      1500,
      estimateTokens(rulesText) + 800, // base instructions + rules
    );

    // 2. Estimate Tools Definition Tokens
    const toolsText = tools.length > 0 ? JSON.stringify(tools) : "";
    const toolsTokens = Math.max(
      tools.length > 0 ? 2000 : 0,
      estimateTokens(toolsText),
    );

    // 3. Estimate Conversation History Tokens
    let conversationTokens = 0;
    let othersTokens = 0;

    for (const item of history) {
      if (item.message.content) {
        if (typeof item.message.content === "string") {
          conversationTokens += estimateTokens(item.message.content);
        } else if (Array.isArray(item.message.content)) {
          for (const part of item.message.content) {
            if (part.type === "text") {
              conversationTokens += estimateTokens(part.text);
            } else if (part.type === "imageUrl") {
              conversationTokens += 1024;
            }
          }
        }
      }

      // Add attached context items tokens
      if (item.contextItems?.length) {
        for (const ctx of item.contextItems) {
          othersTokens += estimateTokens(ctx.content);
        }
      }
    }

    const calculatedRawTotal =
      systemTokens + toolsTokens + conversationTokens + othersTokens;

    // Harmonize with session contextPercentage if present
    const percentageBasedTotal = Math.round(contextPercentage * maxTokens);
    const totalTokens = Math.max(calculatedRawTotal, percentageBasedTotal);

    // Default distribution ratio if calculated total is zero
    const safeTotal = totalTokens > 0 ? totalTokens : 1;

    const categories: ContextCategory[] = [
      {
        id: "system",
        name: "System Prompt",
        tokens: systemTokens,
        percentageOfUsed: systemTokens / safeTotal,
        percentageOfTotal: systemTokens / maxTokens,
        color: "#3B82F6", // Blue
      },
      {
        id: "tools",
        name: "Tools Definition",
        tokens: toolsTokens,
        percentageOfUsed: toolsTokens / safeTotal,
        percentageOfTotal: toolsTokens / maxTokens,
        color: "#8B5CF6", // Purple
      },
      {
        id: "conversation",
        name: "Conversation",
        tokens: conversationTokens,
        percentageOfUsed: conversationTokens / safeTotal,
        percentageOfTotal: conversationTokens / maxTokens,
        color: "#10B981", // Emerald / Green
      },
      {
        id: "others",
        name: "Others",
        tokens: othersTokens,
        percentageOfUsed: othersTokens / safeTotal,
        percentageOfTotal: othersTokens / maxTokens,
        color: "#F59E0B", // Amber / Yellow
      },
    ];

    const effectivePercentage =
      totalTokens > 0
        ? Math.min(1, totalTokens / maxTokens)
        : contextPercentage;

    return {
      totalTokens,
      maxTokens,
      contextPercentage: effectivePercentage,
      categories,
      isPruned,
    };
  }, [selectedChatModel, contextPercentage, isPruned, history, tools, rules]);
}
