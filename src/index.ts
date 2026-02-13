import { Elysia } from "elysia";
import { registerRestaurant } from "./routes/register-restaurant";

const app = new Elysia().use(registerRestaurant).listen(3333);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
