import Elysia, { t } from "elysia";
import { AuthLinkExpiredError } from "@/errors/auth-link-expired-error";
import { AuthLinkNotFoundError } from "@/errors/auth-link-not-found-error";
import { authPlugin } from "@/plugins/auth-plugin";
import { AuthenticateFromLinkUseCase } from "@/use-cases/authenticate-from-link";

const querySchema = t.Object({
  code: t.String(),
  redirect: t.String(),
});

export const authenticateFromLink = new Elysia()
  .use(authPlugin)
  .onError({ as: "scoped" }, ({ error, status }) => {
    if (
      error instanceof AuthLinkNotFoundError ||
      error instanceof AuthLinkExpiredError
    ) {
      return status(401, error.message);
    }
  })
  .get(
    "auth-links/authenticate",
    async ({ query, redirect, signUser }) => {
      const { code, redirect: redirectUrl } = query;

      const { userId, restaurantId } =
        await new AuthenticateFromLinkUseCase().execute({
          code,
        });

      await signUser({
        sub: userId,
        restaurantId,
      });

      return redirect(redirectUrl);
    },
    {
      query: querySchema,
    }
  );
