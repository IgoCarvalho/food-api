import { Value } from "@sinclair/typebox/value";
import { t } from "elysia";

const envSchema = t.Object({
  DATABASE_URL: t.String({ format: "uri", pattern: "^postgresql://" }),
});

export const env = Value.Parse(envSchema, process.env);
