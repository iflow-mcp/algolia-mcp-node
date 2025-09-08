import { cleanEnv, port, str } from "envalid";

export const config = cleanEnv(process.env, {
  port: port({ devDefault: 8099 }),
  logLevel: str({ default: "debug" }),
  version: str({ default: "1.0.0" }),
});
