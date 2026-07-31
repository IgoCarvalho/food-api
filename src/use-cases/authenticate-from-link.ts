import dayjs from "dayjs";
import { eq } from "drizzle-orm";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { AuthLinkExpiredError } from "@/errors/auth-link-expired-error";
import { AuthLinkNotFoundError } from "@/errors/auth-link-not-found-error";

interface AuthenticateFromLinkParams {
  code: string;
}

interface AuthenticateFromLinkResult {
  userId: string;
  restaurantId?: string;
}

export class AuthenticateFromLinkUseCase {
  async execute({
    code,
  }: AuthenticateFromLinkParams): Promise<AuthenticateFromLinkResult> {
    const authLinkFromCode = await db.query.authLinks.findFirst({
      where: (fields, { eq }) => eq(fields.code, code),
    });

    if (!authLinkFromCode) {
      throw new AuthLinkNotFoundError();
    }

    const daysSinceAuthLinkWasCreated = dayjs().diff(
      authLinkFromCode.createdAt,
      "days"
    );

    if (daysSinceAuthLinkWasCreated > 7) {
      throw new AuthLinkExpiredError();
    }

    const managedRestaurant = await db.query.restaurants.findFirst({
      where: (fields, { eq }) => eq(fields.managerId, authLinkFromCode.userId),
    });

    await db
      .delete(schema.authLinks)
      .where(eq(schema.authLinks.id, authLinkFromCode.id));

    return {
      userId: authLinkFromCode.userId,
      restaurantId: managedRestaurant?.id,
    };
  }
}
