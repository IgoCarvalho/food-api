import { orderItems, orderItemsRelations } from "./order-items";
import { orders, ordersRelations } from "./orders";
import { products, productsRelations } from "./products";
import { restaurantRelations, restaurants } from "./restaurants";
import { sessions } from "./sessions";
import { users, usersRelations } from "./users";

export const schema = {
  users,
  restaurants,
  sessions,
  products,
  orders,
  orderItems,
};

export const schemaRelations = {
  usersRelations,
  restaurantRelations,
  productsRelations,
  ordersRelations,
  orderItemsRelations,
};
