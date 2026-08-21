import { createRoute } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import { errorSchema, orderIdParamsSchema } from "../schemas";

const route = createRoute({
  method: "patch",
  path: "/:orderId/approve",
  tags: ["Orders"],
  summary: "Approve order",
  description:
    "Approves a pending order of the manager's restaurant, moving it to processing.",
  operationId: "approveOrder",
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  request: {
    params: orderIdParamsSchema,
  },
  responses: {
    204: {
      description: "Order approved.",
    },
    400: {
      description: "You can only approve pending orders.",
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

export const approveOrderRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const approveOrder = c.var.container.get("approveOrderUseCase");

    const { orderId } = c.req.valid("param");
    const { restaurantId } = c.var.user;

    await approveOrder.execute({ orderId, restaurantId });

    return c.body(null, 204);
  },
});
