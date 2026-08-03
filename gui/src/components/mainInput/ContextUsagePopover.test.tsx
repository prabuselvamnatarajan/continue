import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ContextUsagePopover } from "./ContextUsagePopover";
import { ContextBreakdownResult } from "../../hooks/useContextBreakdown";

// Mock redux and thunks
vi.mock("../../redux/hooks", () => ({
  useAppSelector: (selector: any) =>
    selector({
      session: {
        history: [{ message: { role: "user", content: "hi" } }],
      },
    }),
  useAppDispatch: () => vi.fn(),
}));

vi.mock("../../redux/thunks/session", () => ({
  saveCurrentSession: vi.fn(),
}));

vi.mock("../../util/compactConversation", () => ({
  useCompactConversation: () => vi.fn(),
}));

describe("ContextUsagePopover", () => {
  const mockBreakdown: ContextBreakdownResult = {
    totalTokens: 10000,
    maxTokens: 128000,
    contextPercentage: 0.078,
    isPruned: false,
    categories: [
      {
        id: "system",
        name: "System Prompt",
        tokens: 2000,
        percentageOfUsed: 0.2,
        percentageOfTotal: 0.015,
        color: "#3B82F6",
      },
      {
        id: "tools",
        name: "Tools Definition",
        tokens: 6000,
        percentageOfUsed: 0.6,
        percentageOfTotal: 0.046,
        color: "#8B5CF6",
      },
      {
        id: "conversation",
        name: "Conversation",
        tokens: 1500,
        percentageOfUsed: 0.15,
        percentageOfTotal: 0.011,
        color: "#10B981",
      },
      {
        id: "others",
        name: "Others",
        tokens: 500,
        percentageOfUsed: 0.05,
        percentageOfTotal: 0.003,
        color: "#F59E0B",
      },
    ],
  };

  it("should render context window usage title, total tokens, and category table", () => {
    render(<ContextUsagePopover breakdown={mockBreakdown} />);

    expect(screen.getByText("Context Window Usage")).toBeInTheDocument();
    expect(screen.getByText("10,000 / 128,000 tokens")).toBeInTheDocument();
    expect(screen.getByText("8%")).toBeInTheDocument(); // 10000/128000 = 7.8% -> rounded 8%

    // Categories
    expect(screen.getByText("System Prompt")).toBeInTheDocument();
    expect(screen.getByText("Tools Definition")).toBeInTheDocument();
    expect(screen.getByText("Conversation")).toBeInTheDocument();
    expect(screen.getByText("Others")).toBeInTheDocument();

    // Percentages
    expect(screen.getByText("20.0%")).toBeInTheDocument();
    expect(screen.getByText("60.0%")).toBeInTheDocument();
    expect(screen.getByText("15.0%")).toBeInTheDocument();
    expect(screen.getByText("5.0%")).toBeInTheDocument();
  });

  it("should render pruning warning notice when isPruned is true", () => {
    const prunedBreakdown = { ...mockBreakdown, isPruned: true };
    render(<ContextUsagePopover breakdown={prunedBreakdown} />);

    expect(
      screen.getByText(
        /Context capacity reached\. Oldest messages are being pruned\./i,
      ),
    ).toBeInTheDocument();
  });
});
