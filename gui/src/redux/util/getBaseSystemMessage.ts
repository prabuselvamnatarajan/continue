import { ModelDescription, Tool } from "core";
import {
  DEFAULT_AGENT_SYSTEM_MESSAGE,
  DEFAULT_CHAT_SYSTEM_MESSAGE,
  DEFAULT_PLAN_SYSTEM_MESSAGE,
} from "core/llm/defaultSystemMessages";

export const NO_TOOL_WARNING =
  "\n\nTHE USER HAS NOT PROVIDED ANY TOOLS, DO NOT ATTEMPT TO USE ANY TOOLS. STOP AND LET THE USER KNOW THAT THERE ARE NO TOOLS AVAILABLE. The user can provide tools by enabling them in the Tool Policies section of the notch (wrench icon)";

export interface GetBaseSystemMessageOptions {
  /** Assembled tag-based context instructions (defaults + mode + selected tags) */
  contextInstructions?: string;
  /** When true, contextInstructions fully replaces the default mode message */
  useContextInstructionsAsBase?: boolean;
}

export function getBaseSystemMessage(
  messageMode: string,
  model: ModelDescription,
  activeTools?: Tool[],
  options?: GetBaseSystemMessageOptions,
): string {
  let baseMessage: string;

  const hasCustomOverride =
    (messageMode === "agent" && !!model.baseAgentSystemMessage) ||
    (messageMode === "plan" && !!model.basePlanSystemMessage) ||
    (messageMode !== "agent" &&
      messageMode !== "plan" &&
      !!model.baseChatSystemMessage);

  if (messageMode === "agent") {
    baseMessage = model.baseAgentSystemMessage ?? DEFAULT_AGENT_SYSTEM_MESSAGE;
  } else if (messageMode === "plan") {
    baseMessage = model.basePlanSystemMessage ?? DEFAULT_PLAN_SYSTEM_MESSAGE;
  } else {
    baseMessage = model.baseChatSystemMessage ?? DEFAULT_CHAT_SYSTEM_MESSAGE;
  }

  // When context instructions are enabled and there is no custom override,
  // use the assembled instructions as the base system message.
  if (
    options?.useContextInstructionsAsBase &&
    options.contextInstructions &&
    !hasCustomOverride
  ) {
    baseMessage = options.contextInstructions;
  } else if (
    options?.contextInstructions &&
    hasCustomOverride &&
    options.contextInstructions.trim()
  ) {
    // Custom override: append only the dynamic (tag-selected) instructions
    baseMessage = `${baseMessage}\n\n${options.contextInstructions}`;
  } else if (
    options?.contextInstructions &&
    !options.useContextInstructionsAsBase &&
    options.contextInstructions.trim()
  ) {
    baseMessage = `${baseMessage}\n\n${options.contextInstructions}`;
  }

  // Add no-tools warning for agent/plan modes when no tools are available
  if (messageMode !== "chat" && (!activeTools || activeTools.length === 0)) {
    baseMessage += NO_TOOL_WARNING;
  }

  return baseMessage;
}
