import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { Algoliasearch } from "algoliasearch";

export type Region = "us" | "de";

/**
 * Configuration to register tools with the Model Context Protocol (MCP) server.
 */
export interface ToolRegisterConfig {
  mcpServer: McpServer;
  algoliaApi: Algoliasearch;
  region?: Region;
}
