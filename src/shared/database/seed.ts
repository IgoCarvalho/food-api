import { faker } from "@faker-js/faker";
import { createId as createCuid2 } from "@paralleldrive/cuid2";
import dayjs from "dayjs";
import { reset } from "drizzle-seed";
import { db } from "./client";
import { schema } from "./schema";
import { orderStatus } from "./schema/orders";

async function main() {
  await reset(db as unknown as Parameters<typeof reset>[0], schema);

  // Create customers

  const [customer1, customer2] = await db
    .insert(schema.users)
    .values([
      {
        name: faker.person.fullName(),
        email: faker.internet.email(),
        role: "customer",
      },
      {
        name: faker.person.fullName(),
        email: faker.internet.email(),
        role: "customer",
      },
    ])
    .returning({ id: schema.users.id });

  // Create manager

  const [manager] = await db
    .insert(schema.users)
    .values({
      name: faker.person.fullName(),
      email: "admin@admin.com",
      role: "manager",
    })
    .returning({ id: schema.users.id });

  // Create restaurant

  const [restaurant] = await db
    .insert(schema.restaurants)
    .values({
      name: "Food Store",
      managerId: manager?.id,
      description: "A food store",
    })
    .returning({ id: schema.restaurants.id });

  if (!restaurant) {
    return;
  }

  // Create products

  function generateProduct(restaurantId: string) {
    return {
      restaurantId,
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      priceInCents: Number(
        faker.commerce.price({ min: 190, max: 490, dec: 0 })
      ),
    };
  }

  const availableProducts = await db
    .insert(schema.products)
    .values([
      generateProduct(restaurant.id),
      generateProduct(restaurant.id),
      generateProduct(restaurant.id),
      generateProduct(restaurant.id),
      generateProduct(restaurant.id),
      generateProduct(restaurant.id),
    ])
    .returning();

  // Create orders and order items

  type OrderItemInsert = typeof schema.orderItems.$inferInsert;
  type OrderInsert = typeof schema.orders.$inferInsert;

  const orderItemsToInsert: OrderItemInsert[] = [];
  const ordersToInsert: OrderInsert[] = [];

  for (let i = 0; i < 200; i++) {
    const orderId = createCuid2();

    const orderProducts = faker.helpers.arrayElements(availableProducts, {
      min: 1,
      max: 3,
    });

    let orderTotalInCents = 0;

    for (const orderProduct of orderProducts) {
      const quantity = faker.number.int({ min: 1, max: 3 });

      orderTotalInCents += orderProduct.priceInCents * quantity;

      orderItemsToInsert.push({
        orderId,
        productId: orderProduct.id,
        priceInCents: orderProduct.priceInCents,
        quantity,
      });
    }

    ordersToInsert.push({
      id: orderId,
      customerId: faker.helpers.arrayElement([customer1?.id, customer2?.id]),
      restaurantId: restaurant.id,
      totalInCents: orderTotalInCents,
      status: faker.helpers.arrayElement(orderStatus),
      createdAt: dayjs(faker.date.recent({ days: 40 })).format(
        "YYYY-MM-DD HH:mm:ss"
      ),
    });
  }

  await db.insert(schema.orders).values(ordersToInsert);
  await db.insert(schema.orderItems).values(orderItemsToInsert);

  console.log("Database seeded successfully!");
}

main();
