import Elysia, { t } from "elysia";
import { UserNotFoundError } from "@/errors/user-not-found-error";
import { SendAuthLinkUseCase } from "@/use-cases/send-auth-link";

const bodySchema = t.Object({
  email: t.String({ format: "email" }),
});

export const sendAuthLink = new Elysia()
  .onError({ as: "scoped" }, ({ error, status }) => {
    if (error instanceof UserNotFoundError) {
      return status(401, error.message);
    }
  })
  .post(
    "/authenticate",
    async ({ body }) => {
      const { email } = body;

      const { authLink } = await new SendAuthLinkUseCase().execute({ email });

      console.log("Auth link:", authLink);

      // await Mail.sendMail({
      //   from: {
      //     name: "Food App",
      //     address: "hi@pizza-app.com",
      //   },
      //   to: {
      //     name: userFromEmail.name,
      //     address: userFromEmail.email,
      //   },
      //   subject: "Authenticate to Pizza App",
      //   text: `Use the following link to authenticate on Pizza App: ${authLink.toString()}`,
      // });
    },
    {
      body: bodySchema,
    }
  );
