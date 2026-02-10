import { Elysia } from "elysia";
import { db } from "@/database/client";

const app = new Elysia()
  .get("/", async () => {
    const restaurantsWithManager = await db.query.restaurants.findMany({
      with: {
        manager: true,
      },
    });

    return { restaurantsWithManager };
  })
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
