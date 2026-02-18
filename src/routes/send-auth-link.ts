import { createId as createCuid2 } from "@paralleldrive/cuid2";
import Elysia, { t } from "elysia";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { env } from "@/env";
import { Mail } from "@/lib/mail";

const bodySchema = t.Object({
  email: t.String({ format: "email" }),
});

export const sendAuthLink = new Elysia().post(
  "/authenticate",
  async ({ body }) => {
    const { email } = body;

    const userFromEmail = await db.query.users.findFirst({
      where: (fields, { eq }) => eq(fields.email, email),
    });

    if (!userFromEmail) {
      throw new Error("User not found");
    }

    const authLinkCode = createCuid2();

    await db.insert(schema.authLinks).values({
      code: authLinkCode,
      userId: userFromEmail.id,
    });

    const authLink = new URL("/auth-links/authenticate", env.API_BASE_URL);
    authLink.searchParams.set("code", authLinkCode);
    authLink.searchParams.set("redirect", env.AUTH_REDIRECT_URL);

    await Mail.sendMail({
      from: {
        name: "Food App",
        address: "hi@pizza-app.com",
      },
      to: {
        name: userFromEmail.name,
        address: userFromEmail.email,
      },
      subject: "Authenticate to Pizza App",
      text: `Use the following link to authenticate on Pizza App: ${authLink.toString()}`,
    });
  },
  {
    body: bodySchema,
  }
);
