import Elysia from "elysia";
import { authPlugin } from "@/plugins/auth-plugin";

export const signOut = new Elysia()
  .use(authPlugin)
  .post("/sign-out", ({ signOut: signOutUser }) => {
    signOutUser();
  });
