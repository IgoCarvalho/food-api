import { createRoute } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import {
  createProductBodySchema,
  errorSchema,
  getProductResponseSchema,
} from "../schemas";

const route = createRoute({
  method: "post",
  path: "/",
  tags: ["Products"],
  summary: "Create product",
  description: "Creates a product for the manager's restaurant.",
  operationId: "createProduct",
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  request: {
    body: {
      content: {
        "application/json": { schema: createProductBodySchema },
      },
      description: "Product data.",
      required: true,
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: getProductResponseSchema,
        },
      },
      description: "Product created.",
    },
    401: {
      description: "Missing or invalid `auth` cookie.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const createProductRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const createProduct = c.var.container.get("createProductUseCase");

    const { restaurantId } = c.var.user;

    const { name, description, priceInCents, imageUrl, category, active } =
      c.req.valid("json");

    const result = await createProduct.execute({
      restaurantId,
      name,
      description,
      priceInCents,
      imageUrl,
      category,
      active,
    });

    return c.json(result, 201);
  },
});
