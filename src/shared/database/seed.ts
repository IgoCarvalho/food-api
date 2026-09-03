import type { D1Database } from "@cloudflare/workers-types";
import { faker } from "@faker-js/faker";
import { createId as createCuid2 } from "@paralleldrive/cuid2";
import dayjs from "dayjs";
import { getPlatformProxy } from "wrangler";
import { WebCryptoHasher } from "../cryptography/web-crypto-hasher";
import { buildDb } from "./client";
import { schema } from "./schema";
import { orderStatus } from "./schema/orders";

async function main() {
  const { env, dispose } = await getPlatformProxy<{ DB: D1Database }>({
    persist: true,
  });
  const db = buildDb(env.DB);

  await db.delete(schema.orderItems);
  await db.delete(schema.orders);
  await db.delete(schema.sessions);
  await db.delete(schema.products);
  await db.delete(schema.restaurants);
  await db.delete(schema.users);

  const hasher = new WebCryptoHasher();
  const password = await hasher.hash("123456");

  // Create customers

  const [customer1, customer2] = await db
    .insert(schema.users)
    .values([
      {
        fullname: faker.person.fullName(),
        username: faker.internet.username(),
        password,
        email: faker.internet.email(),
        phone: faker.phone.number(),
        role: "customer",
      },
      {
        fullname: faker.person.fullName(),
        username: faker.internet.username(),
        password,
        email: faker.internet.email(),
        phone: faker.phone.number(),
        role: "customer",
      },
    ])
    .returning({ id: schema.users.id });

  // Create manager

  const [manager] = await db
    .insert(schema.users)
    .values({
      fullname: "Food Store Manager",
      username: "admin",
      password,
      email: "admin@admin.com",
      phone: faker.phone.number(),
      role: "manager",
    })
    .returning({ id: schema.users.id });

  // Create sessions

  const sessionsToInsert: (typeof schema.sessions.$inferInsert)[] = [
    {
      userId: customer1?.id ?? "",
      restaurantId: null,
      expiresAt: dayjs().add(30, "day").format("YYYY-MM-DD HH:mm:ss"),
    },
    {
      userId: customer2?.id ?? "",
      restaurantId: null,
      expiresAt: dayjs().add(30, "day").format("YYYY-MM-DD HH:mm:ss"),
    },
  ];

  if (manager?.id) {
    sessionsToInsert.push({
      userId: manager.id,
      restaurantId: null,
      expiresAt: dayjs().add(30, "day").format("YYYY-MM-DD HH:mm:ss"),
    });
  }

  await db.insert(schema.sessions).values(sessionsToInsert);

  // Create restaurant

  const [restaurant] = await db
    .insert(schema.restaurants)
    .values({
      name: "Food Store",
      managerId: manager?.id,
      description: "A food store",
      phone: faker.phone.number(),
      address: faker.location.streetAddress(),
      cuisineType: "burgers",
      deliveryFee: 500,
      minimumOrder: 2000,
      deliveryTimeMinutes: 40,
      active: true,
      openingHours: JSON.stringify([
        { day: 1, open: "09:00", close: "22:00" },
        { day: 2, open: "09:00", close: "22:00" },
        { day: 3, open: "09:00", close: "22:00" },
        { day: 4, open: "09:00", close: "22:00" },
        { day: 5, open: "09:00", close: "22:00" },
        { day: 6, open: "10:00", close: "23:00" },
      ]),
    })
    .returning();

  if (!restaurant) {
    return;
  }

  // Create products

  const productsToInsert: (typeof schema.products.$inferInsert)[] = [];

  for (let i = 0; i < 6; i++) {
    productsToInsert.push({
      restaurantId: restaurant.id,
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      priceInCents: Number(
        faker.commerce.price({ min: 190, max: 490, dec: 0 })
      ),
      imageUrl: faker.image.url(),
      category: faker.helpers.arrayElement([
        "Burgers",
        "Sides",
        "Drinks",
        "Desserts",
      ]),
      active: true,
    });
  }

  const availableProducts = await db
    .insert(schema.products)
    .values(productsToInsert)
    .returning();

  // Create orders and order items

  const orderItemsToInsert: (typeof schema.orderItems.$inferInsert)[] = [];
  const ordersToInsert: (typeof schema.orders.$inferInsert)[] = [];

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
      totalInCents: orderTotalInCents + (restaurant.deliveryFee ?? 0),
      status: faker.helpers.arrayElement(orderStatus),
      deliveryAddress: faker.location.streetAddress(),
      notes: faker.helpers.maybe(() => faker.lorem.sentence()),
      paymentMethod: faker.helpers.arrayElement(["cash", "card", "pix"]),
      createdAt: dayjs(faker.date.recent({ days: 40 })).format(
        "YYYY-MM-DD HH:mm:ss"
      ),
    });
  }

  const insertInChunks = async (
    rows:
      | (typeof schema.orders.$inferInsert)[]
      | (typeof schema.orderItems.$inferInsert)[],
    table: typeof schema.orders | typeof schema.orderItems
  ) => {
    for (let i = 0; i < rows.length; i += 10) {
      const chunk = rows.slice(i, i + 10);
      await db.insert(table).values(chunk);
    }
  };

  await insertInChunks(ordersToInsert, schema.orders);
  await insertInChunks(orderItemsToInsert, schema.orderItems);

  await dispose();

  console.log("Database seeded successfully!");
}

main();
