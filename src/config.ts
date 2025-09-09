import { cleanEnv, port, str } from "envalid";

export const config = cleanEnv(process.env, {
  PORT: port({ devDefault: 8099 }),
  LOG_LEVEL: str({ default: "debug" }),
  VERSION: str({ default: "1.0.0" }),
});
