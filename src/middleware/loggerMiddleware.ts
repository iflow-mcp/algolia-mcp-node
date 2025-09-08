import morgan from "morgan";

import { logger } from "../logging.ts";

export const loggerMiddleware = morgan(
  function (tokens, req, res) {
    return JSON.stringify({
      label: "api",
      method: tokens.method(req, res),
      url: tokens.url(req, res),
      status: tokens.status(req, res) ?? Number.parseFloat(tokens.status(req, res)!),
      content_length: tokens.res(req, res, "content-length"),
      response_time:
        tokens["response-time"](req, res) ?? Number.parseFloat(tokens["response-time"](req, res)!),
    });
  },
  {
    stream: {
      write: (message) => {
        logger.http("incoming-request", JSON.parse(message));
      },
    },
  },
);
