import { inferdiHono } from "@inferdi/hono";
import { sql } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from ".";
import type { RootContainer } from "./container";

export function buildApp(root: RootContainer) {
  const app = new Hono<AppEnv>();

  app.use("*", inferdiHono({ container: root, key: "container" }));

  app.get("/", (c) => c.json(["Hello World!x", { env: c.env }]));

  app.get("/_di/health", async (c) => {
    const db = c.var.container.get("db");

    await db.run(sql`select 1`);

    return c.json({ ok: true });
  });

  return app;
}
