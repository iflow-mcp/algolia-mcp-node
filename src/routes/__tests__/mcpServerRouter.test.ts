import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import * as StreamableHttpMock from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { JSONRPCError } from "@modelcontextprotocol/sdk/types.js";
import { ErrorCode } from "@modelcontextprotocol/sdk/types.js";
import type { Response } from "express";
import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createAlgoliaMcpServer } from "../../mcpServer";
import { mcpServerRouter } from "../mcpServerRouter";

vi.mock("@modelcontextprotocol/sdk/server/streamableHttp.js", () => {
  const mockHandleRequest = vi.fn();
  const MockTransport = vi.fn().mockImplementation(() => ({ handleRequest: mockHandleRequest }));
  return {
    StreamableHTTPServerTransport: MockTransport,
    mockHandleRequest,
    MockTransport,
  };
});
const { mockHandleRequest, MockTransport } = StreamableHttpMock as unknown as {
  mockHandleRequest: ReturnType<typeof vi.fn>;
  MockTransport: ReturnType<typeof vi.fn>;
};

vi.mock("../../mcpServer", () => ({
  createAlgoliaMcpServer: vi.fn(),
}));

const mockConnect = vi.fn();
const mockMcpServer: McpServer = { connect: mockConnect } as unknown as McpServer;

const app = express();
app.use(express.json());
app.use("/", mcpServerRouter());

describe("mcpServerRouter", () => {
  beforeEach(() => {
    mockConnect.mockReset();
    mockHandleRequest.mockReset();
    MockTransport.mockClear();

    mockConnect.mockResolvedValue(undefined);
    mockHandleRequest.mockImplementation((_req, res: Response) => {
      res.status(200).end();
    });

    (createAlgoliaMcpServer as unknown as ReturnType<typeof vi.fn>).mockReturnValue(mockMcpServer);
  });

  it("returns 400 if app ID & api key are missing", async () => {
    const res = await request(app).post("/").send({});
    expect(res.status).toBe(400);
    const body = res.body as JSONRPCError;
    expect(body.error.code).toBe(ErrorCode.InvalidRequest);
  });

  it("returns 405 for non-POST methods", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(405);
    expect(res.text).toContain("Method not allowed");
  });

  it("calls createAlgoliaMcpServer, mcpServer.connect and transport.handleRequest on valid POST", async () => {
    const res = await request(app).post("/").set("authorization", "Bearer appId:apiKey");

    expect(createAlgoliaMcpServer).toHaveBeenCalledWith("appId", "apiKey", "us");
    expect(mockConnect).toHaveBeenCalled();
    expect(mockHandleRequest).toHaveBeenCalled();
    expect(res.status).not.toBe(400);
  });
});
