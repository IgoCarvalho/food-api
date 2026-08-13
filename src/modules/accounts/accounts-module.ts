import type { Module, SpecMap } from "@inferdi/inferdi";
import type { SharedModule } from "@/shared/shared-module";
import { SqliteUsersRepository } from "./repositories/sqlite/sqlite-users-repository";
import type { UsersRepository } from "./repositories/users-repository";
import { CreateAccountUseCase } from "./use-cases/create-account";
import { GetProfileUseCase } from "./use-cases/get-profile";

export type AccountsModuleIn = SharedModule;
export type AccountsModuleOut = SpecMap<{
  createAccountUseCase: CreateAccountUseCase;
  getProfileUseCase: GetProfileUseCase;
  usersRepository: UsersRepository;
}>;
export type AccountsModule = AccountsModuleIn & AccountsModuleOut;

export const accountsModule: Module<AccountsModuleIn, AccountsModuleOut> = (
  c
) =>
  c
    .registerClass("usersRepository", SqliteUsersRepository, ["db"])
    .registerClass("createAccountUseCase", CreateAccountUseCase, [
      "usersRepository",
      "hashGenerator",
    ])
    .registerClass("getProfileUseCase", GetProfileUseCase, ["usersRepository"]);
