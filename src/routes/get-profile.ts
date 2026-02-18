import Elysia from "elysia";
import { db } from "@/database/client";
import { UnauthorizedError } from "@/errors/unauthorized-error";
import { authPlugin } from "@/plugins/auth-plugin";

export const getProfile = new Elysia()
  .use(authPlugin)
  .get("/me", async ({ getCurrentUser }) => {
    const { userId } = await getCurrentUser();

    const user = await db.query.users.findFirst({
      where: (fields, { eq }) => eq(fields.id, userId),
    });

    if (!user) {
      throw new UnauthorizedError();
    }

    return user;
  });
