import { createMiddleware } from "hono/factory";
import type { AppEnv } from "@/index";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";

export interface Manager {
  userId: string;
  restaurantId: string;
}

type ManagerOnlyAuth = AppEnv & {
  Variables: { user: Manager };
};

export const managerOnly = createMiddleware<ManagerOnlyAuth>(
  async (c, next) => {
    const user = c.get("user");

    if (!user.restaurantId) {
      throw new UnauthorizedError();
    }

    await next();
  }
);
