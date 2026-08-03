import Elysia from "elysia";
import { authPlugin } from "@/modules/auth";
import type { GetProfileUseCase } from "../use-cases/get-profile";

export const getProfileRoute = (getProfile: GetProfileUseCase) =>
  new Elysia().use(authPlugin).get("/me", async ({ getCurrentUser }) => {
    const { userId } = await getCurrentUser();

    return getProfile.execute({ userId });
  });
