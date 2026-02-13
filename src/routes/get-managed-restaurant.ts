import Elysia from "elysia";
import { db } from "@/database/client";
import { authPlugin } from "@/plugins/auth-plugin";

export const getManagedRestaurant = new Elysia()
  .use(authPlugin)
  .get("/managed-restaurant", async ({ getCurrentUser }) => {
    const { restaurantId } = await getCurrentUser();

    if (!restaurantId) {
      throw new Error("User is not a manager.");
    }

    const managedRestaurant = await db.query.restaurants.findFirst({
      where: (fields, { eq }) => eq(fields.id, restaurantId),
    });

    if (!managedRestaurant) {
      throw new Error("Restaurant not found.");
    }

    return managedRestaurant;
  });
