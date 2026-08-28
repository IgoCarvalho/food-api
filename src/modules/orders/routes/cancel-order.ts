import { createRoute } from "@hono/zod-openapi";
import { requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import { errorSchema, orderIdParamsSchema } from "../schemas";

const route = createRoute({
  method: "patch",
  path: "/:orderId/cancel",
  tags: ["Orders"],
  summary: "Cancel order",
  description:
    "Managers cancel a pending or processing order of their restaurant; customers cancel their own pending order.",
  operationId: "cancelOrder",
  middleware: [requireAuth] as const,
  security: [{ CookieAuth: [] }],
  request: {
    params: orderIdParamsSchema,
  },
  responses: {
    204: {
      description: "Order canceled.",
    },
    400: {
      description: "The order cannot be canceled in its current status.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
    404: {
      description: "Order not found.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
    401: {
      description: "Missing or invalid `auth` cookie.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const cancelOrderRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const cancelOrder = c.var.container.get("cancelOrderUseCase");

    const { orderId } = c.req.valid("param");
    const { userId, restaurantId } = c.var.user;

    await cancelOrder.execute({ orderId, userId, restaurantId });

    return c.body(null, 204);
  },
});
