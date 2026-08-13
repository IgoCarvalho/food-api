import {
  createRoute,
  defineOpenAPIRoute,
  type RouteConfigToEnv,
  z,
} from "@hono/zod-openapi";
import { deleteCookie, setCookie } from "hono/cookie";
import type { AppEnv } from "@/index";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import {
  ACCESS_COOKIE_NAME,
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_COOKIE_NAME,
  REFRESH_TOKEN_TTL_SECONDS,
} from "../constants";
import { refreshAuth } from "../middleware/refresh-auth";

const errorSchema = z
  .object({
    message: z.string().openapi({
      example: "Invalid or revoked refresh token.",
    }),
  })
  .openapi("RefreshErrorResponse");

const route = createRoute({
  method: "post",
  path: "/auth/refresh",
  tags: ["auth"],
  middleware: [refreshAuth] as const,
  summary: "Rotate access and refresh tokens",
  description:
    "Reads the httpOnly `refresh` cookie, validates the server-side session and issues a new token pair, revoking the previous refresh token (rotation).",
  operationId: "refreshSession",
  responses: {
    204: {
      description:
        "Tokens rotated. The `auth` and `refresh` cookies are re-set in the response.",
    },
    401: {
      description:
        "Missing, invalid or already revoked refresh token. The cookies are cleared.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const refresh = defineOpenAPIRoute<
  typeof route,
  AppEnv & RouteConfigToEnv<typeof route>
>({
  route,
  handler: async (c) => {
    const refreshSession = c.var.container.get("refreshSessionUseCase");

    const refreshToken = c.var.refreshToken;

    try {
      const { accessToken, refreshToken: newRefreshToken } =
        await refreshSession.execute({ refreshToken });

      setCookie(c, ACCESS_COOKIE_NAME, accessToken, {
        httpOnly: true,
        sameSite: "Lax",
        path: "/",
        maxAge: ACCESS_TOKEN_TTL_SECONDS,
        secure: false,
      });

      setCookie(c, REFRESH_COOKIE_NAME, newRefreshToken, {
        httpOnly: true,
        sameSite: "Lax",
        path: "/",
        maxAge: REFRESH_TOKEN_TTL_SECONDS,
        secure: false,
      });
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        deleteCookie(c, ACCESS_COOKIE_NAME);
        deleteCookie(c, REFRESH_COOKIE_NAME);
      }

      throw error;
    }

    return c.body(null, 204);
  },
});
