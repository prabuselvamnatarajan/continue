import {
  assembleContextInstructions,
  assembleSelectedTagBlocksOnly,
  selectBlockIds,
} from "./assembler";
import {
  buildInstructionRegistry,
  getInstructionRegistry,
  resetInstructionRegistryCache,
} from "./instructionRegistry";
import { resolveModeBlockId } from "./modeInstructions";
import {
  buildTagSelectorPrompt,
  parseTagSelectorResponse,
  selectTagsForMessage,
} from "./tagSelector";

describe("instructionRegistry", () => {
  beforeEach(() => {
    resetInstructionRegistryCache();
  });

  test("loads bundled instruction blocks with defaults and git tags", () => {
    const registry = getInstructionRegistry();

    expect(registry.blocks.length).toBeGreaterThan(10);
    expect(registry.defaultBlockIds.length).toBeGreaterThan(5);
    expect(registry.defaultBlockIds).toContain("default/identity");
    expect(registry.defaultBlockIds).not.toContain("git/commit-safety");

    const tags = registry.tagCatalog.map((t) => t.tag);
    expect(tags).toContain("git");
    expect(tags).toContain("git-commit");
    expect(tags).toContain("git-pr");
    expect(tags).not.toContain("default");
  });

  test("mode blocks are not in the selectable tag catalog", () => {
    const registry = getInstructionRegistry();
    const modeBlocks = registry.blocks.filter((b) => b.isModeBlock);
    expect(modeBlocks.length).toBe(4);

    for (const entry of registry.tagCatalog) {
      for (const blockId of entry.blockIds) {
        expect(blockId.startsWith("modes/")).toBe(false);
      }
    }
  });

  test("buildInstructionRegistry accepts override files", () => {
    const registry = buildInstructionRegistry({
      "custom/extra.md": `---
id: custom/extra
tags: [custom-tag]
default: false
description: Custom override instruction
---

Custom body content.`,
    });

    expect(registry.blocks.some((b) => b.id === "custom/extra")).toBe(true);
    expect(registry.tagCatalog.some((t) => t.tag === "custom-tag")).toBe(true);
  });
});

describe("assembler", () => {
  const registry = buildInstructionRegistry();

  test("always includes default blocks and mode block", () => {
    const ids = selectBlockIds({
      registry,
      mode: "agent",
      isPlanFollowUp: false,
      selectedTags: [],
    });

    expect(ids).toContain("default/identity");
    expect(ids).toContain("modes/agent");
    expect(ids).not.toContain("git/commit-safety");
  });

  test("includes git blocks when git-commit tag is selected", () => {
    const ids = selectBlockIds({
      registry,
      mode: "agent",
      isPlanFollowUp: false,
      selectedTags: ["git-commit"],
    });

    expect(ids).toContain("git/commit-safety");
    expect(ids).toContain("git/commit-workflow");
    expect(ids).not.toContain("git/pull-request-workflow");
  });

  test("plan follow-up uses plan-followup mode block", () => {
    expect(resolveModeBlockId("plan", true)).toBe("modes/plan-followup");
    expect(resolveModeBlockId("plan", false)).toBe("modes/plan-initial");
    expect(resolveModeBlockId("chat", false)).toBe("modes/chat");

    const text = assembleContextInstructions({
      registry,
      mode: "plan",
      isPlanFollowUp: true,
      selectedTags: [],
    });
    expect(text).toContain("Plan mode is still active");
  });

  test("assembleSelectedTagBlocksOnly excludes defaults and mode", () => {
    const text = assembleSelectedTagBlocksOnly(registry, ["git-pr"]);
    expect(text).toContain("creating-pull-requests");
    expect(text).not.toContain("You are an AI coding assistant in Continue");
    expect(text).not.toContain("You are in agent mode");
  });
});

describe("tagSelector", () => {
  const registry = buildInstructionRegistry();

  test("parseTagSelectorResponse filters to available tags", () => {
    const result = parseTagSelectorResponse(
      'Here you go: {"selectedTags": ["git-commit", "unknown-tag"]}',
      registry.tagCatalog,
    );
    expect(result.selectedTags).toEqual(["git-commit"]);
  });

  test("parseTagSelectorResponse returns empty on invalid JSON", () => {
    const result = parseTagSelectorResponse("not json", registry.tagCatalog);
    expect(result.selectedTags).toEqual([]);
  });

  test("buildTagSelectorPrompt includes available tags", () => {
    const prompt = buildTagSelectorPrompt("commit these changes", "agent", [
      {
        tag: "git-commit",
        description: "Creating git commits safely",
        blockIds: ["git/commit-safety"],
      },
    ]);
    expect(prompt).toContain("git-commit");
    expect(prompt).toContain("commit these changes");
  });

  test("selectTagsForMessage uses LLM response", async () => {
    const result = await selectTagsForMessage({
      userMessage: "commit these changes",
      mode: "agent",
      availableTags: registry.tagCatalog,
      config: {
        enabled: true,
        tagSelectorModel: "fast-model",
        tagSelectorMaxTokens: 128,
        tagSelectorTimeoutMs: 2000,
      },
      complete: async () =>
        JSON.stringify({ selectedTags: ["git", "git-commit"] }),
    });

    expect(result.selectedTags).toContain("git-commit");
    expect(result.selectedTags).toContain("git");
  });

  test("selectTagsForMessage falls back on timeout/failure", async () => {
    const result = await selectTagsForMessage({
      userMessage: "commit these changes",
      mode: "agent",
      availableTags: registry.tagCatalog,
      config: {
        enabled: true,
        tagSelectorModel: "fast-model",
        tagSelectorTimeoutMs: 10,
        fallbackTags: ["git"],
      },
      complete: async () => {
        await new Promise((r) => setTimeout(r, 100));
        return JSON.stringify({ selectedTags: ["git-commit"] });
      },
    });

    expect(result.selectedTags).toEqual(["git"]);
  });

  test("selectTagsForMessage without model returns fallback only", async () => {
    const result = await selectTagsForMessage({
      userMessage: "create a PR",
      mode: "agent",
      availableTags: registry.tagCatalog,
      config: {
        enabled: true,
        fallbackTags: ["git-pr"],
      },
      complete: async () => {
        throw new Error("should not be called");
      },
    });

    expect(result.selectedTags).toEqual(["git-pr"]);
  });
});
