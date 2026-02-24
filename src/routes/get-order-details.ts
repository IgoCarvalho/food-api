import Elysia, { t } from "elysia";
import { db } from "@/database/client";
import { UnauthorizedError } from "@/errors/unauthorized-error";
import { authPlugin } from "@/plugins/auth-plugin";

const paramsSchema = t.Object({
  orderId: t.String(),
});

export const getOrderDetails = new Elysia().use(authPlugin).get(
  "/orders/:orderId",
  async ({ getCurrentUser, params, status }) => {
    const { orderId } = params;

    const { restaurantId } = await getCurrentUser();

    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const order = await db.query.orders.findFirst({
      where: (fields, { eq, and }) =>
        and(eq(fields.id, orderId), eq(fields.restaurantId, restaurantId)),
      columns: {
        id: true,
        status: true,
        totalInCents: true,
        createdAt: true,
      },
      with: {
        customer: {
          columns: {
            name: true,
            phone: true,
            email: true,
          },
        },
        orderItems: {
          columns: {
            id: true,
            priceInCents: true,
            quantity: true,
          },
          with: {
            product: {
              columns: {
                name: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return status(404, { message: "Order not found" });
    }

    return { order };
  },
  {
    params: paramsSchema,
  }
);
