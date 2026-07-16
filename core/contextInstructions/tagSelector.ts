import {
  ContextInstructionMode,
  ContextInstructionsConfig,
  TagCatalogEntry,
  TagSelectorLlmFn,
  TagSelectorOutput,
} from "./types";

const TAG_SELECTOR_SYSTEM = `You are a context tag selector. Given a user message and a list of available instruction tags, return ONLY the tags whose instructions would help the AI respond effectively.

Rules:
- Return ONLY valid JSON: { "selectedTags": ["tag1", "tag2"] }
- Select zero or more tags
- Do not invent tags that are not in the available list
- Prefer specific tags (e.g. git-commit) over general (e.g. git) when the message is specific
- If the message is unrelated to any tag, return { "selectedTags": [] }`;

export function buildTagSelectorPrompt(
  userMessage: string,
  mode: ContextInstructionMode,
  availableTags: TagCatalogEntry[],
): string {
  const tagList = availableTags
    .map((t) => `- ${t.tag}: ${t.description}`)
    .join("\n");

  return `${TAG_SELECTOR_SYSTEM}

User message: ${JSON.stringify(userMessage)}
Current mode: ${mode}

Available tags:
${tagList || "(none)"}

Respond with JSON only.`;
}

export function parseTagSelectorResponse(
  raw: string,
  availableTags: TagCatalogEntry[],
): TagSelectorOutput {
  const allowed = new Set(availableTags.map((t) => t.tag));
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return { selectedTags: [] };
  }

  try {
    const parsed = JSON.parse(jsonMatch[0]) as {
      selectedTags?: unknown;
      reasoning?: unknown;
    };
    const selectedTags = Array.isArray(parsed.selectedTags)
      ? parsed.selectedTags.filter(
          (t): t is string => typeof t === "string" && allowed.has(t),
        )
      : [];
    const reasoning =
      typeof parsed.reasoning === "string" ? parsed.reasoning : undefined;
    return { selectedTags, reasoning };
  } catch {
    return { selectedTags: [] };
  }
}

export interface SelectTagsForMessageArgs {
  userMessage: string;
  mode: ContextInstructionMode;
  availableTags: TagCatalogEntry[];
  config: ContextInstructionsConfig;
  /** LLM completion function (injected for testability) */
  complete: TagSelectorLlmFn;
}

/**
 * Call a lightweight LLM to select relevant instruction tags for the user message.
 * On failure/timeout, returns config.fallbackTags (filtered to available tags).
 */
export async function selectTagsForMessage(
  args: SelectTagsForMessageArgs,
): Promise<TagSelectorOutput> {
  const {
    userMessage,
    mode,
    availableTags,
    config,
    complete,
  } = args;

  if (availableTags.length === 0) {
    return { selectedTags: [] };
  }

  const modelTitle = config.tagSelectorModel;
  if (!modelTitle) {
    return {
      selectedTags: filterFallbackTags(config.fallbackTags, availableTags),
    };
  }

  const prompt = buildTagSelectorPrompt(userMessage, mode, availableTags);
  const maxTokens = config.tagSelectorMaxTokens ?? 256;
  const timeoutMs = config.tagSelectorTimeoutMs ?? 3000;

  try {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const raw = await Promise.race([
      complete({ prompt, modelTitle, maxTokens }).finally(() => {
        if (timeoutId !== undefined) {
          clearTimeout(timeoutId);
        }
      }),
      new Promise<never>((_, reject) => {
        timeoutId = setTimeout(
          () => reject(new Error("Tag selector timed out")),
          timeoutMs,
        );
      }),
    ]);
    return parseTagSelectorResponse(raw, availableTags);
  } catch {
    return {
      selectedTags: filterFallbackTags(config.fallbackTags, availableTags),
    };
  }
}

function filterFallbackTags(
  fallbackTags: string[] | undefined,
  availableTags: TagCatalogEntry[],
): string[] {
  if (!fallbackTags?.length) {
    return [];
  }
  const allowed = new Set(availableTags.map((t) => t.tag));
  return fallbackTags.filter((t) => allowed.has(t));
}
