import { createRoute } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import { errorSchema, productIdParamsSchema } from "../schemas";

const route = createRoute({
  method: "delete",
  path: "/:productId",
  tags: ["Products"],
  summary: "Delete product",
  description: "Deletes a product of the manager's restaurant.",
  operationId: "deleteProduct",
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  request: {
    params: productIdParamsSchema,
  },
  responses: {
    204: {
      description: "Product deleted.",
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

export const deleteProductRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const deleteProduct = c.var.container.get("deleteProductUseCase");

    const { productId } = c.req.valid("param");
    const { restaurantId } = c.var.user;

    await deleteProduct.execute({ productId, restaurantId });

    return c.body(null, 204);
  },
});
