import { BUNDLED_INSTRUCTION_FILES } from "./bundledContent";
import { InstructionBlock } from "./types";

export interface ParsedInstructionFile {
  frontmatter: Record<string, unknown>;
  content: string;
  path: string;
}

/**
 * Parse YAML-like frontmatter for instruction files.
 * Supports simple key: value and key: [a, b] forms used by our instruction .md files.
 */
export function parseInstructionFrontmatter(content: string): {
  frontmatter: Record<string, unknown>;
  markdown: string;
} {
  const normalized = content.replace(/\r\n/g, "\n");
  const parts = normalized.split(/^---\s*$/m);

  if (parts.length < 3) {
    return { frontmatter: {}, markdown: normalized };
  }

  const frontmatterStr = parts[1];
  const markdown = parts.slice(2).join("---").trim();
  const frontmatter: Record<string, unknown> = {};

  for (const line of frontmatterStr.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) {
      continue;
    }
    const key = trimmed.slice(0, colonIdx).trim();
    let rawValue = trimmed.slice(colonIdx + 1).trim();

    if (rawValue.startsWith("[") && rawValue.endsWith("]")) {
      const inner = rawValue.slice(1, -1).trim();
      frontmatter[key] = inner
        ? inner.split(",").map((s) => s.trim().replace(/^["']|["']$/g, ""))
        : [];
      continue;
    }

    if (rawValue === "true") {
      frontmatter[key] = true;
      continue;
    }
    if (rawValue === "false") {
      frontmatter[key] = false;
      continue;
    }

    frontmatter[key] = rawValue.replace(/^["']|["']$/g, "");
  }

  return { frontmatter, markdown };
}

/**
 * Parse a single instruction markdown file (frontmatter + body).
 */
export function parseInstructionFile(
  path: string,
  raw: string,
): ParsedInstructionFile {
  const { frontmatter, markdown } = parseInstructionFrontmatter(raw);
  return {
    frontmatter,
    content: markdown.trim(),
    path,
  };
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((v): v is string => typeof v === "string");
  }
  if (typeof value === "string") {
    return [value];
  }
  return [];
}

/**
 * Convert a parsed instruction file into an InstructionBlock.
 */
export function toInstructionBlock(
  parsed: ParsedInstructionFile,
): InstructionBlock {
  const { frontmatter, content, path } = parsed;
  const id =
    typeof frontmatter.id === "string"
      ? frontmatter.id
      : path.replace(/\.md$/, "");
  const tags = asStringArray(frontmatter.tags);
  const isDefault =
    frontmatter.default === true ||
    frontmatter.default === "true" ||
    tags.includes("default");
  const description =
    typeof frontmatter.description === "string" ? frontmatter.description : "";
  const isModeBlock = path.startsWith("modes/") || id.startsWith("modes/");

  return {
    id,
    tags,
    default: isDefault,
    description,
    content,
    path,
    isModeBlock,
  };
}

/**
 * Load all bundled instruction files as InstructionBlocks.
 * Optionally merge files from an override map (e.g. custom instructionsPath).
 */
export function loadInstructionBlocks(
  overrideFiles?: Record<string, string>,
): InstructionBlock[] {
  const files = { ...BUNDLED_INSTRUCTION_FILES, ...overrideFiles };
  const blocks: InstructionBlock[] = [];

  for (const [path, raw] of Object.entries(files).sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    const parsed = parseInstructionFile(path, raw);
    blocks.push(toInstructionBlock(parsed));
  }

  return blocks;
}
