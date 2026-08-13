import { createRoute, defineOpenAPIRoute } from "@hono/zod-openapi";
import { deleteCookie, getCookie } from "hono/cookie";
import type { AppEnv } from "@/index";
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from "../constants";

const route = createRoute({
  method: "post",
  path: "/auth/sign-out",
  tags: ["auth"],
  summary: "Sign out",
  description:
    "Revokes the server-side session tied to the `refresh` cookie and clears both auth cookies.",
  operationId: "signOut",
  responses: {
    204: {
      description: "Signed out. The `auth` and `refresh` cookies are cleared.",
    },
  },
});

export const signOut = defineOpenAPIRoute<typeof route, AppEnv>({
  route,
  handler: async (c) => {
    const signOutUseCase = c.var.container.get("signOutUseCase");

    const refreshToken = getCookie(c, REFRESH_COOKIE_NAME) ?? "";

    await signOutUseCase.execute({ refreshToken });

    deleteCookie(c, ACCESS_COOKIE_NAME);
    deleteCookie(c, REFRESH_COOKIE_NAME);

    return c.body(null, 204);
  },
});
