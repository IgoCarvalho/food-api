import { createRoute } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import { errorSchema, orderIdParamsSchema } from "../schemas";

const route = createRoute({
  method: "patch",
  path: "/:orderId/deliver",
  tags: ["Orders"],
  summary: "Deliver order",
  description:
    "Marks a delivering order of the manager's restaurant as delivered.",
  operationId: "deliverOrder",
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  request: {
    params: orderIdParamsSchema,
  },
  responses: {
    204: {
      description: "Order delivered.",
    },
    400: {
      description: "You can only deliver orders that are being delivered.",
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

export const deliverOrderRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const deliverOrder = c.var.container.get("deliverOrderUseCase");

    const { orderId } = c.req.valid("param");
    const { restaurantId } = c.var.user;

    await deliverOrder.execute({ orderId, restaurantId });

    return c.body(null, 204);
  },
});
