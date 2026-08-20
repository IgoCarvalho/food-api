import { createRoute, z } from "@hono/zod-openapi";
import { defineAppRoute } from "@/shared/utils/define-route";

const responseSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi("GetRestaurantResponse");

const errorSchema = z
  .object({
    message: z.string().openapi({ example: "Restaurant not found." }),
  })
  .openapi("GetRestaurantErrorResponse");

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
          schema: responseSchema,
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
