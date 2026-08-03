import jwt from "@elysiajs/jwt";
import Elysia, { t } from "elysia";
import { env } from "@/shared/env";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";

const jwtSchema = t.Object({
  sub: t.String(),
  restaurantId: t.Optional(t.String()),
});

type JwtPayload = typeof jwtSchema.static;

export const authPlugin = new Elysia({ name: "auth-plugin" })
  .error({
    UnauthorizedError,
  })
  .onError({ as: "scoped" }, ({ code, error, status }) => {
    if (code === "UnauthorizedError") {
      return status(401, { code, message: error.message });
    }
  })
  .use(
    jwt({
      secret: env.JWT_SECRET_KEY,
      schema: jwtSchema,
    })
  )
  .derive({ as: "scoped" }, ({ jwt, cookie }) => {
    return {
      signUser: async (payload: JwtPayload) => {
        const jwtToken = await jwt.sign(payload);

        cookie.auth?.set({
          value: jwtToken,
          httpOnly: true,
          maxAge: 60 * 60 * 24 * 7, // 7 days
          path: "/",
        });
      },
      signOut: () => {
        cookie.auth?.remove();
      },
      getCurrentUser: async () => {
        const jwtToken = cookie.auth?.toString();

        const payload = await jwt.verify(jwtToken);

        if (!payload) {
          throw new UnauthorizedError();
        }

        return {
          userId: payload.sub,
          restaurantId: payload.restaurantId,
        };
      },
    };
  });
