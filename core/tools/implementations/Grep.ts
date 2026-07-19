import { ToolImpl } from ".";
import { ContinueError, ContinueErrorReason } from "../../util/errors";
import { formatGrepSearchResults } from "../../util/grepSearch";
import { prepareQueryForRipgrep } from "../../util/regexValidator";
import { getStringArg } from "../parseArgs";

const DEFAULT_GREP_SEARCH_RESULTS_LIMIT = 100;
const DEFAULT_GREP_SEARCH_CHAR_LIMIT = 7500;

export const grepImpl: ToolImpl = async (args, extras) => {
  const pattern =
    args?.pattern ||
    args?.query ||
    args?.search_term ||
    getStringArg(args, "pattern");

  const { query } = prepareQueryForRipgrep(pattern);

  let results: string;
  try {
    results = await extras.ide.getSearchResults(
      query,
      DEFAULT_GREP_SEARCH_RESULTS_LIMIT,
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new ContinueError(
      ContinueErrorReason.SearchExecutionFailed,
      errorMessage,
    );
  }

  const { formatted } = formatGrepSearchResults(
    results,
    DEFAULT_GREP_SEARCH_CHAR_LIMIT,
  );

  return [
    {
      name: "Search results",
      description: `Grep results for pattern: ${pattern}`,
      content: formatted,
    },
  ];
};
