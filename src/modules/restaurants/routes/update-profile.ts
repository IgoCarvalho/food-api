import { createRoute, z } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";

const bodySchema = z
  .object({
    name: z.string().min(1).openapi({
      description: "Restaurant name.",
      example: "Food Store",
    }),
    description: z.string().optional().openapi({
      description: "Restaurant description.",
      example: "A food store",
    }),
  })
  .openapi("UpdateRestaurantProfile");

const errorSchema = z
  .object({
    message: z.string().openapi({ example: "Unauthorized." }),
  })
  .openapi("UpdateRestaurantProfileErrorResponse");

const route = createRoute({
  method: "put",
  path: "/profile",
  tags: ["Restaurants"],
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  summary: "Update restaurant profile",
  description: "Updates the name and description of the managed restaurant.",
  operationId: "updateRestaurantProfile",
  request: {
    body: {
      content: {
        "application/json": { schema: bodySchema },
      },
      description: "Restaurant profile data.",
      required: true,
    },
  },
  responses: {
    204: {
      description: "Restaurant profile updated.",
    },
    401: {
      description: "Missing or invalid `auth` cookie.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const updateProfileRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const { restaurantId } = c.var.user;

    const updateProfile = c.var.container.get("updateProfileUseCase");

    const { name, description } = c.req.valid("json");

    await updateProfile.execute({
      restaurantId,
      name,
      description,
    });

    return c.body(null, 204);
  },
});
