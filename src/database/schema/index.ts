import { authLinks } from "./auth-links";
import { restaurantRelations, restaurants } from "./restaurants";
import { users } from "./users";

export const schema = { users, restaurants, authLinks };

export const schemaRelations = { restaurantRelations };
