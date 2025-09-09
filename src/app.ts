import "./telemetry";
import express from "express";
import { config } from "./config";
import { logger } from "./logging";
import { errorHandler } from "./middleware/errorHandler";
import { loggerMiddleware } from "./middleware/loggerMiddleware";
import { mcpServerRouter } from "./routes/mcpServerRouter";
import { healthRouter } from "./routes/healthRouter";

const app = express();
app.use(express.json());
app.use(loggerMiddleware);
app.use(errorHandler);

app.use(healthRouter());
app.use("/mcp", mcpServerRouter());

app.use((_, res) => {
  res.status(404).json({ error: "Not Found" });
});

const server = app.listen(config.PORT, () => {
  logger.info(`Server is running on port ${config.PORT}`);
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
