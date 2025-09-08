/**
 * Executes a call and returns a standardized `ToolTextResponse`.
 */
export async function runTextToolCall(call: () => Promise<unknown>): Promise<ToolTextResponse> {
  try {
    const response = await call();
    const data = JSON.stringify(response);
    return serializeTextResponse(data);
  } catch (err) {
    return serializeTextError(err as Error);
  }
}

type ToolTextResponse = {
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
};

function serializeTextResponse(data: string): ToolTextResponse {
  return {
    content: [{ type: "text", text: data }],
  };
}

function serializeTextError(error: Error): ToolTextResponse {
  return {
    content: [{ type: "text", text: `Error: ${error.message}` }],
    isError: true,
  };
}
