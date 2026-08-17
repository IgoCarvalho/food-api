import type { Module, SpecMap } from "@inferdi/inferdi";
import type { AccountsModule } from "@/modules/accounts";
import type { RestaurantsRepository } from "./repositories/restaurants-repository";
import { SqliteRestaurantsRepository } from "./repositories/sqlite/sqlite-restaurants-repository";

type RestaurantsModuleIn = AccountsModule;

type RestaurantsModuleOut = SpecMap<{
  restaurantsRepository: RestaurantsRepository;
}>;

export type RestaurantsModule = RestaurantsModuleIn & RestaurantsModuleOut;

export const restaurantsModule: Module<
  RestaurantsModuleIn,
  RestaurantsModuleOut
> = (c) =>
  c.registerClass("restaurantsRepository", SqliteRestaurantsRepository, ["db"]);
