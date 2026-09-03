import type { OrderRow } from "@/modules/orders/repositories/orders-repository";
import type { ProductRow } from "@/modules/products/repositories/products-repository";
import type { RestaurantRow } from "@/modules/restaurants/repositories/restaurants-repository";

const now = new Date().toISOString();

export function makeRestaurant(
  overrides: Partial<RestaurantRow> = {}
): RestaurantRow {
  return {
    id: "restaurant-1",
    name: "Food Store",
    managerId: "manager-1",
    description: "A food store",
    avatarUrl: null,
    coverImageUrl: null,
    phone: null,
    address: null,
    cuisineType: "burgers",
    deliveryFee: 500,
    minimumOrder: 2000,
    deliveryTimeMinutes: 40,
    active: true,
    openingHours: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

export function makeProduct(overrides: Partial<ProductRow> = {}): ProductRow {
  return {
    id: "product-1",
    name: "Burger",
    description: "A tasty burger",
    priceInCents: 2000,
    imageUrl: null,
    category: "Burgers",
    active: true,
    restaurantId: "restaurant-1",
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

export function makeOrder(overrides: Partial<OrderRow> = {}): OrderRow {
  return {
    id: "order-1",
    customerId: "customer-1",
    restaurantId: "restaurant-1",
    status: "pending",
    totalInCents: 2500,
    deliveryAddress: null,
    notes: null,
    paymentMethod: "pix",
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}
