import Elysia, { t } from "elysia";
import { Mail } from "@/shared/lib/mail";
import { UserNotFoundError } from "../errors/user-not-found-error";
import type { SendAuthLinkUseCase } from "../use-cases/send-auth-link";

const bodySchema = t.Object({
  email: t.String({ format: "email" }),
});

export const sendAuthLinkRoute = (sendAuthLink: SendAuthLinkUseCase) =>
  new Elysia()
    .onError({ as: "scoped" }, ({ error, status }) => {
      if (error instanceof UserNotFoundError) {
        return status(401, error.message);
      }
    })
    .post(
      "/authenticate",
      async ({ body }) => {
        const { email } = body;

        const { authLink } = await sendAuthLink.execute({ email });

        await Mail.sendMail({
          from: {
            name: "Food App",
            address: "hi@pizza-app.com",
          },
          to: {
            name: "Food App",
            address: email,
          },
          subject: "Authenticate to Pizza App",
          text: `Use the following link to authenticate on Pizza App: ${authLink}`,
        });
      },
      {
        body: bodySchema,
      }
    );
