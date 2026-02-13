import { Value } from "@sinclair/typebox/value";
import { t } from "elysia";

const envSchema = t.Object({
  DATABASE_URL: t.String({ format: "uri", pattern: "^postgresql://" }),
  API_BASE_URL: t.String({ format: "uri" }),
  AUTH_REDIRECT_URL: t.String({ format: "uri" }),
  JWT_SECRET_KEY: t.String(),
});

export const env = Value.Parse(envSchema, process.env);
