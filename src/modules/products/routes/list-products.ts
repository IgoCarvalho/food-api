import { createRoute } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import { errorSchema, listProductsResponseSchema } from "../schemas";

const route = createRoute({
  method: "get",
  path: "/",
  tags: ["Products"],
  summary: "List products",
  description: "Returns all products of the manager's restaurant.",
  operationId: "listProducts",
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  responses: {
    200: {
      content: {
        "application/json": {
          schema: listProductsResponseSchema,
        },
      },
      description: "List of products.",
    },
    401: {
      description: "Missing or invalid `auth` cookie.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const listProductsRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const listProducts = c.var.container.get("listProductsUseCase");

    const { restaurantId } = c.var.user;

    const result = await listProducts.execute({ restaurantId });

    return c.json(result, 200);
  },
});
