import { resolveModeBlockId } from "./modeInstructions";
import {
  AssembleContextInstructionsInput,
  InstructionRegistry,
} from "./types";

/**
 * Collect block IDs to include: defaults + mode + tag matches.
 */
export function selectBlockIds(
  input: AssembleContextInstructionsInput,
): string[] {
  const { registry, mode, isPlanFollowUp, selectedTags } = input;
  const blockIds = new Set<string>();

  for (const id of registry.defaultBlockIds) {
    blockIds.add(id);
  }

  blockIds.add(resolveModeBlockId(mode, isPlanFollowUp));

  const selected = new Set(selectedTags);
  for (const block of registry.blocks) {
    if (block.isModeBlock) {
      continue;
    }
    if (block.tags.some((t) => selected.has(t))) {
      blockIds.add(block.id);
    }
  }

  // Preserve registry load order
  return registry.blocks
    .filter((b) => blockIds.has(b.id))
    .map((b) => b.id);
}

/**
 * Join selected instruction blocks into a single context string.
 */
export function joinInstructionBlocks(
  blockIds: string[],
  registry: InstructionRegistry,
): string {
  const byId = new Map(registry.blocks.map((b) => [b.id, b]));
  const parts: string[] = [];

  for (const id of blockIds) {
    const block = byId.get(id);
    if (block?.content.trim()) {
      parts.push(block.content.trim());
    }
  }

  return parts.join("\n\n");
}

/**
 * Assemble the full context instructions string for a user message.
 */
export function assembleContextInstructions(
  input: AssembleContextInstructionsInput,
): string {
  const blockIds = selectBlockIds(input);
  return joinInstructionBlocks(blockIds, input.registry);
}

/**
 * Assemble only blocks that match selected tags (excludes defaults and mode).
 * Used when appending dynamic instructions onto a custom base system message.
 */
export function assembleSelectedTagBlocksOnly(
  registry: InstructionRegistry,
  selectedTags: string[],
): string {
  if (selectedTags.length === 0) {
    return "";
  }
  const selected = new Set(selectedTags);
  const blockIds = registry.blocks
    .filter(
      (b) =>
        !b.isModeBlock &&
        !b.default &&
        b.tags.some((t) => selected.has(t)),
    )
    .map((b) => b.id);
  return joinInstructionBlocks(blockIds, registry);
}
