import { createRoute, z } from "@hono/zod-openapi";
import { managerOnly, requireAuth } from "@/modules/auth";
import { defineAppRoute } from "@/shared/utils/define-route";
import { cuisineTypes } from "../cuisine-types";
import { errorSchema, openingHoursSchema } from "../schemas";

const bodySchema = z
  .object({
    name: z.string().min(1).optional().openapi({
      description: "Restaurant name.",
      example: "Food Store",
    }),
    description: z.string().nullable().optional().openapi({
      description: "Restaurant description.",
      example: "A food store",
    }),
    avatarUrl: z.string().url().nullable().optional().openapi({
      description: "Restaurant logo URL.",
      example: "https://example.com/logo.png",
    }),
    coverImageUrl: z.string().url().nullable().optional().openapi({
      description: "Restaurant cover/banner URL.",
      example: "https://example.com/cover.png",
    }),
    phone: z.string().nullable().optional().openapi({
      description: "Restaurant contact phone.",
      example: "+5511999999999",
    }),
    address: z.string().nullable().optional().openapi({
      description: "Restaurant address.",
      example: "Av. Paulista, 1000 - São Paulo",
    }),
    cuisineType: z.enum(cuisineTypes).nullable().optional().openapi({
      description: "Restaurant cuisine type.",
      example: "pizza",
    }),
    deliveryFee: z.number().int().nonnegative().nullable().optional().openapi({
      description: "Delivery fee in cents.",
      example: 500,
    }),
    minimumOrder: z.number().int().nonnegative().nullable().optional().openapi({
      description: "Minimum order value in cents.",
      example: 2000,
    }),
    deliveryTimeMinutes: z
      .number()
      .int()
      .positive()
      .nullable()
      .optional()
      .openapi({
        description: "Estimated delivery time in minutes.",
        example: 40,
      }),
    active: z.boolean().optional().openapi({
      description: "Whether the restaurant accepts orders.",
      example: true,
    }),
    openingHours: openingHoursSchema.nullable().optional(),
  })
  .openapi("UpdateRestaurantProfile");

const route = createRoute({
  method: "put",
  path: "/profile",
  tags: ["Restaurants"],
  middleware: [requireAuth, managerOnly] as const,
  security: [{ CookieAuth: [] }],
  summary: "Update restaurant profile",
  description: "Partially updates the profile of the managed restaurant.",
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

    const {
      name,
      description,
      avatarUrl,
      coverImageUrl,
      phone,
      address,
      cuisineType,
      deliveryFee,
      minimumOrder,
      deliveryTimeMinutes,
      active,
      openingHours,
    } = c.req.valid("json");

    await updateProfile.execute({
      restaurantId,
      name,
      description,
      avatarUrl,
      coverImageUrl,
      phone,
      address,
      cuisineType,
      deliveryFee,
      minimumOrder,
      deliveryTimeMinutes,
      active,
      openingHours,
    });

    return c.body(null, 204);
  },
});
