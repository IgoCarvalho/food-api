import type { D1Database } from "@cloudflare/workers-types";
import { Container } from "@inferdi/inferdi";
import { accountsModule } from "./modules/accounts";
import { buildSharedModule } from "./shared/shared-module";

interface Env {
  DB: D1Database;
}

export function buildRootContainer(env: Env) {
  const sharedModule = buildSharedModule(env);

  return new Container().use(sharedModule).use(accountsModule);
}

export type RootContainer = ReturnType<typeof buildRootContainer>;
