import { createRoute } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import {
  errorSchema,
  productIdParamsSchema,
  updateProductBodySchema,
} from "../schemas";

const route = createRoute({
  method: "put",
  path: "/:productId",
  tags: ["Products"],
  summary: "Update product",
  description: "Partially updates a product of the manager's restaurant.",
  operationId: "updateProduct",
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  request: {
    params: productIdParamsSchema,
    body: {
      content: {
        "application/json": { schema: updateProductBodySchema },
      },
      description: "Product data.",
      required: true,
    },
  },
  responses: {
    204: {
      description: "Product updated.",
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

export const updateProductRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const updateProduct = c.var.container.get("updateProductUseCase");

    const { productId } = c.req.valid("param");
    const { restaurantId } = c.var.user;

    const { name, description, priceInCents, imageUrl, category, active } =
      c.req.valid("json");

    await updateProduct.execute({
      productId,
      restaurantId,
      name,
      description,
      priceInCents,
      imageUrl,
      category,
      active,
    });

    return c.body(null, 204);
  },
});
