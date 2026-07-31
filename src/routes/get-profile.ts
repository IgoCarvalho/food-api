import Elysia from "elysia";
import { authPlugin } from "@/plugins/auth-plugin";
import { GetProfileUseCase } from "@/use-cases/get-profile";

export const getProfile = new Elysia()
  .use(authPlugin)
  .get("/me", async ({ getCurrentUser }) => {
    const { userId } = await getCurrentUser();

    return new GetProfileUseCase().execute({ userId });
  });
