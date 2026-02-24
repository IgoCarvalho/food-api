import { and, eq } from "drizzle-orm";
import Elysia, { t } from "elysia";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { UnauthorizedError } from "@/errors/unauthorized-error";
import { authPlugin } from "@/plugins/auth-plugin";

const paramsSchema = t.Object({
  orderId: t.String(),
});

export const cancelOrder = new Elysia().use(authPlugin).patch(
  "/orders/:orderId/cancel",
  async ({ getCurrentUser, params, status }) => {
    const { orderId } = params;
    const { restaurantId } = await getCurrentUser();

    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const order = await db.query.orders.findFirst({
      where: (fields, { eq, and }) =>
        and(eq(fields.id, orderId), eq(fields.restaurantId, restaurantId)),
    });

    if (!order) {
      return status(404, "Order not found.");
    }

    const cancellableStatuses = ["pending", "processing"];

    if (!cancellableStatuses.includes(order.status)) {
      return status(400, "You can only cancel orders after dispatch.");
    }

    await db
      .update(schema.orders)
      .set({
        status: "canceled",
      })
      .where(
        and(
          eq(schema.orders.id, orderId),
          eq(schema.orders.restaurantId, restaurantId)
        )
      );
  },
  {
    params: paramsSchema,
  }
);
