import { config } from "./config";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { algoliasearch } from "algoliasearch";

import { registerGetAlgoliaSearchSingleIndexTool } from "./tools/search/getAlgoliaSearchSingleIndexTool";
import { registerGetAlgoliaTopSearchesTool } from "./tools/analytics/getAlgoliaTopSearchesTool";
import type { Region } from "./tools/toolConfig";

/**
 * Creates a Model Context Protocol (MCP) server
 */
export function createAlgoliaMcpServer(appId: string, apiKey: string, region: Region): McpServer {
  const mcpServer = new McpServer({
    name: "algolia-mcp",
    version: config.VERSION,
  });

  const algoliaApi = algoliasearch(appId, apiKey);
  algoliaApi.addAlgoliaAgent("algolia-mcp-server", config.VERSION);

  const toolConfig = { mcpServer, algoliaApi, region };

  registerGetAlgoliaSearchSingleIndexTool(toolConfig);
  registerGetAlgoliaTopSearchesTool(toolConfig);

  return mcpServer;
}
