import Elysia, { t } from "elysia";
import { authPlugin } from "@/modules/auth";
import type { UpdateProfileUseCase } from "../use-cases/update-profile";

const bodySchema = t.Object({
  name: t.String(),
  description: t.Optional(t.String()),
});

export const updateProfileRoute = (updateProfile: UpdateProfileUseCase) =>
  new Elysia().use(authPlugin).put(
    "/profile",
    async ({ getCurrentUser, body, status }) => {
      const { restaurantId } = await getCurrentUser();
      const { name, description } = body;

      await updateProfile.execute({
        restaurantId,
        name,
        description,
      });

      return status(204);
    },
    {
      body: bodySchema,
    }
  );
