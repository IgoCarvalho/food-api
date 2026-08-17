import type { Module, SpecMap } from "@inferdi/inferdi";
import type { RestaurantsModule } from "@/modules/restaurants";
import type { SessionsRepository } from "./repositories/sessions-repository";
import { SqliteSessionsRepository } from "./repositories/sqlite/sqlite-sessions-repository";
import { LoginUseCase } from "./use-cases/login";
import { RefreshSessionUseCase } from "./use-cases/refresh-session";
import { SignOutUseCase } from "./use-cases/sign-out";

type AuthModuleIn = RestaurantsModule;

type AuthModuleOut = SpecMap<{
  sessionsRepository: SessionsRepository;
  loginUseCase: LoginUseCase;
  refreshSessionUseCase: RefreshSessionUseCase;
  signOutUseCase: SignOutUseCase;
}>;

export type AuthModule = AuthModuleIn & AuthModuleOut;

export const authModule: Module<AuthModuleIn, AuthModuleOut> = (c) =>
  c
    .registerClass("sessionsRepository", SqliteSessionsRepository, ["db"])
    .registerClass("loginUseCase", LoginUseCase, [
      "usersRepository",
      "restaurantsRepository",
      "sessionsRepository",
      "hashComparer",
      "encrypter",
    ])
    .registerClass("refreshSessionUseCase", RefreshSessionUseCase, [
      "sessionsRepository",
      "encrypter",
    ])
    .registerClass("signOutUseCase", SignOutUseCase, [
      "sessionsRepository",
      "encrypter",
    ]);
