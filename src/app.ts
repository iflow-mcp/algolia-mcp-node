import "./telemetry.ts";
import express from "express";
import { config } from "./config.ts";
import { logger } from "./logging.ts";
import { errorHandler } from "./middleware/errorHandler.ts";
import { loggerMiddleware } from "./middleware/loggerMiddleware.ts";
import { mcpServerRouter } from "./routes/mcpServerRouter.ts";

const app = express();
app.use(express.json());
app.use(loggerMiddleware);
app.use(errorHandler);

app.use("/mcp", mcpServerRouter());

app.use((_, res) => {
  res.status(404).json({ error: "Not Found" });
});

const server = app.listen(config.port, () => {
  logger.info(`Server is running on port ${config.port}`);
});

server.on("error", (err) => {
  logger.error(`Server encountered an error: ${err.message}`, { error: err });
});

["SIGTERM", "SIGINT"].forEach((signal) => {
  process.on(signal, () => {
    try {
      server.close();
      server.closeAllConnections();
    } catch (err) {
      logger.error("Error closing server connections:", err);
    }
  });
});

export default app;
