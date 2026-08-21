import { createRoute } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import {
  errorSchema,
  listOrdersQuerySchema,
  listOrdersResponseSchema,
} from "../schemas";

const route = createRoute({
  method: "get",
  path: "/",
  tags: ["Orders"],
  summary: "List orders",
  description:
    "Returns a paginated list of the manager's restaurant orders, sorted by status and creation date. Supports filters by customer name, order id and status.",
  operationId: "listOrders",
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  request: {
    query: listOrdersQuerySchema,
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: listOrdersResponseSchema,
        },
      },
      description: "Paginated list of orders.",
    },
    401: {
      description: "Missing or invalid `auth` cookie.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const listOrdersRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const listOrders = c.var.container.get("listOrdersUseCase");

    const query = c.req.valid("query");
    const { restaurantId } = c.var.user;

    const result = await listOrders.execute({
      restaurantId,
      ...query,
    });

    return c.json(result, 200);
  },
});
