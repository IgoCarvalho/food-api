import { eq } from "drizzle-orm";
import Elysia, { t } from "elysia";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { UnauthorizedError } from "@/errors/unauthorized-error";
import { authPlugin } from "@/plugins/auth-plugin";

const bodySchema = t.Object({
  name: t.String(),
  description: t.Optional(t.String()),
});

export const updateProfile = new Elysia().use(authPlugin).put(
  "/profile",
  async ({ getCurrentUser, body, status }) => {
    const { restaurantId } = await getCurrentUser();

    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const { name, description } = body;

    await db
      .update(schema.restaurants)
      .set({
        name,
        description,
      })
      .where(eq(schema.restaurants.id, restaurantId));

    return status(204);
  },
  {
    body: bodySchema,
  }
);
