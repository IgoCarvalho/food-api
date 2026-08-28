import { createRoute, z } from "@hono/zod-openapi";
import { listProductsResponseSchema } from "@/modules/products/schemas";
import { defineAppRoute } from "@/shared/utils/define-route";
import { errorSchema } from "../schemas";

const route = createRoute({
  method: "get",
  path: "/:restaurantId/products",
  tags: ["Restaurants"],
  summary: "Get restaurant menu",
  description:
    "Returns the public menu (active products) of a restaurant. No authentication required.",
  operationId: "getRestaurantMenu",
  request: {
    params: z.object({
      restaurantId: z.string().openapi({
        description: "Restaurant identifier.",
        example: "cm5x2e1qk0000n8f5q3z1x2y4",
      }),
    }),
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: listProductsResponseSchema,
        },
      },
      description: "Active products of the restaurant.",
    },
    404: {
      description: "Restaurant not found.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const getRestaurantMenuRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const { restaurantId } = c.req.valid("param");

    const getRestaurantMenu = c.var.container.get("getRestaurantMenuUseCase");

    const result = await getRestaurantMenu.execute({ restaurantId });

    return c.json(result, 200);
  },
});
