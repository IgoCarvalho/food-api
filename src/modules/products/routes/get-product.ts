import { createRoute } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import {
  errorSchema,
  getProductResponseSchema,
  productIdParamsSchema,
} from "../schemas";

const route = createRoute({
  method: "get",
  path: "/:productId",
  tags: ["Products"],
  summary: "Get product",
  description: "Returns a single product of the manager's restaurant.",
  operationId: "getProduct",
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  request: {
    params: productIdParamsSchema,
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: getProductResponseSchema,
        },
      },
      description: "Product details.",
    },
    401: {
      description: "Missing or invalid `auth` cookie.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
    404: {
      description: "Product not found.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const getProductRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const getProduct = c.var.container.get("getProductUseCase");

    const { productId } = c.req.valid("param");
    const { restaurantId } = c.var.user;

    const result = await getProduct.execute({ productId, restaurantId });

    return c.json(result, 200);
  },
});
