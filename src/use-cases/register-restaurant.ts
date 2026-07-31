import { db } from "@/database/client";
import { schema } from "@/database/schema";

interface RegisterRestaurantParams {
  restaurantName: string;
  managerName: string;
  email: string;
  phone?: string;
}

export class RegisterRestaurantUseCase {
  async execute({
    restaurantName,
    managerName,
    email,
    phone,
  }: RegisterRestaurantParams): Promise<void> {
    const [manager] = await db
      .insert(schema.users)
      .values({
        name: managerName,
        email,
        phone,
        role: "manager",
      })
      .returning({ id: schema.users.id });

    await db.insert(schema.restaurants).values({
      name: restaurantName,
      managerId: manager?.id,
    });
  }
}
