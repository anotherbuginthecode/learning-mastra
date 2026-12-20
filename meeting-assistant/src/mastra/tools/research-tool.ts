import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import Exa from "exa-js";

function getExaClient() {
  const exaApiKey = process.env.EXA_API_KEY;
  if (!exaApiKey) {
    throw new Error("EXA_API_KEY environment variable is not set.");
  }
  return new Exa(exaApiKey);
}


export const searchWeb = createTool({
  id: "search-web",
  description: "Search the web for information about person, company, or topic.",
  inputSchema: z.object({
    query: z.string().describe("The search query to look up on the web."),
    numResults: z.number().optional().default(5).describe("The number of search results to return."),
  }),
  execute: async ({ query, numResults }) => {
    const exa = getExaClient();
    const results = await exa.search(query, { 
      numResults: numResults,
      contents: {
        text: {
          maxCharacters: 2000
        }
      }
    })
    return results.results.map((result: any) => ({
      id: result.id,
      title: result.title,
      url: result.url,
      text: result.text
    }));
  },
});