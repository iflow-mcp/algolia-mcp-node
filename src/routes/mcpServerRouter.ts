import { Router } from "express";
import { ErrorCode } from "@modelcontextprotocol/sdk/types.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createAlgoliaMcpServer } from "../mcpServer.ts";
import type { Region } from "../tools/toolConfig.ts";

/**
 * Extracts appId and apiKey from the Authorization header.
 * Expected format: "Bearer <appId>:<apiKey>"
 */
function parseBearerAuth(header?: string): { appId?: string; apiKey?: string } {
  const bearerPrefix = "Bearer ";
  if (!header?.startsWith(bearerPrefix)) return {};
  const token = header.replace(bearerPrefix, "").trim();
  const [appId, apiKey] = token.split(":");
  return appId && apiKey ? { appId, apiKey } : {};
}

/**
 * Parses and validates the "region" query parameter.
 * Returns a value of type Region, defaults to "us".
 */
function parseRegion(regionParam: unknown): Region {
  if (regionParam === "us" || regionParam === "de") {
    return regionParam;
  }
  return "us";
}

/**
 * Router for handling MCP server requests.
 */
export function mcpServerRouter(): Router {
  const router = Router();

  /** Main entry – RPC stream */
  router.post("/", async (req, res) => {
    const { appId, apiKey } = parseBearerAuth(req.headers["authorization"] as string);

    if (!appId || !apiKey) {
      res.status(400).json({
        jsonrpc: "2.0",
        error: {
          code: ErrorCode.InvalidRequest,
          message: "Missing or invalid app id or api key header",
        },
        id: null,
      });
      return;
    }

    const region = parseRegion(req.query.region);

    const mcpServer = createAlgoliaMcpServer(appId, apiKey, region);
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    await mcpServer.connect(transport);
    await transport.handleRequest(req, res, req.body);
  });

  /** 405 for everything else */
  router.all("/", (_req, res) => {
    res.status(405).json({
      jsonrpc: "2.0",
      error: { code: ErrorCode.ConnectionClosed, message: "Method not allowed." },
      id: null,
    });
  });

  return router;
}
