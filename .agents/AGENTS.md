# Workspace Agent Rules

These rules govern how AI agents and developers should implement and test features within the Continue codebase.

## 1. Rule/Instruction Testing in Debug Mode

When debugging or testing features that construct/inject rules or instructions (e.g., `InstructionConstructor`):

- **Workspace Dependency**: The extension host debugger by default launches with `manual-testing-sandbox` as the workspace folder (defined in `.vscode/launch.json`).
- **Environment Mirroring**: To ensure that the debug environment behaves identically to production, do not hardcode absolute repository paths or fallback to workspace-external directories. Instead, place any test rules in the sandbox workspace at `manual-testing-sandbox/rules` (or `manual-testing-sandbox/@rules`).
- **Syncing Assets**: Ensure that changes to default rules in the repository (`rules/`) are mirrored to `manual-testing-sandbox/rules` when testing in debug mode.
