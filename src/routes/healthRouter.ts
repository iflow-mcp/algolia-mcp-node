import { Router } from 'express';

/**
 * Health check router for liveness and readiness probes.
 */
export function healthRouter() {
  const router = Router();

  // Liveness probe
  router.get('/live', (_req, res) => {
    res.status(204).end();
  });

  // Readiness probe
  router.get('/ready', (_req, res) => {
    res.status(204).end();
  });

  return router;
}
