import { db } from "@/database/client";
import { UnauthorizedError } from "@/errors/unauthorized-error";

interface GetProfileParams {
  userId: string;
}

export class GetProfileUseCase {
  async execute({ userId }: GetProfileParams) {
    const user = await db.query.users.findFirst({
      where: (fields, { eq }) => eq(fields.id, userId),
    });

    if (!user) {
      throw new UnauthorizedError();
    }

    return user;
  }
}
