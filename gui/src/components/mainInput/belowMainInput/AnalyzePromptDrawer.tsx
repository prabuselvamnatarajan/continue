import {
  ClipboardDocumentCheckIcon,
  ClipboardIcon,
  DocumentMagnifyingGlassIcon,
  CpuChipIcon,
} from "@heroicons/react/24/outline";
import { PromptLog } from "core";
import { useState } from "react";

interface AnalyzePromptDrawerProps {
  promptLog?: PromptLog;
}

export function AnalyzePromptDrawer({ promptLog }: AnalyzePromptDrawerProps) {
  const [copied, setCopied] = useState(false);

  const promptText = promptLog?.prompt || "";
  const charCount = promptText.length;
  const wordCount = promptText.trim()
    ? promptText.trim().split(/\s+/).length
    : 0;

  function handleCopy() {
    if (!promptText) return;
    void navigator.clipboard.writeText(promptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className="border-border/60 bg-vsc-background mt-2.5 overflow-hidden rounded-lg border shadow-md transition-all duration-200"
      data-testid="analyze-prompt-drawer"
    >
      {/* Top Bar */}
      <div className="border-border/40 flex flex-wrap items-center justify-between gap-2 border-b bg-white/5 px-3 py-2 text-xs">
        <div className="flex items-center gap-2 font-medium">
          <DocumentMagnifyingGlassIcon className="text-accent h-4 w-4" />
          <span>AI Prompt Payload</span>
          {promptLog?.modelTitle && (
            <span className="bg-accent/15 text-2xs text-accent flex items-center gap-1 rounded px-2 py-0.5 font-semibold">
              <CpuChipIcon className="h-3 w-3" />
              {promptLog.modelTitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {promptText ? (
            <span className="text-2xs text-vsc-foreground-muted">
              {charCount.toLocaleString()} chars · {wordCount.toLocaleString()}{" "}
              words
            </span>
          ) : null}

          {promptText ? (
            <button
              onClick={handleCopy}
              className="text-2xs flex items-center gap-1 rounded bg-white/10 px-2 py-1 font-medium transition-colors hover:bg-white/20"
              title="Copy full prompt payload"
            >
              {copied ? (
                <>
                  <ClipboardDocumentCheckIcon className="h-3.5 w-3.5 text-green-400" />
                  <span className="text-green-400">Copied</span>
                </>
              ) : (
                <>
                  <ClipboardIcon className="h-3.5 w-3.5" />
                  <span>Copy Payload</span>
                </>
              )}
            </button>
          ) : null}
        </div>
      </div>

      {/* Content Area */}
      <div className="p-3">
        {promptText ? (
          <pre className="border-border/30 text-vsc-foreground selection:bg-accent/30 max-h-96 overflow-y-auto whitespace-pre-wrap break-words rounded border bg-black/20 p-3 font-mono text-xs leading-relaxed">
            {promptText}
          </pre>
        ) : (
          <div className="text-vsc-foreground-muted p-2 text-center text-xs italic">
            Prompt payload log is compiling or not available for this message.
          </div>
        )}
      </div>
    </div>
  );
}
