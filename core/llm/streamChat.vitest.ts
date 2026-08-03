import { describe, expect, it, vi, beforeEach } from "vitest";
import { llmStreamChat } from "./streamChat";
import { ChatMessage, IDE, PromptLog } from "../index.js";
import { ConfigHandler } from "../config/ConfigHandler";
import { InstructionConstructor } from "../rules/InstructionConstructor";
import { Message } from "../protocol/messenger";
import { ToCoreProtocol, FromCoreProtocol } from "../protocol";

// Mock InstructionConstructor
vi.mock("../rules/InstructionConstructor", () => {
  return {
    InstructionConstructor: {
      constructInstructions: vi.fn().mockResolvedValue("Mocked System Rules Context"),
    },
  };
});

describe("llmStreamChat and rulesContext cache behavior", () => {
  let mockIde: IDE;
  let mockConfigHandler: ConfigHandler;
  let mockMessenger: any;
  let mockModel: any;
  let streamChatGenerator: any;

  beforeEach(() => {
    vi.clearAllMocks();

    mockIde = {} as unknown as IDE;

    mockModel = {
      title: "Test Chat Model",
      model: "test-chat-model",
      streamChat: vi.fn().mockImplementation(async function* (messages: any) {
        yield { role: "assistant", content: "Streaming response" };
        return {
          modelTitle: "Test Chat Model",
          modelProvider: "test-provider",
          completion: "Streaming response",
          prompt: "",
          completionOptions: {},
        };
      }),
    };

    mockConfigHandler = {
      loadConfig: vi.fn().mockResolvedValue({
        config: {
          selectedModelByRole: {
            chat: mockModel,
          },
        },
      }),
    } as unknown as ConfigHandler;

    mockMessenger = {
      request: vi.fn(),
      send: vi.fn(),
    };
  });

  it("should construct instructions once and prepend on first turn, then reuse cache on subsequent turns", async () => {
    const sessionId = "test-session-id-1";

    // --- TURN 1 ---
    const messagesTurn1: ChatMessage[] = [
      { role: "user", content: "Hello model" },
    ];

    const msgTurn1 = {
      messageId: "msg-1",
      messageType: "llm/streamChat",
      data: {
        messages: [...messagesTurn1],
        completionOptions: {},
        title: "Test Chat Model",
        sessionId,
      },
    } as Message<ToCoreProtocol["llm/streamChat"][0]>;

    const abortController1 = new AbortController();
    const generator1 = llmStreamChat(
      mockConfigHandler,
      abortController1,
      msgTurn1,
      mockIde,
      mockMessenger,
    );

    // Consume the generator to trigger llmStreamChat logic
    const chunks1: ChatMessage[] = [];
    for await (const chunk of generator1) {
      chunks1.push(chunk);
    }

    // Verify turn 1: InstructionConstructor.constructInstructions was called
    expect(InstructionConstructor.constructInstructions).toHaveBeenCalledTimes(1);

    // Verify messages passed to model.streamChat in turn 1 had the system rules prepended
    const streamChatCallsTurn1 = mockModel.streamChat.mock.calls;
    expect(streamChatCallsTurn1.length).toBe(1);
    const sentMessagesTurn1 = streamChatCallsTurn1[0][0];
    expect(sentMessagesTurn1[0].role).toBe("system");
    expect(sentMessagesTurn1[0].content).toContain("Mocked System Rules Context");
    expect(sentMessagesTurn1[1].content).toBe("Hello model");

    // --- TURN 2 ---
    // Turn 2 passes full message history (now containing an assistant message, so not first turn)
    const messagesTurn2: ChatMessage[] = [
      { role: "user", content: "Hello model" },
      { role: "assistant", content: "Streaming response" },
      { role: "user", content: "How are you?" },
    ];

    // Clear instruction call mock to count from 0 for Turn 2
    vi.mocked(InstructionConstructor.constructInstructions).mockClear();
    mockModel.streamChat.mockClear();

    const msgTurn2 = {
      messageId: "msg-2",
      messageType: "llm/streamChat",
      data: {
        messages: [...messagesTurn2],
        completionOptions: {},
        title: "Test Chat Model",
        sessionId,
      },
    } as Message<ToCoreProtocol["llm/streamChat"][0]>;

    const abortController2 = new AbortController();
    const generator2 = llmStreamChat(
      mockConfigHandler,
      abortController2,
      msgTurn2,
      mockIde,
      mockMessenger,
    );

    const chunks2: ChatMessage[] = [];
    for await (const chunk of generator2) {
      chunks2.push(chunk);
    }

    // Verify turn 2: InstructionConstructor was NOT called again (retrieved from cache)
    expect(InstructionConstructor.constructInstructions).not.toHaveBeenCalled();

    // Verify the system message is still prepended to messages on Turn 2
    const streamChatCallsTurn2 = mockModel.streamChat.mock.calls;
    expect(streamChatCallsTurn2.length).toBe(1);
    const sentMessagesTurn2 = streamChatCallsTurn2[0][0];
    expect(sentMessagesTurn2[0].role).toBe("system");
    expect(sentMessagesTurn2[0].content).toContain("Mocked System Rules Context");
    expect(sentMessagesTurn2[1].content).toBe("Hello model");
    expect(sentMessagesTurn2[2].content).toBe("Streaming response");
    expect(sentMessagesTurn2[3].content).toBe("How are you?");
  });
});
