import { ToolCallDelta } from "../../..";
import { createDelta } from "../systemToolUtils";
import { ToolCallParseState } from "../types";

/*
  Efficiently applies chunks to a tool call state as they come in
  Expects chunks to be broken so that new lines and codeblocks are alone
  For now, this parser collects entire arg before
  This is because support for JSON booleans is tricky otherwise
*/
export function handleToolCallBuffer(
  chunk: string,
  state: ToolCallParseState,
): ToolCallDelta | undefined {
  // Add chunks
  const lineIndex = state.currentLineIndex;
  if (!state.lineChunks[lineIndex]) {
    state.lineChunks[lineIndex] = [];
  }
  state.lineChunks[lineIndex].push(chunk);

  const isNewLine = chunk === "\n";
  if (isNewLine) {
    state.currentLineIndex++;
  }

  const line = state.lineChunks[lineIndex].join("");

  switch (lineIndex) {
    // The first line will be skipped (e.g. ```tool\n)
    case 0:
      // non-standard start sequences will sometimes include stuff in the tool_name line
      const splitBuffer = line.split("\n");
      if (splitBuffer[0]) {
        state.lineChunks[0] = [splitBuffer[0], "\n"];
      }
      if (splitBuffer[1]) {
        state.lineChunks[1] = [splitBuffer[1]];
      }

      state.currentLineIndex = 1;
    // Tool name line - process once line 2 is reached
    case 1:
      const hasEndTag = /<\/tool_call>|<\/tool_use>|<\/function>|```/i.test(
        line,
      );
      if (
        isNewLine ||
        hasEndTag ||
        line.includes("BEGIN_ARG") ||
        line.includes("tool_name:")
      ) {
        let name = "";
        const nameMatch =
          line.match(/(?:tool_?name:|select:)\s*([a-zA-Z0-9_-]+)/i) ||
          line.match(/<function=([a-zA-Z0-9_-]+)/i) ||
          line.match(/^([a-zA-Z0-9_-]+)\s*\(/i);

        if (nameMatch) {
          name = nameMatch[1].trim();
        } else {
          name = (line.split(/tool_?name:|select:/i)[1] ?? "")
            .trim()
            .split(/[\s\(\:]/)[0];
        }

        if (!name) {
          throw new Error("Invalid tool name");
        }

        // Check if arguments are inline in function call syntax: e.g. Glob(glob_pattern="**/*.py")
        const funcArgMatch = line.match(
          /^[a-zA-Z0-9_-]+\s*\(([\s\S]*)\)\s*(?:<\/tool_call>|<\/tool_use>)?$/,
        );
        if (funcArgMatch) {
          const rawArgs = funcArgMatch[1].trim();
          let parsedArgsObj: Record<string, any> = {};
          if (rawArgs.startsWith("{") && rawArgs.endsWith("}")) {
            try {
              parsedArgsObj = JSON.parse(rawArgs);
            } catch (e) {}
          } else if (rawArgs) {
            const kvRegex =
              /([a-zA-Z0-9_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s,]+))/g;
            let m;
            while ((m = kvRegex.exec(rawArgs)) !== null) {
              const k = m[1];
              const v = m[2] ?? m[3] ?? m[4];
              parsedArgsObj[k] = v;
            }
          }
          state.done = true;
          return createDelta(
            name,
            JSON.stringify(parsedArgsObj),
            state.toolCallId,
          );
        }

        return createDelta(name, "", state.toolCallId);
      }
      return;
    default:
      if (state.isWithinArgStart) {
        if (isNewLine || line.includes("END_ARG")) {
          const argNameMatch = line.match(/begin_?arg:\s*([a-zA-Z0-9_-]+)/i);
          const argName = argNameMatch
            ? argNameMatch[1].trim()
            : (line.split(/begin_?arg:/i)[1] ?? "").trim();
          if (!argName) {
            throw new Error("Invalid begin arg line");
          }
          state.currentArgName = argName;
          state.isWithinArgStart = false;
          const argPrefix = state.processedArgNames.size === 0 ? "{" : ",";

          const inlineMatch = line.match(
            /begin_?arg:\s*[a-zA-Z0-9_-]+\s+([\s\S]*?)\s*end_?arg/i,
          );
          if (inlineMatch) {
            let val: any = inlineMatch[1].trim();
            state.processedArgNames.add(argName);
            state.currentArgName = undefined;
            try {
              if (val.startsWith("[") || val.startsWith("{")) {
                val = JSON.parse(val);
              } else if (!isNaN(Number(val)) && val !== "") {
                val = JSON.parse(val);
              } else if (val === "true" || val === "false") {
                val = JSON.parse(val);
              }
            } catch (e) {}

            const stringifiedVal = JSON.stringify(val);
            return createDelta(
              "",
              `${argPrefix}"${argName}":${stringifiedVal}`,
              state.toolCallId,
            );
          }

          return createDelta("", `${argPrefix}"${argName}":`, state.toolCallId);
        }
      } else if (state.currentArgName) {
        if (isNewLine || line.includes("END_ARG")) {
          const isEndArgTag = line.match(/end_?arg/i);
          if (isEndArgTag) {
            let trimmedValue = state.currentArgChunks.join("").trim();
            trimmedValue = trimmedValue.replace(/end_?arg$/i, "").trim();
            state.currentArgChunks.length = 0;
            state.processedArgNames.add(state.currentArgName);
            state.currentArgName = undefined;

            try {
              if (
                trimmedValue.startsWith("[") ||
                trimmedValue.startsWith("{")
              ) {
                trimmedValue = trimmedValue.replace(
                  /"((?:\\[\s\S]|[^"\\])*?)"/g,
                  (match) => {
                    const content = match.slice(1, -1);
                    return (
                      '"' +
                      content
                        .replace(/([^\\])\n/g, "$1\\n")
                        .replace(/^\n/g, "\\n") +
                      '"'
                    );
                  },
                );
              }
              const parsed = JSON.parse(trimmedValue);
              const stringifiedArg = JSON.stringify(parsed);
              return createDelta("", stringifiedArg, state.toolCallId);
            } catch (e) {
              const stringifiedArg = JSON.stringify(trimmedValue);
              return createDelta("", stringifiedArg, state.toolCallId);
            }
          } else {
            state.currentArgChunks.push(line);
          }
        }
      } else {
        const inlineMatch = line.match(
          /begin_?arg:\s*([a-zA-Z0-9_-]+)\s+([\s\S]*?)\s*end_?arg/i,
        );
        if (inlineMatch) {
          const argName = inlineMatch[1].trim();
          let val: any = inlineMatch[2].trim();
          const argPrefix = state.processedArgNames.size === 0 ? "{" : ",";
          state.processedArgNames.add(argName);
          try {
            if (val.startsWith("[") || val.startsWith("{")) {
              val = JSON.parse(val);
            } else if (!isNaN(Number(val)) && val !== "") {
              val = JSON.parse(val);
            } else if (val === "true" || val === "false") {
              val = JSON.parse(val);
            }
          } catch (e) {}

          const stringifiedVal = JSON.stringify(val);

          if (
            line.includes("</tool_use>") ||
            line.includes("</tool_call>") ||
            line.includes("</function>")
          ) {
            state.done = true;
            return createDelta(
              "",
              `${argPrefix}"${argName}":${stringifiedVal}}`,
              state.toolCallId,
            );
          }

          return createDelta(
            "",
            `${argPrefix}"${argName}":${stringifiedVal}`,
            state.toolCallId,
          );
        }

        // Check for entry into arg
        const isBeginArgLine = line.match(/begin_?arg:/i);
        if (isBeginArgLine) {
          state.isWithinArgStart = true;
        }

        // Check for exit
        const isExitTag =
          line === "```" ||
          line.includes("</tool_use>") ||
          line.includes("</tool_call>") ||
          line.includes("</function>");
        if (isExitTag || isNewLine) {
          if (isExitTag || line.includes("```")) {
            state.done = true;
            if (state.processedArgNames.size > 0) {
              return createDelta("", "}", state.toolCallId);
            }
          }
        }
      }
  }
}
