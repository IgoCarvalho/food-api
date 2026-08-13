import { getCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import type { AppEnv } from "@/index";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { ACCESS_COOKIE_NAME } from "../constants";
import type { AccessTokenPayload } from "../jwt-payloads";

export interface User {
  userId: string;
  restaurantId?: string;
}

type RequireAuth = AppEnv & {
  Variables: { user: User };
};

export const requireAuth = createMiddleware<RequireAuth>(async (c, next) => {
  const encrypter = c.var.container.get("encrypter");

  const token = getCookie(c, ACCESS_COOKIE_NAME);

  const payload = token
    ? await encrypter.verify<AccessTokenPayload>(token)
    : null;

  if (!payload || payload.type !== "access" || !payload.sub) {
    throw new UnauthorizedError();
  }

  c.set("user", {
    userId: payload.sub,
    restaurantId: payload.restaurantId,
  });

  await next();
});
