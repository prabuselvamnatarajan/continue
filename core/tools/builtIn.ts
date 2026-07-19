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

export function normalizeBuiltInToolName(functionName: string): string {
  if (!functionName) return functionName;
  const cleanName = functionName.trim();
  const lowerName = cleanName.toLowerCase().replace(/[^a-z0-9]/g, "");

  const aliasMap: Record<string, BuiltInToolNames> = {
    // Read
    read: BuiltInToolNames.Read,
    readfile: BuiltInToolNames.Read,
    readfilecontent: BuiltInToolNames.Read,
    viewfile: BuiltInToolNames.Read,
    filereader: BuiltInToolNames.Read,
    readfiletool: BuiltInToolNames.Read,
    getfile: BuiltInToolNames.Read,
    fetchfile: BuiltInToolNames.Read,
    readfilerange: BuiltInToolNames.Read,
    openfile: BuiltInToolNames.Read,

    // Write
    write: BuiltInToolNames.Write,
    writefile: BuiltInToolNames.Write,
    createfile: BuiltInToolNames.Write,
    createnewfile: BuiltInToolNames.Write,
    writetofile: BuiltInToolNames.Write,
    writefiletool: BuiltInToolNames.Write,
    writecontent: BuiltInToolNames.Write,

    // Shell
    shell: BuiltInToolNames.Shell,
    runcommand: BuiltInToolNames.Shell,
    terminal: BuiltInToolNames.Shell,
    bash: BuiltInToolNames.Shell,
    exec: BuiltInToolNames.Shell,
    executecommand: BuiltInToolNames.Shell,
    commandline: BuiltInToolNames.Shell,
    cmd: BuiltInToolNames.Shell,
    runterminalcommand: BuiltInToolNames.Shell,

    // Grep
    grep: BuiltInToolNames.Grep,
    grepsearch: BuiltInToolNames.Grep,
    searchfilecontent: BuiltInToolNames.Grep,
    ripgrep: BuiltInToolNames.Grep,
    searchfiles: BuiltInToolNames.Grep,

    // Glob
    glob: BuiltInToolNames.Glob,
    globsearch: BuiltInToolNames.Glob,
    findfiles: BuiltInToolNames.Glob,
    listfiles: BuiltInToolNames.Glob,
    filesearch: BuiltInToolNames.Glob,

    // LS
    ls: BuiltInToolNames.LSTool,
    lstool: BuiltInToolNames.LSTool,
    listdirectory: BuiltInToolNames.LSTool,
    dir: BuiltInToolNames.LSTool,
    listdir: BuiltInToolNames.LSTool,
    viewsubdirectory: BuiltInToolNames.LSTool,

    // Delete
    delete: BuiltInToolNames.Delete,
    deletefile: BuiltInToolNames.Delete,
    removefile: BuiltInToolNames.Delete,
    rm: BuiltInToolNames.Delete,

    // Web Search
    websearch: BuiltInToolNames.WebSearch,
    searchweb: BuiltInToolNames.WebSearch,
    googlesearch: BuiltInToolNames.WebSearch,

    // Web Fetch
    webfetch: BuiltInToolNames.WebFetch,
    fetchurl: BuiltInToolNames.WebFetch,
    readurl: BuiltInToolNames.WebFetch,
    fetchwebpage: BuiltInToolNames.WebFetch,

    // Read Lints
    readlints: BuiltInToolNames.ReadLints,
    getdiagnostics: BuiltInToolNames.ReadLints,
    getlints: BuiltInToolNames.ReadLints,

    // Ask Question
    askquestion: BuiltInToolNames.AskQuestion,
    question: BuiltInToolNames.AskQuestion,

    // Codebase
    codebasetool: BuiltInToolNames.CodebaseTool,
    codebase: BuiltInToolNames.CodebaseTool,
    codebasesearch: BuiltInToolNames.CodebaseTool,
    semanticsearch: BuiltInToolNames.CodebaseTool,
  };

  return aliasMap[lowerName] || cleanName;
}
