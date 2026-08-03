import { defineConfig } from "drizzle-kit";
import { env } from "@/shared/env";

export default defineConfig({
  out: "./src/shared/database/migrations",
  schema: "./src/shared/database/schema/*",
  dialect: "sqlite",
  casing: "snake_case",
  dbCredentials: {
    url: env.DATABASE_URL,
  },
});
