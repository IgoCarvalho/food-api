import type { InferdiHonoEnv } from "@inferdi/hono";
import type { Hono } from "hono";
import { buildApp } from "./app";
import { buildRootContainer, type RootContainer } from "./container";

interface AppBindings {
  DB: D1Database;
}

interface CurrentUser {
  userId: string;
  restaurantId?: string;
}

export type AppEnv = InferdiHonoEnv<RootContainer, "container"> & {
  Bindings: AppBindings;
  Variables: {
    currentUser: CurrentUser | undefined;
  };
};

let rootContainer: RootContainer;
let app: Hono<AppEnv> | undefined;

export default {
  fetch(request: Request, env: AppBindings, ctx: ExecutionContext) {
    rootContainer ??= buildRootContainer(env);
    app ??= buildApp(rootContainer);

    return app.fetch(request, env, ctx);
  },
};
