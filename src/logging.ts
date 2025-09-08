import { OpenTelemetryTransportV3 } from "@opentelemetry/winston-transport";
import { createLogger, format, transports } from "winston";

import { config } from "./config";

export const logger = createLogger({
  level: config.isDevelopment ? config.LOG_LEVEL : "info",
  format: format.combine(format.timestamp(), format.json()),
  transports: [new transports.Console(), new OpenTelemetryTransportV3()],
});
