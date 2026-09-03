import type { D1Database } from "@cloudflare/workers-types";
import type { Module, SpecMap } from "@inferdi/inferdi";
import { ConfigService } from "./config-service";
import type { Encrypter } from "./cryptography/interfaces/encrypter";
import type { HashComparer } from "./cryptography/interfaces/hash-comparer";
import type { HashGenerator } from "./cryptography/interfaces/hash-generator";
import { JwtEncrypter } from "./cryptography/jwt-encrypter";
import { WebCryptoHasher } from "./cryptography/web-crypto-hasher";
import { type AppDb, buildDb } from "./database/client";
import { readConfig } from "./env";

interface Env {
  DB: D1Database;
}

export type SharedModule = SpecMap<{
  db: AppDb;
  config: ConfigService;
  encrypter: Encrypter;
  hashGenerator: HashGenerator;
  hashComparer: HashComparer;
}>;

export function buildSharedModule(env: Env) {
  const authModule: Module<Record<never, never>, SharedModule> = (c) =>
    c
      .registerFactory("db", () => buildDb(env.DB))
      .registerFactory<"config", ConfigService>(
        "config",
        () => new ConfigService(readConfig(env))
      )
      .registerClass("encrypter", JwtEncrypter, ["config"])
      .registerClass("hashGenerator", WebCryptoHasher, [])
      .registerClass("hashComparer", WebCryptoHasher, []);

  return authModule;
}
