import { ToolImpl } from ".";
import { fetchSearchResults } from "../../context/providers/WebContextProvider";
import { getStringArg } from "../parseArgs";

const DEFAULT_WEB_SEARCH_CHAR_LIMIT = 8000;

export const webSearchImpl: ToolImpl = async (args, extras) => {
  const searchTerm = getStringArg(args, "search_term");

  const webResults = await fetchSearchResults(searchTerm, 5, extras.fetch);

  const truncatedResults: string[] = [];

  const processedResults = webResults.map((result, index) => {
    if (result.content.length > DEFAULT_WEB_SEARCH_CHAR_LIMIT) {
      truncatedResults.push(
        result.name || result.description || `Result #${index + 1}`,
      );
      return {
        ...result,
        content: result.content.substring(0, DEFAULT_WEB_SEARCH_CHAR_LIMIT),
      };
    }
    return result;
  });

  if (truncatedResults.length > 0) {
    processedResults.push({
      name: "Truncation warning",
      description: "",
      content: `The content from the following search results was truncated because it exceeded the ${DEFAULT_WEB_SEARCH_CHAR_LIMIT} character limit: ${truncatedResults.join(", ")}.`,
    });
  }

  return processedResults;
};
