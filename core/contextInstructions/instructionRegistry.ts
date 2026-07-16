import { loadInstructionBlocks } from "./loader";
import {
  InstructionBlock,
  InstructionRegistry,
  TagCatalogEntry,
} from "./types";

const MODE_BLOCK_IDS = {
  agent: "modes/agent",
  "plan-initial": "modes/plan-initial",
  "plan-followup": "modes/plan-followup",
  chat: "modes/chat",
} as const;

/**
 * Build a tag catalog from non-default, non-mode blocks.
 * The tag "default" is excluded (already always applied).
 */
export function buildTagCatalog(blocks: InstructionBlock[]): TagCatalogEntry[] {
  const byTag = new Map<string, { descriptions: string[]; blockIds: string[] }>();

  for (const block of blocks) {
    if (block.isModeBlock || block.default) {
      continue;
    }
    for (const tag of block.tags) {
      if (tag === "default") {
        continue;
      }
      let entry = byTag.get(tag);
      if (!entry) {
        entry = { descriptions: [], blockIds: [] };
        byTag.set(tag, entry);
      }
      if (!entry.blockIds.includes(block.id)) {
        entry.blockIds.push(block.id);
      }
      if (block.description && !entry.descriptions.includes(block.description)) {
        entry.descriptions.push(block.description);
      }
    }
  }

  return Array.from(byTag.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([tag, { descriptions, blockIds }]) => ({
      tag,
      description: descriptions.join("; ") || tag,
      blockIds,
    }));
}

/**
 * Build an InstructionRegistry from bundled (and optional override) instruction files.
 */
export function buildInstructionRegistry(
  overrideFiles?: Record<string, string>,
): InstructionRegistry {
  const blocks = loadInstructionBlocks(overrideFiles);
  const defaultBlockIds = blocks
    .filter((b) => b.default && !b.isModeBlock)
    .map((b) => b.id);
  const tagCatalog = buildTagCatalog(blocks);

  return {
    blocks,
    tagCatalog,
    defaultBlockIds,
    modeBlockIds: { ...MODE_BLOCK_IDS },
  };
}

let cachedRegistry: InstructionRegistry | null = null;

/**
 * Get the singleton bundled instruction registry (cached).
 */
export function getInstructionRegistry(): InstructionRegistry {
  if (!cachedRegistry) {
    cachedRegistry = buildInstructionRegistry();
  }
  return cachedRegistry;
}

/**
 * Reset the cached registry (for tests).
 */
export function resetInstructionRegistryCache(): void {
  cachedRegistry = null;
}

/**
 * Find a block by id.
 */
export function getBlockById(
  registry: InstructionRegistry,
  id: string,
): InstructionBlock | undefined {
  return registry.blocks.find((b) => b.id === id);
}
