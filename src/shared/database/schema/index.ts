import { authLinks } from "./auth-links";
import { orderItems, orderItemsRelations } from "./order-items";
import { orders, ordersRelations } from "./orders";
import { products, productsRelations } from "./products";
import { restaurantRelations, restaurants } from "./restaurants";
import { users, usersRelations } from "./users";

export const schema = {
  users,
  restaurants,
  authLinks,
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
