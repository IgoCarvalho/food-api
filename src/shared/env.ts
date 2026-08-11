import { z } from "@hono/zod-openapi";

const envSchema = z.object({
  JWT_SECRET_KEY: z.string(),
  JWT_SECRET_KEYs: z.number(),
});

export type Env = z.infer<typeof envSchema>;

export function readConfig(env: unknown) {
  const data = envSchema.parse(env);
  return data;
}
