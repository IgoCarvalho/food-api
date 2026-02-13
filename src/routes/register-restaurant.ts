import Elysia, { t } from "elysia";
import { db } from "@/database/client";
import { schema } from "@/database/schema";

const bodySchema = t.Object({
  restaurantName: t.String(),
  managerName: t.String(),
  email: t.String({ format: "email" }),
  phone: t.Optional(t.String()),
});

export const registerRestaurant = new Elysia().post(
  "/restaurants",
  async ({ body, status }) => {
    const { email, managerName, restaurantName, phone } = body;

    const [manager] = await db
      .insert(schema.users)
      .values({
        name: managerName,
        email,
        phone,
        role: "manager",
      })
      .returning({ id: schema.users.id });

    await db.insert(schema.restaurants).values({
      name: restaurantName,
      managerId: manager?.id,
    });

    return status(204);
  },
  {
    body: bodySchema,
  }
);
