import { createRoute, z } from "@hono/zod-openapi";
import { setCookie } from "hono/cookie";
import {
  ACCESS_COOKIE_NAME,
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_COOKIE_NAME,
  REFRESH_TOKEN_TTL_SECONDS,
} from "@/modules/auth/constants";
import { defineAppRoute } from "@/shared/utils/define-route";
import { cuisineTypes } from "../cuisine-types";
import { errorSchema, openingHoursSchema } from "../schemas";

const bodySchema = z
  .object({
    fullname: z.string().min(3).openapi({
      description: "Full name of the manager.",
      example: "John Doe",
    }),
    username: z.string().min(3).openapi({
      description: "Must be unique in the application.",
      example: "johnDoe",
    }),
    password: z.string().min(6).openapi({
      description: "Account password (at least 6 characters).",
      example: "s3cret-password",
      format: "password",
    }),
    restaurantName: z.string().min(1).openapi({
      description: "Restaurant name.",
      example: "Food Store",
    }),
    description: z.string().optional().openapi({
      description: "Restaurant description.",
      example: "A food store",
    }),
    avatarUrl: z.string().url().optional().openapi({
      description: "Restaurant logo URL.",
      example: "https://example.com/logo.png",
    }),
    coverImageUrl: z.string().url().optional().openapi({
      description: "Restaurant cover/banner URL.",
      example: "https://example.com/cover.png",
    }),
    phone: z.string().optional().openapi({
      description: "Restaurant contact phone.",
      example: "+5511999999999",
    }),
    address: z.string().optional().openapi({
      description: "Restaurant address.",
      example: "Av. Paulista, 1000 - São Paulo",
    }),
    cuisineType: z.enum(cuisineTypes).optional().openapi({
      description: "Restaurant cuisine type.",
      example: "pizza",
    }),
    deliveryFee: z.number().int().nonnegative().optional().openapi({
      description: "Delivery fee in cents.",
      example: 500,
    }),
    minimumOrder: z.number().int().nonnegative().optional().openapi({
      description: "Minimum order value in cents.",
      example: 2000,
    }),
    deliveryTimeMinutes: z.number().int().positive().optional().openapi({
      description: "Estimated delivery time in minutes.",
      example: 40,
    }),
    active: z.boolean().optional().openapi({
      description: "Whether the restaurant accepts orders.",
      example: true,
    }),
    openingHours: openingHoursSchema.optional(),
  })
  .openapi("RegisterRestaurant");

const route = createRoute({
  method: "post",
  path: "/",
  tags: ["Restaurants"],
  summary: "Register restaurant",
  description:
    "Creates a manager account and its restaurant, then sets the `auth` and `refresh` cookies.",
  operationId: "registerRestaurant",
  request: {
    body: {
      content: {
        "application/json": { schema: bodySchema },
      },
      description: "Manager and restaurant data.",
      required: true,
    },
  },
  responses: {
    204: {
      description:
        "Manager and restaurant created. The `auth` and `refresh` cookies are set in the response.",
    },
    401: {
      description: "Username already in use.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
    409: {
      description: "The user already has a restaurant.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const registerRestaurantRoute = defineAppRoute({
  route,
  handler: async (c) => {
    const registerRestaurant = c.var.container.get("registerRestaurantUseCase");
    const loginUseCase = c.var.container.get("loginUseCase");

    const {
      fullname,
      username,
      password,
      restaurantName,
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

    await registerRestaurant.execute({
      fullname,
      username,
      password,
      restaurantName,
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

    const { accessToken, refreshToken } = await loginUseCase.execute({
      username,
      password,
    });

    setCookie(c, ACCESS_COOKIE_NAME, accessToken, {
      httpOnly: true,
      sameSite: "Lax",
      path: "/",
      maxAge: ACCESS_TOKEN_TTL_SECONDS,
      secure: false,
    });

    setCookie(c, REFRESH_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      sameSite: "Lax",
      path: "/",
      maxAge: REFRESH_TOKEN_TTL_SECONDS,
      secure: false,
    });

    return c.body(null, 204);
  },
});
