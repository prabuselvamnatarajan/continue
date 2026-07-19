import { ToolImpl } from ".";
import { resolveInputPath } from "../../util/pathResolver";

export const readLintsImpl: ToolImpl = async (args, extras) => {
  const paths = args.paths as string[] | undefined;

  let problems: any[] = [];
  if (paths && paths.length > 0) {
    for (const p of paths) {
      const resolved = await resolveInputPath(extras.ide, p);
      if (resolved) {
        const fileProblems = await extras.ide.getProblems(resolved.uri);
        problems.push(...fileProblems);
      }
    }
  } else {
    // Get all problems in the workspace
    problems = await extras.ide.getProblems();
  }

  const content =
    problems.length > 0
      ? problems
          .map(
            (prob) =>
              `[${prob.type}] ${prob.filepath}:${prob.range.start.line + 1} - ${prob.message}`,
          )
          .join("\n")
      : "No linter errors found.";

  return [
    {
      name: "Workspace Lints",
      description: "Diagnostics from the IDE linter",
      content,
    },
  ];
};
