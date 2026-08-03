import { drizzle } from "drizzle-orm/libsql";
import { env } from "../env";
import { schema, schemaRelations } from "./schema";

export const db = drizzle(env.DATABASE_URL, {
  schema: { ...schema, ...schemaRelations },
  casing: "snake_case",
});
