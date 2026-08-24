import type { D1Database } from "@cloudflare/workers-types";
import { Container } from "@inferdi/inferdi";
import { accountsModule } from "./modules/accounts";
import { authModule } from "./modules/auth";
import { metricsModule } from "./modules/metrics";
import { ordersModule } from "./modules/orders";
import { productsModule } from "./modules/products";
import { restaurantsModule } from "./modules/restaurants";
import { buildSharedModule } from "./shared/shared-module";

interface Env {
  DB: D1Database;
}

export function buildRootContainer(env: Env) {
  const sharedModule = buildSharedModule(env);

  return new Container()
    .use(sharedModule)
    .use(accountsModule)
    .use(restaurantsModule)
    .use(authModule)
    .use(ordersModule)
    .use(productsModule)
    .use(metricsModule);
}

export type RootContainer = ReturnType<typeof buildRootContainer>;
