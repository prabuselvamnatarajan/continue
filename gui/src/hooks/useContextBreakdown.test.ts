import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useContextBreakdown } from "./useContextBreakdown";

// Mock redux hooks
vi.mock("../redux/hooks", () => ({
  useAppSelector: (selector: any) => {
    const mockState = {
      config: {
        config: {
          selectedModelByRole: {
            chat: {
              title: "Gemini 3 Flash",
              model: "gemini-3-flash",
              contextLength: 128000,
            },
          },
          tools: [{ name: "read_file" }],
          rules: [{ rule: "Always be helpful" }],
        },
      },
      session: {
        contextPercentage: 0.15,
        isPruned: false,
        history: [
          {
            message: { role: "user", content: "Hello world" },
            contextItems: [{ content: "function test() {}" }],
          },
        ],
      },
    };
    return selector(mockState);
  },
}));

describe("useContextBreakdown hook", () => {
  it("should calculate maxTokens, totalTokens, and 4 categories correctly", () => {
    const { result } = renderHook(() => useContextBreakdown());

    expect(result.current.maxTokens).toBe(128000);
    expect(result.current.totalTokens).toBeGreaterThan(0);
    expect(result.current.categories.length).toBe(4);

    const categoryNames = result.current.categories.map((c) => c.name);
    expect(categoryNames).toContain("System Prompt");
    expect(categoryNames).toContain("Tools Definition");
    expect(categoryNames).toContain("Conversation");
    expect(categoryNames).toContain("Others");
  });
});
