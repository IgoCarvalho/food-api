import dayjs from "dayjs";
import { eq } from "drizzle-orm";
import Elysia, { t } from "elysia";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { authPlugin } from "@/plugins/auth-plugin";

const querySchema = t.Object({
  code: t.String(),
  redirect: t.String(),
});

export const authenticateFromLink = new Elysia().use(authPlugin).get(
  "auth-links/authenticate",
  async ({ query, redirect, signUser }) => {
    const { code, redirect: redirectUrl } = query;

    const authLinkFromCode = await db.query.authLinks.findFirst({
      where: (fields, { eq }) => eq(fields.code, code),
    });

    if (!authLinkFromCode) {
      throw new Error("Auth link not found.");
    }

    const daysSinceAuthLinkWasCreated = dayjs().diff(
      authLinkFromCode.createdAt,
      "days"
    );

    if (daysSinceAuthLinkWasCreated > 7) {
      throw new Error("Auth link expired.");
    }

    const managedRestaurant = await db.query.restaurants.findFirst({
      where: (fields, { eq }) => eq(fields.managerId, authLinkFromCode.userId),
    });

    await signUser({
      sub: authLinkFromCode.userId,
      restaurantId: managedRestaurant?.id,
    });

    await db
      .delete(schema.authLinks)
      .where(eq(schema.authLinks.id, authLinkFromCode.id));

    return redirect(redirectUrl);
  },
  {
    query: querySchema,
  }
);
