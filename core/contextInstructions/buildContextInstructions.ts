import {
  assembleContextInstructions,
  assembleSelectedTagBlocksOnly,
} from "./assembler";
import { getInstructionRegistry } from "./instructionRegistry";
import { selectTagsForMessage } from "./tagSelector";
import {
  ContextInstructionMode,
  ContextInstructionsConfig,
  InstructionRegistry,
  TagSelectorLlmFn,
  TagSelectorOutput,
} from "./types";

export interface BuildContextInstructionsForMessageArgs {
  userMessage: string;
  mode: ContextInstructionMode;
  isPlanFollowUp: boolean;
  config: ContextInstructionsConfig;
  complete: TagSelectorLlmFn;
  registry?: InstructionRegistry;
  /** When true, only return tag-selected blocks (skip defaults + mode) */
  selectedTagsOnly?: boolean;
}

export interface BuildContextInstructionsForMessageResult {
  instructions: string;
  selectedTags: string[];
  tagSelectorOutput: TagSelectorOutput;
}

/**
 * Select tags for the user message and assemble the full instruction context.
 */
export async function buildContextInstructionsForMessage(
  args: BuildContextInstructionsForMessageArgs,
): Promise<BuildContextInstructionsForMessageResult> {
  const registry = args.registry ?? getInstructionRegistry();
  const tagSelectorOutput = await selectTagsForMessage({
    userMessage: args.userMessage,
    mode: args.mode,
    availableTags: registry.tagCatalog,
    config: args.config,
    complete: args.complete,
  });

  const instructions = args.selectedTagsOnly
    ? assembleSelectedTagBlocksOnly(registry, tagSelectorOutput.selectedTags)
    : assembleContextInstructions({
        registry,
        mode: args.mode,
        isPlanFollowUp: args.isPlanFollowUp,
        selectedTags: tagSelectorOutput.selectedTags,
      });

  return {
    instructions,
    selectedTags: tagSelectorOutput.selectedTags,
    tagSelectorOutput,
  };
}
