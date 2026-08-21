import { createRoute } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import { errorSchema, orderIdParamsSchema } from "../schemas";

const route = createRoute({
  method: "patch",
  path: "/:orderId/cancel",
  tags: ["Orders"],
  summary: "Cancel order",
  description:
    "Cancels a pending or processing order of the manager's restaurant.",
  operationId: "cancelOrder",
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  request: {
    params: orderIdParamsSchema,
  },
  responses: {
    204: {
      description: "Order canceled.",
    },
    400: {
      description: "You can only cancel pending or processing orders.",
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
    const { restaurantId } = c.var.user;

    await cancelOrder.execute({ orderId, restaurantId });

    return c.body(null, 204);
  },
});
