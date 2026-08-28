import { createRoute } from "@hono/zod-openapi";
import { requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import { errorSchema, myOrdersResponseSchema } from "../schemas";

const route = createRoute({
  method: "get",
  path: "/my",
  tags: ["Orders"],
  summary: "List my orders",
  description:
    "Returns the orders created by the authenticated customer, sorted by creation date (most recent first).",
  operationId: "listMyOrders",
  middleware: [requireAuth] as const,
  security: [{ CookieAuth: [] }],
  responses: {
    200: {
      content: {
        "application/json": {
          schema: myOrdersResponseSchema,
        },
      },
      description: "List of the customer's orders.",
    },
    401: {
      description: "Missing or invalid `auth` cookie.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const listMyOrdersRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const listMyOrders = c.var.container.get("listMyOrdersUseCase");

    const { userId } = c.var.user;

    const result = await listMyOrders.execute({ userId });

    return c.json(result, 200);
  },
});
