export enum BuiltInToolNames {
  Read = "Read",
  Write = "Write",
  Shell = "Shell",
  Grep = "Grep",
  Glob = "Glob",
  Delete = "Delete",
  WebSearch = "WebSearch",
  WebFetch = "WebFetch",
  GenerateImage = "GenerateImage",
  ReadLints = "ReadLints",
  EditNotebook = "EditNotebook",
  TodoWrite = "TodoWrite",
  StrReplace = "StrReplace",
  AskQuestion = "AskQuestion",
  Task = "Task",
  Await = "Await",
  GetMcpTools = "GetMcpTools",
  FetchMcpResource = "FetchMcpResource",
  SwitchMode = "SwitchMode",
  CallMcpTool = "CallMcpTool",

  EditExistingFile = "edit_existing_file",
  MultiEdit = "multi_edit",
  ReadCurrentlyOpenFile = "read_currently_open_file",
  LSTool = "ls",
  CreateRuleBlock = "create_rule_block",
  RequestRule = "request_rule",
  CodebaseTool = "codebase",
  ReadSkill = "read_skill",
  ViewDiff = "view_diff",

  // excluded from allTools for now
  ViewRepoMap = "view_repo_map",
  ViewSubdirectory = "view_subdirectory",
}

export const BUILT_IN_GROUP_NAME = "Built-In";

export const CLIENT_TOOLS_IMPLS = [
  BuiltInToolNames.EditExistingFile,
  BuiltInToolNames.StrReplace,
  BuiltInToolNames.MultiEdit,
  BuiltInToolNames.AskQuestion,
  BuiltInToolNames.SwitchMode,
];
