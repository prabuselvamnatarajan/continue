import * as os from "os";
import * as path from "path";
import { fileURLToPath } from "url";
import { IDE, FileType } from "../index.js";
import { joinPathsToUri } from "../util/uri.js";

export class InstructionConstructor {
  static async constructInstructions(ide: IDE, model?: any): Promise<string> {
    try {
      const workspaces = await ide.getWorkspaceDirs();
      console.log("[InstructionConstructor] workspaces:", workspaces);
      let rulesDirUri: string | undefined;

      for (const workspace of workspaces) {
        let entries: [string, FileType][];
        try {
          entries = await ide.listDir(workspace);
          console.log(
            `[InstructionConstructor] entries in workspace ${workspace}:`,
            entries,
          );
        } catch (err) {
          console.error(
            `[InstructionConstructor] failed to list workspace ${workspace}:`,
            err,
          );
          continue;
        }
        const hasRules = entries.some(
          ([name, type]) => name === "rules" && type === (2 as FileType), // FileType.Directory
        );
        const hasAtRules = entries.some(
          ([name, type]) => name === "@rules" && type === (2 as FileType),
        );

        if (hasRules) {
          rulesDirUri = joinPathsToUri(workspace, "rules");
          break;
        } else if (hasAtRules) {
          rulesDirUri = joinPathsToUri(workspace, "@rules");
          break;
        }
      }

      console.log(
        "[InstructionConstructor] rulesDirUri resolved:",
        rulesDirUri,
      );
      if (!rulesDirUri) {
        return "";
      }

      const fileEntries = await ide.listDir(rulesDirUri);
      console.log(
        "[InstructionConstructor] fileEntries in rulesDir:",
        fileEntries,
      );
      const mdFiles = fileEntries
        .filter(
          ([name, type]) => type === (1 as FileType) && name.endsWith(".md"),
        ) // FileType.File
        .map(([name]) => name)
        .sort(); // consistent ordering
      console.log("[InstructionConstructor] filtered mdFiles:", mdFiles);

      let combinedRules = "";

      for (const file of mdFiles) {
        const fileUri = joinPathsToUri(rulesDirUri, file);
        try {
          const content = await ide.readFile(fileUri);
          combinedRules += content + "\n\n";
        } catch (e) {
          console.error(`Failed to read rule file ${file}:`, e);
        }
      }

      // Replace Cursor with Continue preserving case
      combinedRules = combinedRules
        .replace(/cursor/g, "continue")
        .replace(/Cursor/g, "Continue")
        .replace(/CURSOR/g, "CONTINUE");

      // Resolve system variables dynamically
      // OS version
      const osPlatform = os.platform();
      const osRelease = os.release();
      let osName: string = osPlatform;
      if (osPlatform === "win32") {
        osName = "windows";
      } else if (osPlatform === "darwin") {
        osName = "macos";
      }
      const osVersion = `${osName} ${osRelease}`;

      // Shell
      let shell = "bash";
      if (osPlatform === "win32") {
        shell = process.env.SHELL || process.env.COMSPEC || "powershell";
      } else {
        shell = process.env.SHELL || "bash";
      }
      shell = shell.split(/[\\/]/).pop() || shell;

      // Workspace Path
      let workspacePath = workspaces[0] || "";
      if (workspacePath.startsWith("file://")) {
        try {
          workspacePath = fileURLToPath(workspacePath);
        } catch (e) {
          // ignore
        }
      }
      workspacePath = workspacePath.replace(/\\/g, "/");

      // Terminals folder path
      const home = os.homedir();
      const safeWorkspaceName = workspacePath
        .replace(/^https?:\/\//, "")
        .replace(/[^a-zA-Z0-9]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
      const terminalsFolder = path
        .join(home, ".continue", "projects", safeWorkspaceName, "terminals")
        .replace(/\\/g, "/");

      // Is git repo
      const firstWorkspaceUri = workspaces[0] || "";
      const gitDirUri = joinPathsToUri(firstWorkspaceUri, ".git");
      let hasGit = false;
      try {
        hasGit = await ide.fileExists(gitDirUri);
      } catch {}
      const isGitRepoStr = hasGit
        ? `Yes (potentially incomplete while git repository detection is still warming), currently found at ${workspacePath}`
        : `No`;

      // Date & Time
      const date = new Date();
      const weekdays = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      const todayDate = `${weekdays[date.getDay()]} ${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;

      // Timestamp
      const formattedTimestamp = date.toLocaleString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
      const offsetMinutes = -date.getTimezoneOffset();
      const offsetSign = offsetMinutes >= 0 ? "+" : "-";
      const offsetHours = Math.floor(Math.abs(offsetMinutes) / 60);
      const offsetMinsRemaining = Math.abs(offsetMinutes) % 60;
      const offsetStr = `UTC${offsetSign}${offsetHours}:${offsetMinsRemaining.toString().padStart(2, "0")}`;
      const timestampStr = `${formattedTimestamp} (${offsetStr})`;

      // Resolve runtime variables for placeholders
      const sessionId = "4b7e0f";
      const serverEndpoint = `http://127.0.0.1:7305/ingest/19ad6874-8474-460d-870b-18cea64a4d5b`;
      const logPath = `${workspacePath}/.continue/debug-${sessionId}.log`;
      const agentTranscriptsFolder = path
        .join(terminalsFolder, "..", "agent-transcripts")
        .replace(/\\/g, "/");

      const modelTitle = model?.title || "Continue";
      const modelName = model?.model || "continue";
      const modelProvider =
        model?.underlyingProviderName || model?.providerName || "Continue";

      // Replace placeholders in all rule files
      combinedRules = combinedRules
        .replace(/\{\{LOG_PATH\}\}/g, logPath)
        .replace(/\{\{SERVER_ENDPOINT\}\}/g, serverEndpoint)
        .replace(/\{\{SESSION_ID\}\}/g, sessionId)
        .replace(/\{\{WORKSPACE_PATH\}\}/g, workspacePath)
        .replace(/\{\{AGENT_TRANSCRIPTS_FOLDER\}\}/g, agentTranscriptsFolder)
        .replace(/\{\{TERMINALS_FOLDER\}\}/g, terminalsFolder)
        .replace(/\{\{HOME_DIR\}\}/g, home)
        .replace(/\{\{OS_VERSION\}\}/g, osVersion)
        .replace(/\{\{SHELL\}\}/g, shell)
        .replace(/\{\{TODAY_DATE\}\}/g, todayDate)
        .replace(/\{\{TIMESTAMP\}\}/g, timestampStr)
        .replace(/\{\{IS_GIT_REPO\}\}/g, isGitRepoStr)
        .replace(/\{\{MODEL_TITLE\}\}/g, modelTitle)
        .replace(/\{\{MODEL_NAME\}\}/g, modelName)
        .replace(/\{\{MODEL_PROVIDER\}\}/g, modelProvider);

      // Dynamic replacements for user_info block and timestamp block
      const userInfoRegex = /<user_info>[\s\S]*?<\/user_info>/gi;
      const dynamicUserInfo = `<user_info>
OS Version: ${osVersion}

Shell: ${shell}

Workspace Path: ${workspacePath}

Is directory a git repo: ${isGitRepoStr}

Terminals folder: ${terminalsFolder}

Today's date: ${todayDate}

Note: Prefer absolute paths over relative paths as tool call args when possible.
</user_info>`;

      combinedRules = combinedRules.replace(userInfoRegex, dynamicUserInfo);

      const timestampRegex = /<timestamp>[\s\S]*?<\/timestamp>/gi;
      const dynamicTimestamp = `<timestamp>
${timestampStr}
</timestamp>`;

      combinedRules = combinedRules.replace(timestampRegex, dynamicTimestamp);

      console.log(
        `[InstructionConstructor] constructed rules length: ${combinedRules.length}`,
      );
      return combinedRules;
    } catch (err) {
      console.error("Error in InstructionConstructor:", err);
      return "";
    }
  }
}
