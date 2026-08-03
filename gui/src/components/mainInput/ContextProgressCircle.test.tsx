import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ContextProgressCircle } from "./ContextProgressCircle";
import { ContextBreakdownResult } from "../../hooks/useContextBreakdown";

vi.mock("../../redux/hooks", () => ({
  useAppSelector: vi.fn(),
  useAppDispatch: () => vi.fn(),
}));

describe("ContextProgressCircle", () => {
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

  it("should render SVG progress ring element", () => {
    render(<ContextProgressCircle breakdown={mockBreakdown} />);
    const circle = screen.getByTestId("context-progress-circle");
    expect(circle).toBeInTheDocument();
  });
});
