import { createId as createCuid2 } from "@paralleldrive/cuid2";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { env } from "@/env";
import { UserNotFoundError } from "@/errors/user-not-found-error";

interface SendAuthLinkParams {
  email: string;
}

interface SendAuthLinkResult {
  authLink: string;
}

export class SendAuthLinkUseCase {
  async execute({ email }: SendAuthLinkParams): Promise<SendAuthLinkResult> {
    const userFromEmail = await db.query.users.findFirst({
      where: (fields, { eq }) => eq(fields.email, email),
    });

    if (!userFromEmail) {
      throw new UserNotFoundError();
    }

    const authLinkCode = createCuid2();

    await db.insert(schema.authLinks).values({
      code: authLinkCode,
      userId: userFromEmail.id,
    });

    const authLink = new URL("/auth-links/authenticate", env.API_BASE_URL);
    authLink.searchParams.set("code", authLinkCode);
    authLink.searchParams.set("redirect", env.AUTH_REDIRECT_URL);

    return {
      authLink: authLink.toString(),
    };
  }
}
