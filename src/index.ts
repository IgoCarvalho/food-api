import { Elysia } from "elysia";
import { db } from "@/database/client";

const app = new Elysia()
  .get("/", async () => {
    await db.execute("SELECT 1");

    return "Hello Elysia";
  })
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
