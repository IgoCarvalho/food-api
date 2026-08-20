import { createRoute } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import { errorSchema, managedRestaurantSchema } from "../schemas";

const route = createRoute({
  method: "get",
  path: "/managed",
  tags: ["Restaurants"],
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  summary: "Get managed restaurant",
  description: "Returns the restaurant managed by the authenticated manager.",
  operationId: "getManagedRestaurant",
  responses: {
    200: {
      content: {
        "application/json": {
          schema: managedRestaurantSchema,
        },
      },
      description: "Managed restaurant.",
    },
    401: {
      description: "Missing or invalid `auth` cookie.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const getManagedRestaurantRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const { restaurantId } = c.var.user;

    const getManagedRestaurant = c.var.container.get(
      "getManagedRestaurantUseCase"
    );

    const managedRestaurant = await getManagedRestaurant.execute({
      restaurantId,
    });

    return c.json(managedRestaurant, 200);
  },
});
