import { eq } from "drizzle-orm";
import { db } from "@/database/client";
import { schema } from "@/database/schema";
import { UnauthorizedError } from "@/errors/unauthorized-error";

interface UpdateProfileParams {
  restaurantId?: string;
  name: string;
  description?: string;
}

export class UpdateProfileUseCase {
  async execute({
    restaurantId,
    name,
    description,
  }: UpdateProfileParams): Promise<void> {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    await db
      .update(schema.restaurants)
      .set({
        name,
        description,
      })
      .where(eq(schema.restaurants.id, restaurantId));
  }
}
