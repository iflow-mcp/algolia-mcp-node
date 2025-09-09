import request from "supertest";
import { describe, expect, it } from "vitest";

import app from "../../app";

describe("Health Endpoints", () => {
  it("/live should return status ok", async () => {
    const res = await request(app).get("/live");
    expect(res.status).toBe(204);
  });

  it("/ready should return status ok", async () => {
    const res = await request(app).get("/ready");
    expect(res.status).toBe(204);
  });
});
