import { createRoute } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import {
  errorSchema,
  getOrderDetailsResponseSchema,
  orderIdParamsSchema,
} from "../schemas";

const route = createRoute({
  method: "get",
  path: "/:orderId",
  tags: ["Orders"],
  summary: "Get order details",
  description:
    "Returns the details of a single order of the manager's restaurant, including customer data and order items.",
  operationId: "getOrderDetails",
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  request: {
    params: orderIdParamsSchema,
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: getOrderDetailsResponseSchema,
        },
      },
      description: "Order details.",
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

export const getOrderDetailsRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const getOrderDetails = c.var.container.get("getOrderDetailsUseCase");

    const { orderId } = c.req.valid("param");
    const { restaurantId } = c.var.user;

    const result = await getOrderDetails.execute({ orderId, restaurantId });

    return c.json(result, 200);
  },
});
