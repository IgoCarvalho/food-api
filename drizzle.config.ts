import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./src/shared/database/migrations",
  schema: "./src/shared/database/schema/*",
  dialect: "sqlite",
  casing: "snake_case",
});
