import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { AnalyzePromptDrawer } from "./AnalyzePromptDrawer";
import { PromptLog } from "core";

describe("AnalyzePromptDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render fallback notice when promptLog is missing", () => {
    render(<AnalyzePromptDrawer promptLog={undefined} />);
    expect(
      screen.getByText(
        /Prompt payload log is compiling or not available for this message/i,
      ),
    ).toBeInTheDocument();
  });

  it("should render prompt text, model badge, and stats when promptLog is provided", () => {
    const mockPromptLog: PromptLog = {
      modelTitle: "Gemini 3 Flash",
      modelProvider: "gemini",
      completion: "Response text",
      prompt: "System rules and user message text",
      completionOptions: {},
    };

    render(<AnalyzePromptDrawer promptLog={mockPromptLog} />);

    expect(screen.getByText("AI Prompt Payload")).toBeInTheDocument();
    expect(screen.getByText("Gemini 3 Flash")).toBeInTheDocument();
    expect(
      screen.getByText("System rules and user message text"),
    ).toBeInTheDocument();
    expect(screen.getByText(/34 chars/i)).toBeInTheDocument();
  });

  it("should handle copy clipboard action cleanly", async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    const mockPromptLog: PromptLog = {
      modelTitle: "Claude 3.5 Sonnet",
      modelProvider: "anthropic",
      completion: "Response",
      prompt: "Sample full prompt payload text",
      completionOptions: {},
    };

    render(<AnalyzePromptDrawer promptLog={mockPromptLog} />);

    const copyBtn = screen.getByTitle("Copy full prompt payload");
    expect(copyBtn).toBeInTheDocument();

    fireEvent.click(copyBtn);

    expect(writeTextMock).toHaveBeenCalledWith(
      "Sample full prompt payload text",
    );
    await waitFor(() => {
      expect(screen.getByText("Copied")).toBeInTheDocument();
    });
  });
});
