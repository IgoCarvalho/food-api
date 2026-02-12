import { reset, seed } from "drizzle-seed";

import { db } from "./client";
import { schema } from "./schema";

async function main() {
  await reset(db, schema);

  await seed(db, { users: schema.users }).refine((f) => ({
    users: {
      columns: {
        email: f.email(),
        name: f.fullName(),
        phone: f.phoneNumber(),
        role: f.default({ defaultValue: "customer" }),
      },
    },
  }));

  const [manager] = await db
    .insert(schema.users)
    .values({
      name: "Admin",
      email: "admin@admin.com",
      role: "manager",
    })
    .returning({ id: schema.users.id });

  await db.insert(schema.restaurants).values({
    name: "Food Store",
    managerId: manager?.id,
    description: "A food store",
  });

  await db.$client.end();

  console.log("Database seeded successfully!");
}

main();
