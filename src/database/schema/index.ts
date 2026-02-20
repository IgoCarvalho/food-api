import { authLinks } from "./auth-links";
import { orderItems } from "./order-items";
import { orders } from "./orders";
import { products } from "./products";
import { restaurantRelations, restaurants } from "./restaurants";
import { users } from "./users";

export const schema = {
  users,
  restaurants,
  authLinks,
  products,
  orders,
  orderItems,
};

export const schemaRelations = { restaurantRelations };
