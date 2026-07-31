import Elysia, { t } from "elysia";
import { authPlugin } from "@/plugins/auth-plugin";
import { UpdateProfileUseCase } from "@/use-cases/update-profile";

const bodySchema = t.Object({
  name: t.String(),
  description: t.Optional(t.String()),
});

export const updateProfile = new Elysia().use(authPlugin).put(
  "/profile",
  async ({ getCurrentUser, body, status }) => {
    const { restaurantId } = await getCurrentUser();
    const { name, description } = body;

    await new UpdateProfileUseCase().execute({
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
