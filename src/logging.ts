import { OpenTelemetryTransportV3 } from '@opentelemetry/winston-transport';
import { createLogger, format, transports } from 'winston';

import { config } from './config.ts';

export const logger = createLogger({
  level: config.isDevelopment ? config.logLevel : 'info',
  format: format.combine(format.timestamp(), format.json()),
  transports: [new transports.Console(), new OpenTelemetryTransportV3()],
});
