import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ContextStatus from "./ContextStatus";

vi.mock("../../redux/hooks", () => ({
  useAppSelector: (selector: any) =>
    selector({
      config: {
        config: {
          selectedModelByRole: {
            chat: {
              title: "Gemini 3 Flash",
              model: "gemini-3-flash",
              contextLength: 128000,
            },
          },
        },
      },
      session: {
        history: [],
        contextPercentage: 0.1,
        isPruned: false,
      },
    }),
  useAppDispatch: () => vi.fn(),
}));

vi.mock("../../hooks/useContextBreakdown", () => ({
  useContextBreakdown: () => ({
    totalTokens: 12800,
    maxTokens: 128000,
    contextPercentage: 0.1,
    isPruned: false,
    categories: [
      {
        id: "system",
        name: "System Prompt",
        tokens: 2800,
        percentageOfUsed: 0.22,
        percentageOfTotal: 0.022,
        color: "#3B82F6",
      },
    ],
  }),
}));

describe("ContextStatus component", () => {
  it("should render container with ContextProgressCircle when chat model is selected", () => {
    render(<ContextStatus />);
    expect(screen.getByTestId("context-status-container")).toBeInTheDocument();
    expect(screen.getByTestId("context-progress-circle")).toBeInTheDocument();
  });
});
