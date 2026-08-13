import { createRoute, defineOpenAPIRoute, z } from "@hono/zod-openapi";
import { setCookie } from "hono/cookie";
import type { AppEnv } from "@/index";
import {
  ACCESS_COOKIE_NAME,
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_COOKIE_NAME,
  REFRESH_TOKEN_TTL_SECONDS,
} from "../constants";

const bodySchema = z
  .object({
    username: z.string().min(1).openapi({
      description: "Unique username used to login.",
      example: "johnDoe",
    }),
    password: z.string().min(1).openapi({
      description: "Account password.",
      example: "s3cret-password",
      format: "password",
    }),
  })
  .openapi("LoginBody");

const errorSchema = z
  .object({
    message: z.string().openapi({ example: "Invalid credentials." }),
  })
  .openapi("LoginErrorResponse");

const route = createRoute({
  method: "post",
  path: "/auth/login",
  tags: ["auth"],
  summary: "Authenticate with username and password",
  description:
    "Validates the credentials and, on success, sets the httpOnly cookies `auth` (access token, 15 min) and `refresh` (refresh token, 7 days).",
  operationId: "login",
  request: {
    body: {
      content: {
        "application/json": { schema: bodySchema },
      },
      description: "Login credentials.",
      required: true,
    },
  },
  responses: {
    204: {
      description:
        "Logged in. The `auth` and `refresh` cookies are set in the response.",
    },
    401: {
      description: "Invalid credentials.",
      content: {
        "application/json": { schema: errorSchema },
      },
    },
  },
});

export const login = defineOpenAPIRoute<typeof route, AppEnv>({
  route,
  handler: async (c) => {
    const loginUseCase = c.var.container.get("loginUseCase");

    const { username, password } = c.req.valid("json");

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
