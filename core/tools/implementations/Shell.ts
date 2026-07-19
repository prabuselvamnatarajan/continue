import childProcess from "node:child_process";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { ToolImpl } from ".";
import { getStringArg, getOptionalStringArg } from "../parseArgs";
import { ContinueError, ContinueErrorReason } from "../../util/errors";

export function resolveWorkingDirectory(workspaceDirs: string[]): string {
  // Handle vscode-remote://wsl+distro/path URIs (WSL2 remote workspaces)
  const wslWorkspaceDir = workspaceDirs.find((dir) =>
    dir.startsWith("vscode-remote://wsl"),
  );
  if (wslWorkspaceDir) {
    try {
      const url = new URL(wslWorkspaceDir);
      return decodeURIComponent(url.pathname);
    } catch {
      // Fall through to other handlers
    }
  }

  // Handle file:// URIs (local workspaces)
  const fileWorkspaceDir = workspaceDirs.find((dir) =>
    dir.startsWith("file:/"),
  );
  if (fileWorkspaceDir) {
    try {
      return fileURLToPath(fileWorkspaceDir);
    } catch {
      // Fallback for non-platform-specific file URLs (e.g. file:///home/user/project on Windows)
      try {
        const decoded = decodeURIComponent(
          fileWorkspaceDir.replace(/^file:\/\/\/?/, "/"),
        );
        return decoded;
      } catch {}
    }
  }

  // Default to user's home directory with fallbacks
  try {
    return (
      process.env.HOME ||
      process.env.USERPROFILE ||
      process.cwd() ||
      os.tmpdir()
    );
  } catch {
    return "/tmp";
  }
}

function getShellCommand(command: string): { shell: string; args: string[] } {
  if (process.platform === "win32") {
    return {
      shell: "powershell.exe",
      args: ["-NoLogo", "-ExecutionPolicy", "Bypass", "-Command", command],
    };
  } else {
    const userShell = process.env.SHELL || "/bin/bash";
    return { shell: userShell, args: ["-l", "-c", command] };
  }
}

export const shellImpl: ToolImpl = async (args, extras) => {
  const command =
    args?.command ||
    args?.cmd ||
    args?.script ||
    args?.command_line ||
    getStringArg(args, "command");
  const workingDirectory = getOptionalStringArg(args, "working_directory");
  const blockUntilMsRaw = args?.block_until_ms;
  const blockUntilMs =
    typeof blockUntilMsRaw === "number" && !isNaN(blockUntilMsRaw)
      ? blockUntilMsRaw
      : typeof blockUntilMsRaw === "string" &&
          !isNaN(parseInt(blockUntilMsRaw, 10))
        ? parseInt(blockUntilMsRaw, 10)
        : 30000;

  const workspaceDirs = await extras.ide.getWorkspaceDirs();
  const cwd = workingDirectory || resolveWorkingDirectory(workspaceDirs);

  const ideInfo = await extras.ide.getIdeInfo();
  const isLocal = !ideInfo.remoteName || ideInfo.remoteName === "local";

  if (!isLocal) {
    // remote environments run via integrated terminal
    await extras.ide.runCommand(command);
    return [
      {
        name: "Terminal",
        description: "Terminal output (Remote)",
        content: "Command running in remote terminal.",
      },
    ];
  }

  const { shell, args: shellArgs } = getShellCommand(command);

  return new Promise((resolve) => {
    let stdout = "";
    let stderr = "";
    let resolved = false;

    const child = childProcess.spawn(shell, shellArgs, {
      cwd,
      env: process.env,
    });

    const timeout = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        resolve([
          {
            name: "Terminal",
            description: "Background process output",
            content: stdout + "\n" + stderr + "\n[Command moved to background]",
            status: "Command is running in the background...",
          },
        ]);
      }
    }, blockUntilMs);

    child.stdout?.on("data", (data) => {
      stdout += data.toString();
    });

    child.stderr?.on("data", (data) => {
      stderr += data.toString();
    });

    child.on("close", (code) => {
      clearTimeout(timeout);
      if (!resolved) {
        resolved = true;
        resolve([
          {
            name: "Terminal",
            description: "Command execution output",
            content: stdout + "\n" + stderr,
            status:
              code === 0
                ? "Command completed"
                : `Command failed with exit code ${code}`,
          },
        ]);
      }
    });

    child.on("error", (err) => {
      clearTimeout(timeout);
      if (!resolved) {
        resolved = true;
        resolve([
          {
            name: "Terminal",
            description: "Command execution output",
            content: stdout + "\n" + stderr + "\nError: " + err.message,
            status: "Command failed",
          },
        ]);
      }
    });
  });
};
