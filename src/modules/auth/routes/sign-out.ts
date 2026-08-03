import Elysia from "elysia";
import { authPlugin } from "../auth-plugin";

export const signOutRoute = new Elysia()
  .use(authPlugin)
  .post("/sign-out", ({ signOut: signOutUser }) => {
    signOutUser();
  });
