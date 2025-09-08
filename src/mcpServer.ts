import { config } from "./config.ts";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { algoliasearch } from "algoliasearch";

import { registerGetAlgoliaSearchSingleIndexTool } from "./tools/search/getAlgoliaSearchSingleIndexTool.ts";
import { registerGetAlgoliaTopSearchesTool } from "./tools/analytics/getAlgoliaTopSearchesTool.ts";
import type { Region } from "./tools/toolConfig.ts";

/**
 * Creates a Model Context Protocol (MCP) server
 */
export function createAlgoliaMcpServer(appId: string, apiKey: string, region: Region): McpServer {
  const mcpServer = new McpServer({
    name: "algolia-mcp",
    version: config.version,
  });

  const algoliaApi = algoliasearch(appId, apiKey);
  algoliaApi.addAlgoliaAgent("algolia-mcp-server", config.version);

  const toolConfig = { mcpServer, algoliaApi, region };

  registerGetAlgoliaSearchSingleIndexTool(toolConfig);
  registerGetAlgoliaTopSearchesTool(toolConfig);

  return mcpServer;
}
