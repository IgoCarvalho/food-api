import type { MiddlewareHandler } from "hono";
import { getCookie } from "hono/cookie";
import type { AppEnv } from "@/index";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { ACCESS_COOKIE_NAME } from "../constants";
import type { AccessTokenPayload } from "../jwt-payloads";

export interface CurrentUser {
  userId: string;
  restaurantId?: string;
}

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const encrypter = c.var.container.get("encrypter");

  const token = getCookie(c, ACCESS_COOKIE_NAME);

  const payload = token
    ? await encrypter.verify<AccessTokenPayload>(token)
    : null;

  if (!payload || payload.type !== "access" || !payload.sub) {
    throw new UnauthorizedError();
  }

  c.set("currentUser", {
    userId: payload.sub,
    restaurantId: payload.restaurantId,
  });

  await next();
};
