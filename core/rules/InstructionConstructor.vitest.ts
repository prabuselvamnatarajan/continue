import { expect, test, vi } from "vitest";
import { InstructionConstructor } from "./InstructionConstructor";
import { IDE, FileType } from "../index.js";

test("constructInstructions parses rules, maps cursor to continue, and dynamically computes system variables", async () => {
  // Mock IDE instance
  const mockIde = {
    getWorkspaceDirs: async () => ["file:///workspace"],
    listDir: async (uri: string): Promise<[string, FileType][]> => {
      if (uri === "file:///workspace") {
        return [["rules", 2 as FileType]];
      }
      if (uri === "file:///workspace/rules") {
        return [
          ["rules.md", 1 as FileType],
          ["user_info.md", 1 as FileType],
          ["timestamp.md", 1 as FileType],
        ];
      }
      return [];
    },
    readFile: async (uri: string): Promise<string> => {
      if (uri === "file:///workspace/rules/rules.md") {
        return "This is Cursor IDE rules file. Use Cursor commands with {{MODEL_TITLE}} ({{MODEL_NAME}}) from {{MODEL_PROVIDER}}.";
      }
      if (uri === "file:///workspace/rules/user_info.md") {
        return `<user_info>
OS Version: {{OS_VERSION}}

Shell: {{SHELL}}

Workspace Path: {{WORKSPACE_PATH}}

Is directory a git repo: {{IS_GIT_REPO}}

Terminals folder: {{TERMINALS_FOLDER}}

Today's date: {{TODAY_DATE}}

Note: Prefer using absolute paths over relative paths as tool call args when possible.
</user_info>`;
      }
      if (uri === "file:///workspace/rules/timestamp.md") {
        return `<timestamp>
{{TIMESTAMP}}
</timestamp>`;
      }
      return "";
    },
    fileExists: async (uri: string): Promise<boolean> => {
      if (uri === "file:///workspace/.git") {
        return true;
      }
      return false;
    },
  } as unknown as IDE;

  const mockModel = {
    title: "Gemini 3.5 Flash",
    model: "gemini-3.5-flash",
    underlyingProviderName: "Google",
  };

  const result = await InstructionConstructor.constructInstructions(
    mockIde,
    mockModel,
  );

  // Check cursor name replacements
  expect(result).not.toContain("Cursor");
  expect(result).not.toContain("cursor");
  expect(result).toContain("Continue");
  expect(result).toContain("continue");

  // Check file merging & model replacements
  expect(result).toContain(
    "This is Continue IDE rules file. Use Continue commands with Gemini 3.5 Flash (gemini-3.5-flash) from Google.",
  );

  // Check dynamic user info resolution
  expect(result).toContain("<user_info>");
  expect(result).toContain("OS Version:");
  expect(result).toContain("Shell:");
  expect(result).toContain("Workspace Path:");
  expect(result).toContain(
    "Is directory a git repo: Yes (potentially incomplete while git repository detection is still warming), currently found at",
  );
  expect(result).toContain("Terminals folder:");
  expect(result).toContain("Today's date:");

  // Assert that template placeholders have been resolved
  expect(result).not.toContain("{{OS_VERSION}}");
  expect(result).not.toContain("{{SHELL}}");
  expect(result).not.toContain("{{WORKSPACE_PATH}}");
  expect(result).not.toContain("{{TERMINALS_FOLDER}}");
  expect(result).not.toContain("{{TODAY_DATE}}");
  expect(result).not.toContain("{{TIMESTAMP}}");
  expect(result).not.toContain("{{IS_GIT_REPO}}");
  expect(result).not.toContain("{{MODEL_TITLE}}");
  expect(result).not.toContain("{{MODEL_NAME}}");
  expect(result).not.toContain("{{MODEL_PROVIDER}}");
});
