import { fetchwithRequestOptions } from "@continuedev/fetch";
import { ChatMessage, IDE, PromptLog } from "..";
import { ConfigHandler } from "../config/ConfigHandler";
import { FromCoreProtocol, ToCoreProtocol } from "../protocol";
import { IMessenger, Message } from "../protocol/messenger";

import { TTS } from "../util/tts";
import { InstructionConstructor } from "../rules/InstructionConstructor";

export async function* llmStreamChat(
  configHandler: ConfigHandler,
  abortController: AbortController,
  msg: Message<ToCoreProtocol["llm/streamChat"][0]>,
  ide: IDE,
  messenger: IMessenger<ToCoreProtocol, FromCoreProtocol>,
): AsyncGenerator<ChatMessage, PromptLog> {
  const { config } = await configHandler.loadConfig();
  if (!config) {
    throw new Error("Config not loaded");
  }

  // Stop TTS on new StreamChat
  if (config.experimental?.readResponseTTS) {
    void TTS.kill();
  }

  const {
    legacySlashCommandData,
    completionOptions,
    messages,
    messageOptions,
  } = msg.data;

  const model = config.selectedModelByRole.chat;

  // Load and inject dynamic rules/instructions into the latest user message
  const rulesContext = await InstructionConstructor.constructInstructions(
    ide,
    model,
  );
  console.log(
    "[llmStreamChat] rulesContext length:",
    rulesContext ? rulesContext.length : 0,
  );
  if (rulesContext) {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    console.log("[llmStreamChat] lastUserMsg found:", !!lastUserMsg);
    if (lastUserMsg) {
      console.log(
        "[llmStreamChat] lastUserMsg.content type:",
        typeof lastUserMsg.content,
      );
      if (typeof lastUserMsg.content === "string") {
        if (!lastUserMsg.content.includes(rulesContext)) {
          lastUserMsg.content = `${rulesContext}\n\n${lastUserMsg.content}`;
          console.log(
            "[llmStreamChat] Injected rules into string content. New length:",
            lastUserMsg.content.length,
          );
        } else {
          console.log(
            "[llmStreamChat] Rules already present in string content.",
          );
        }
      } else if (Array.isArray(lastUserMsg.content)) {
        const textPart = lastUserMsg.content.find(
          (part) => part.type === "text",
        );
        if (textPart && typeof textPart.text === "string") {
          if (!textPart.text.includes(rulesContext)) {
            textPart.text = `${rulesContext}\n\n${textPart.text}`;
            console.log(
              "[llmStreamChat] Injected rules into array textPart. New length:",
              textPart.text.length,
            );
          } else {
            console.log(
              "[llmStreamChat] Rules already present in array textPart.",
            );
          }
        } else {
          lastUserMsg.content.unshift({ type: "text", text: rulesContext });
          console.log("[llmStreamChat] Prepended text block to array content.");
        }
      }
    }
  }

  if (!model) {
    throw new Error("No chat model selected");
  }

  // Log to return in case of error
  const errorPromptLog = {
    modelTitle: model?.title ?? model?.model,
    modelProvider: model?.underlyingProviderName ?? "unknown",
    completion: "",
    prompt: "",
    completionOptions: {
      ...msg.data.completionOptions,
      model: model?.model,
    },
  };

  try {
    if (legacySlashCommandData) {
      const { command, contextItems, historyIndex, input, selectedCode } =
        legacySlashCommandData;
      const slashCommand = config.slashCommands?.find(
        (sc) => sc.name === command.name,
      );
      if (!slashCommand) {
        throw new Error(`Unknown slash command ${command.name}`);
      }
      if (!slashCommand.run) {
        console.error(
          `Slash command ${command.name} (${command.source}) has no run function`,
        );
        throw new Error(`Slash command not found`);
      }

      const gen = slashCommand.run({
        input,
        history: messages,
        llm: model,
        contextItems,
        params: command.params,
        ide,
        addContextItem: (item) => {
          void messenger.request("addContextItem", {
            item,
            historyIndex,
          });
        },
        selectedCode,
        config,
        fetch: (url, init) =>
          fetchwithRequestOptions(
            url,
            {
              ...init,
              signal: abortController.signal,
            },
            model.requestOptions,
          ),
        completionOptions,
        abortController,
      });
      let next = await gen.next();
      while (!next.done) {
        if (abortController.signal.aborted) {
          next = await gen.return(errorPromptLog);
          break;
        }
        if (next.value) {
          yield {
            role: "assistant",
            content: next.value,
          };
        }
        next = await gen.next();
      }
      if (!next.done) {
        throw new Error("Will never happen");
      }

      return next.value;
    } else {
      const gen = model.streamChat(
        messages,
        abortController.signal,
        completionOptions,
        messageOptions,
      );
      let next = await gen.next();
      while (!next.done) {
        if (abortController.signal.aborted) {
          next = await gen.return(errorPromptLog);
          break;
        }

        const chunk = next.value;

        yield chunk;
        next = await gen.next();
      }
      if (config.experimental?.readResponseTTS && "completion" in next.value) {
        void TTS.read(next.value?.completion);
      }

      if (!next.done) {
        throw new Error("Will never happen");
      }

      return next.value;
    }
  } catch (error) {
    // Moved error handling that was here to GUI, keeping try/catch for clean diff
    throw error;
  }
}
