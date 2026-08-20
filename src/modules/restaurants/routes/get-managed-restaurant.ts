import { createRoute, z } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";

const responseSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    managerId: z.string(),
    description: z.string().nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi("GetManagedRestaurantResponse");

const errorSchema = z
  .object({
    message: z.string().openapi({ example: "Unauthorized." }),
  })
  .openapi("GetManagedRestaurantErrorResponse");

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
          schema: responseSchema,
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
