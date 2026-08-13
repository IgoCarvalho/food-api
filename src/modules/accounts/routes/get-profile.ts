import { createRoute, defineOpenAPIRoute, z } from "@hono/zod-openapi";
import type { AppEnv } from "@/index";
import { requireAuth } from "@/modules/auth";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";

const profileSchema = z
  .object({
    id: z.string().openapi({
      description: "User identifier.",
      example: "cm5x2e1qk0000n8f5q3z1x2y4",
    }),
    fullname: z.string().openapi({
      example: "John Doe",
    }),
    username: z.string().openapi({
      example: "johnDoe",
    }),
    email: z.string().nullable().openapi({
      description: "Optional profile email.",
      example: "john@example.com",
    }),
    phone: z.string().nullable().openapi({
      description: "Optional profile phone.",
      example: "+5511999999999",
    }),
    role: z.enum(["manager", "customer"]).openapi({
      example: "customer",
    }),
    createdAt: z.string().openapi({
      example: "2026-08-12T12:00:00.000Z",
    }),
    updatedAt: z.string().nullable().openapi({
      example: "2026-08-12T12:00:00.000Z",
    }),
  })
  .openapi("Profile");

const errorSchema = z
  .object({
    message: z.string().openapi({ example: "Unauthorized." }),
  })
  .openapi("ProfileErrorResponse");

const route = createRoute({
  method: "get",
  path: "/me",
  tags: ["accounts"],
  middleware: [requireAuth] as const,
  summary: "Get current user profile",
  description:
    "Returns the profile of the authenticated user. Requires the httpOnly `auth` cookie.",
  operationId: "getProfile",
  responses: {
    200: {
      description: "Current user profile.",
      content: {
        "application/json": { schema: profileSchema },
      },
    },
    401: {
      description: "Missing or invalid `auth` cookie.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const getProfile = defineOpenAPIRoute<typeof route, AppEnv>({
  route,
  handler: async (c) => {
    const getProfileUseCase = c.var.container.get("getProfileUseCase");

    const currentUser = c.var.currentUser;

    if (!currentUser) {
      throw new UnauthorizedError();
    }

    const profile = await getProfileUseCase.execute({
      userId: currentUser.userId,
    });

    const { password: _password, ...publicProfile } = profile;

    return c.json(publicProfile, 200);
  },
});
