import Elysia, { t } from "elysia";
import { RegisterRestaurantUseCase } from "@/use-cases/register-restaurant";

const bodySchema = t.Object({
  restaurantName: t.String(),
  managerName: t.String(),
  email: t.String({ format: "email" }),
  phone: t.Optional(t.String()),
});

export const registerRestaurant = new Elysia().post(
  "/restaurants",
  async ({ body, status }) => {
    const { email, managerName, restaurantName, phone } = body;

    await new RegisterRestaurantUseCase().execute({
      restaurantName,
      managerName,
      email,
      phone,
    });

    return status(204);
  },
  {
    body: bodySchema,
  }
);
