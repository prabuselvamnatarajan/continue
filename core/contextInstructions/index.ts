export {
  assembleContextInstructions,
  assembleSelectedTagBlocksOnly,
  joinInstructionBlocks,
  selectBlockIds,
} from "./assembler";
export { buildContextInstructionsForMessage } from "./buildContextInstructions";
export {
  buildInstructionRegistry,
  buildTagCatalog,
  getBlockById,
  getInstructionRegistry,
  resetInstructionRegistryCache,
} from "./instructionRegistry";
export {
  loadInstructionBlocks,
  parseInstructionFile,
  toInstructionBlock,
} from "./loader";
export {
  isPlanFollowUpMessage,
  resolveModeBlockId,
  resolveModeInstructions,
} from "./modeInstructions";
export {
  buildTagSelectorPrompt,
  parseTagSelectorResponse,
  selectTagsForMessage,
} from "./tagSelector";
export type {
  AssembleContextInstructionsInput,
  ContextInstructionMode,
  ContextInstructionsConfig,
  InstructionBlock,
  InstructionRegistry,
  TagCatalogEntry,
  TagSelectorInput,
  TagSelectorLlmFn,
  TagSelectorOutput,
} from "./types";
