import { createRoute, z } from "@hono/zod-openapi";
import { defineAppRoute } from "@/shared/utils/define-route";
import { errorSchema, publicRestaurantSchema } from "../schemas";

const route = createRoute({
  method: "get",
  path: "/:restaurantId",
  tags: ["Restaurants"],
  summary: "Get restaurant",
  description: "Returns public data for a restaurant.",
  operationId: "getRestaurant",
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
          schema: publicRestaurantSchema,
        },
      },
      description: "Public restaurant data.",
    },
    404: {
      description: "Restaurant not found.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const getRestaurantRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const { restaurantId } = c.req.valid("param");

    const getRestaurant = c.var.container.get("getRestaurantUseCase");

    const restaurant = await getRestaurant.execute({ restaurantId });

    const { managerId: _managerId, ...publicRestaurant } = restaurant;

    return c.json(publicRestaurant, 200);
  },
});
