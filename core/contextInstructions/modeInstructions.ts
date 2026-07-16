import { getBlockById } from "./instructionRegistry";
import {
  ContextInstructionMode,
  InstructionRegistry,
} from "./types";

/**
 * Resolve which mode instruction block id to use.
 */
export function resolveModeBlockId(
  mode: ContextInstructionMode,
  isPlanFollowUp: boolean,
): string {
  if (mode === "plan") {
    return isPlanFollowUp ? "modes/plan-followup" : "modes/plan-initial";
  }
  if (mode === "chat") {
    return "modes/chat";
  }
  return "modes/agent";
}

/**
 * Get the content of the mode instruction block for the current session state.
 */
export function resolveModeInstructions(
  registry: InstructionRegistry,
  mode: ContextInstructionMode,
  isPlanFollowUp: boolean,
): string {
  const blockId = resolveModeBlockId(mode, isPlanFollowUp);
  const block = getBlockById(registry, blockId);
  return block?.content ?? "";
}

/**
 * Detect whether this is a plan-mode follow-up (prior user message already in history).
 */
export function isPlanFollowUpMessage(
  mode: string,
  historyHasPriorUserMessage: boolean,
): boolean {
  return mode === "plan" && historyHasPriorUserMessage;
}
