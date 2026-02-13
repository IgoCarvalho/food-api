import { createId as createCuid2 } from "@paralleldrive/cuid2";
import Elysia, { t } from "elysia";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { env } from "@/env";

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

    // TODO: send email

    console.log(authLink.toString());
  },
  {
    body: bodySchema,
  }
);
