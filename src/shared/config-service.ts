import type { Env } from "./env";

export class ConfigService {
  constructor(private readonly env: Env) {}

  get<T extends keyof Env>(key: T) {
    return this.env[key];
  }
}
