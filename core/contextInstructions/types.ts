export type ContextInstructionMode = "agent" | "plan" | "chat";

export interface ContextInstructionsConfig {
  enabled?: boolean;
  /** Model title from config.modelsByRole.chat used for tag selection */
  tagSelectorModel?: string;
  tagSelectorMaxTokens?: number;
  tagSelectorTimeoutMs?: number;
  /** Tags to include if the tag selector fails */
  fallbackTags?: string[];
  /** Optional override path for custom instruction .md files */
  instructionsPath?: string | null;
}

export interface InstructionBlock {
  id: string;
  tags: string[];
  default: boolean;
  description: string;
  content: string;
  path: string;
  /** True for modes/* files — resolved by mode, not tag selection */
  isModeBlock: boolean;
}

export interface TagCatalogEntry {
  tag: string;
  description: string;
  blockIds: string[];
}

export interface InstructionRegistry {
  blocks: InstructionBlock[];
  /** Selectable tags (excludes default-only and mode blocks) */
  tagCatalog: TagCatalogEntry[];
  /** Block IDs that are always included */
  defaultBlockIds: string[];
  /** Mode block IDs keyed by mode identifier */
  modeBlockIds: {
    agent: string;
    "plan-initial": string;
    "plan-followup": string;
    chat: string;
  };
}

export interface TagSelectorInput {
  userMessage: string;
  availableTags: TagCatalogEntry[];
  mode: ContextInstructionMode;
}

export interface TagSelectorOutput {
  selectedTags: string[];
  reasoning?: string;
}

export interface AssembleContextInstructionsInput {
  registry: InstructionRegistry;
  mode: ContextInstructionMode;
  isPlanFollowUp: boolean;
  selectedTags: string[];
}

export type TagSelectorLlmFn = (args: {
  prompt: string;
  modelTitle: string;
  maxTokens: number;
}) => Promise<string>;
