import { createRoute } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import { errorSchema, orderIdParamsSchema } from "../schemas";

const route = createRoute({
  method: "patch",
  path: "/:orderId/dispatch",
  tags: ["Orders"],
  summary: "Dispatch order",
  description:
    "Dispatches a processing order of the manager's restaurant, moving it to delivering.",
  operationId: "dispatchOrder",
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  request: {
    params: orderIdParamsSchema,
  },
  responses: {
    204: {
      description: "Order dispatched.",
    },
    400: {
      description: "You can only dispatch orders that are being processed.",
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

export const dispatchOrderRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const dispatchOrder = c.var.container.get("dispatchOrderUseCase");

    const { orderId } = c.req.valid("param");
    const { restaurantId } = c.var.user;

    await dispatchOrder.execute({ orderId, restaurantId });

    return c.body(null, 204);
  },
});
