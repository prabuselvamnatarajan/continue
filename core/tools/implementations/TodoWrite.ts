import { ToolImpl } from ".";
import { getBooleanArg } from "../parseArgs";

interface TodoItem {
  id: string;
  content: string;
  status: "pending" | "in_progress" | "completed" | "cancelled";
}

export const todoWriteImpl: ToolImpl = async (args, extras) => {
  const merge = getBooleanArg(args, "merge") ?? false;
  const newTodos = (args.todos as TodoItem[]) || [];

  const workspaceDirs = await extras.ide.getWorkspaceDirs();
  const fileUri = workspaceDirs[0]
    ? `${workspaceDirs[0]}/.continue/todos.json`
    : "file:///.continue/todos.json";

  let todos: TodoItem[] = [];

  if (merge) {
    try {
      const existing = await extras.ide.readFile(fileUri);
      todos = JSON.parse(existing) as TodoItem[];
    } catch (e) {
      // Use empty list if file doesn't exist
    }

    // Merge new todos
    for (const newTodo of newTodos) {
      const idx = todos.findIndex((t) => t.id === newTodo.id);
      if (idx !== -1) {
        todos[idx] = { ...todos[idx], ...newTodo };
      } else {
        todos.push(newTodo);
      }
    }
  } else {
    todos = newTodos;
  }

  await extras.ide.writeFile(fileUri, JSON.stringify(todos, null, 2));

  return [
    {
      name: "Todo List",
      description: "Structured task list for the session",
      content: JSON.stringify(todos, null, 2),
      uri: {
        type: "file",
        value: fileUri,
      },
    },
  ];
};
