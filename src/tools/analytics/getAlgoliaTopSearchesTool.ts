import { z } from "zod";

import { runTextToolCall } from "../runToolCall.ts";

import type { ToolRegisterConfig } from "../toolConfig.ts";

/**
 * Registers a tool to execute a search on a single Algolia index.
 */
export function registerGetAlgoliaTopSearchesTool(config: ToolRegisterConfig) {
  const { mcpServer, algoliaApi, region } = config;
  const analyticsClient = algoliaApi.initAnalytics({ region });

  mcpServer.registerTool(
    "algolia-analytics-topSearches",
    {
      title: "Algolia Top Searches for an Index",
      description:
        "Returns the most popular searches. For each search, it also includes the average number of hits.",
      inputSchema: {
        index: z.string().describe("Index name to make search"),
        clickAnalytics: z
          .boolean()
          .optional()
          .default(false)
          .describe(
            "Whether to include metrics related to click and conversion events in the response.",
          ),
        direction: z
          .enum(["asc", "desc"])
          .optional()
          .default("asc")
          .describe("Sorting direction of the results: ascending (asc) or descending (desc)."),
        startDate: z
          .string()
          .optional()
          .describe("Start date of the period to analyze, in YYYY-MM-DD format."),
        endDate: z
          .string()
          .optional()
          .describe("End date of the period to analyze, in YYYY-MM-DD format."),
        limit: z
          .number()
          .optional()
          .default(10)
          .describe("Number of items to return (maximum: 1000, default: 10)"),
        offset: z.number().optional().default(0).describe("Position of the first item to return."),
        orderBy: z
          .enum(["searchCount", "averageClickPosition", "clickThroughRate", "conversionRate"])
          .optional()
          .default("searchCount")
          .describe(
            "Attribute by which to order the response items. If the clickAnalytics parameter is false, only searchCount is available.",
          ),
        revenueAnalytics: z
          .boolean()
          .optional()
          .default(false)
          .describe("Whether to include metrics related to revenue events in the response."),
        tags: z
          .string()
          .optional()
          .describe(
            "Tags by which to segment the analytics. You can combine multiple tags with OR and AND. Tags must be URL-encoded. Example: tags=device:mobile%20phone",
          ),
      },
    },
    async ({ index, ...optionalParams }) => {
      return runTextToolCall(() =>
        analyticsClient.getTopSearches({
          index,
          ...optionalParams,
        }),
      );
    },
  );
}
