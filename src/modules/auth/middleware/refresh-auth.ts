import { getCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import type { AppEnv } from "@/index";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { REFRESH_COOKIE_NAME } from "../constants";
import type { RefreshTokenPayload } from "../jwt-payloads";

type RefreshTokenAuth = AppEnv & {
  Variables: { refreshToken: RefreshTokenPayload };
};

export const refreshAuth = createMiddleware<RefreshTokenAuth>(
  async (c, next) => {
    const encrypter = c.var.container.get("encrypter");

    const token = getCookie(c, REFRESH_COOKIE_NAME);

    const payload = token
      ? await encrypter.verify<RefreshTokenPayload>(token)
      : null;

    if (!payload || payload.type !== "refresh" || !payload.sub) {
      throw new UnauthorizedError();
    }

    c.set("refreshToken", payload);

    await next();
  }
);
