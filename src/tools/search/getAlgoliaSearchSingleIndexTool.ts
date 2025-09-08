import { z } from "zod";
import { runTextToolCall } from "../runToolCall.ts";

import type { ToolRegisterConfig } from "../toolConfig.ts";

/**
 * Registers a tool to execute a search on a single Algolia index.
 */
export function registerGetAlgoliaSearchSingleIndexTool(config: ToolRegisterConfig) {
  const { mcpServer, algoliaApi } = config;
  mcpServer.registerTool(
    "algolia-search-searchSingleIndex",
    {
      title: "Algolia Search Single Index",
      description:
        "Searches a single index and returns matching search results (hits). Display the Algolia results exactly as returned. Do not filter, reorder, or summarize the hits. This method lets you retrieve up to 1,000 hits. If you need more increase the paginatedLimitedTo query parameter setting.",
      inputSchema: {
        indexName: z.string().describe("Index name to make search"),
        query: z
          .string()
          .describe(
            "Search query to execute. Always include all the results returned, don't filter them out, nor reorder them.",
          ),
        attributesToRetrieve: z
          .array(z.string())
          .optional()
          .default(["*"])
          .describe(
            "List of attributes to retrieve. If not specified, all attributes are returned. If user specifies something to return, leverage this setting to ensure minimal payload.",
          ),
        restrictSearchableAttributes: z
          .array(z.string())
          .optional()
          .default([])
          .describe(
            "List of attributes to restrict the search to. If user specifies something to restrict search on, leverage this setting to ensure better relevancy.",
          ),
        ruleContexts: z
          .array(z.string())
          .optional()
          .default([])
          .describe(
            "List of custom tags to pass with a search query in Algolia to control which Rules should apply in that specific context. When this parameter is set, don't check results relevancy and display them in the same order as the hits array.",
          ),
        page: z
          .number()
          .optional()
          .default(0)
          .describe(
            "Specify the page to retrieve. Algolia uses the page and hitsPerPage parameters to control how search results are displayed (minimum: 0, default: 0)",
          ),
        hitsPerPage: z
          .number()
          .optional()
          .default(5)
          .describe("Number of hits per page. (minimum: 1, maximum: 1000, default: 5)"),
        filters: z.string().optional().default("").describe(`
          Filter to apply to the search query. Filter the query with numeric, facet, or tag filters.
          Algolia supports the following operators, which must be in capital letters:
            - OR: must match any of the combined conditions
            - AND: must match all the combined conditions
            - NOT: negates a filter

          Use parentheses ( and ) to combine several OR conditions. These rules apply:
            - Don’t group ANDs within ORs. For example, A OR (B AND C) OR (D AND E) isn’t supported.
            - Don’t use parentheses with top-level AND combinations. For example, (A AND (B OR C)) isn’t supported. (But A AND (B OR C) is supported)
            - Don’t use parentheses to negate a group of expressions. For example, NOT (filter1 OR filter2) isn’t supported.

          The following examples are valid combinations of filter expressions:
            - A AND (B OR C)
            - (A OR B) AND C
            - A AND (B OR C) AND (D OR E)
            - A AND B AND (C OR D) AND (E OR F)
            - (A OR B) AND (C OR D) AND E

          Filter combinations can be created using SQL-style boolean logic, including AND, OR, and parentheses for grouping.
          `),
      },
    },
    async ({ indexName, query, ...optionalParams }) => {
      return runTextToolCall(() =>
        algoliaApi.search({
          requests: [
            {
              indexName,
              query,
              ...optionalParams,
              // Default values for not exposed parameters:
              attributesToHighlight: [],
              responseFields: ["hits", "nbHits", "page", "nbPages", "hitsPerPage", "facets"],
            },
          ],
        }),
      );
    },
  );
}
