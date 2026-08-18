import { createRoute, z } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";

const getPopularProductsResponse = z
  .array(
    z.object({
      amount: z.number().openapi({
        description: "Number of times the product was ordered.",
        example: 42,
      }),
      product: z.string().openapi({
        description: "Product name.",
        example: "Margherita Pizza",
      }),
    })
  )
  .openapi("GetPopularProductsResponse");

const route = createRoute({
  method: "get",
  path: "/popular-products",
  tags: ["Metrics"],
  summary: "Get popular products",
  description:
    "Returns the most popular products of the manager's restaurant, ordered by amount.",
  operationId: "getPopularProducts",
  middleware: [requireAuth, managerOnly] as const,
  responses: {
    200: {
      content: {
        "application/json": { schema: getPopularProductsResponse },
      },
      description: "Popular products.",
    },
  },
});

export const getPopularProductsRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const { restaurantId } = c.var.user;
    const getPopularProducts = c.var.container.get("getPopularProductsUseCase");

    const { popularProducts } = await getPopularProducts.execute({
      restaurantId,
    });

    return c.json(popularProducts, 200);
  },
});
