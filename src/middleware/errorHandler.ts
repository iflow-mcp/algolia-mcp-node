import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { logger } from '../logging.ts';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  logger.error(err.stack);

  if (err instanceof ZodError) {
    res.status(422).json({ errors: err.errors });
    return;
  }

  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
  });
};
