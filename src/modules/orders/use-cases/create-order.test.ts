import { describe, expect, it } from "bun:test";
import { ProductNotFoundError } from "@/modules/products/errors/product-not-found-error";
import { RestaurantNotFoundError } from "@/modules/restaurants/errors/restaurant-not-found-error";
import { makeProduct, makeRestaurant } from "@/shared/testing/builders";
import { FakeOrdersRepository } from "@/shared/testing/fakes/fake-orders-repository";
import { FakeProductsRepository } from "@/shared/testing/fakes/fake-products-repository";
import { FakeRestaurantsRepository } from "@/shared/testing/fakes/fake-restaurants-repository";
import { ProductNotAvailableError } from "../errors/product-not-available-error";
import { CreateOrderUseCase } from "./create-order";

describe("CreateOrderUseCase", () => {
  const setup = () => {
    const ordersRepository = new FakeOrdersRepository();
    const productsRepository = new FakeProductsRepository();
    const restaurantsRepository = new FakeRestaurantsRepository();
    const useCase = new CreateOrderUseCase(
      ordersRepository,
      productsRepository,
      restaurantsRepository
    );

    return {
      ordersRepository,
      productsRepository,
      restaurantsRepository,
      useCase,
    };
  };

  it("throws RestaurantNotFoundError when the restaurant does not exist", async () => {
    const { useCase } = setup();

    await expect(
      useCase.execute({
        customerId: "customer-1",
        restaurantId: "restaurant-1",
        items: [{ productId: "product-1", quantity: 1 }],
      })
    ).rejects.toThrow(RestaurantNotFoundError);
  });

  it("throws ProductNotFoundError when the product is not in the restaurant", async () => {
    const { useCase, restaurantsRepository } = setup();
    restaurantsRepository.seed(makeRestaurant());

    await expect(
      useCase.execute({
        customerId: "customer-1",
        restaurantId: "restaurant-1",
        items: [{ productId: "missing", quantity: 1 }],
      })
    ).rejects.toThrow(ProductNotFoundError);
  });

  it("throws ProductNotAvailableError when the product is inactive", async () => {
    const { useCase, restaurantsRepository, productsRepository } = setup();
    restaurantsRepository.seed(makeRestaurant());
    productsRepository.seed(makeProduct({ id: "product-1", active: false }));

    await expect(
      useCase.execute({
        customerId: "customer-1",
        restaurantId: "restaurant-1",
        items: [{ productId: "product-1", quantity: 1 }],
      })
    ).rejects.toThrow(ProductNotAvailableError);
  });

  it("creates the order with the total including the delivery fee", async () => {
    const {
      useCase,
      ordersRepository,
      restaurantsRepository,
      productsRepository,
    } = setup();
    restaurantsRepository.seed(makeRestaurant({ deliveryFee: 500 }));
    productsRepository.seed(
      makeProduct({ id: "product-1", priceInCents: 2000 })
    );
    productsRepository.seed(
      makeProduct({ id: "product-2", priceInCents: 1000 })
    );

    const result = await useCase.execute({
      customerId: "customer-1",
      restaurantId: "restaurant-1",
      deliveryAddress: "Rua A, 10",
      paymentMethod: "pix",
      items: [
        { productId: "product-1", quantity: 2 },
        { productId: "product-2", quantity: 1 },
      ],
    });

    expect(result.order.totalInCents).toBe(5500);
    expect(ordersRepository.created).toHaveLength(1);
    expect(ordersRepository.created[0]).toMatchObject({
      customerId: "customer-1",
      restaurantId: "restaurant-1",
      totalInCents: 5500,
      deliveryAddress: "Rua A, 10",
      paymentMethod: "pix",
      items: [
        { productId: "product-1", priceInCents: 2000, quantity: 2 },
        { productId: "product-2", priceInCents: 1000, quantity: 1 },
      ],
    });
  });

  it("does not add a delivery fee when the restaurant has none", async () => {
    const {
      useCase,
      ordersRepository,
      restaurantsRepository,
      productsRepository,
    } = setup();
    restaurantsRepository.seed(makeRestaurant({ deliveryFee: null }));
    productsRepository.seed(
      makeProduct({ id: "product-1", priceInCents: 2000 })
    );

    await useCase.execute({
      customerId: "customer-1",
      restaurantId: "restaurant-1",
      items: [{ productId: "product-1", quantity: 1 }],
    });

    expect(ordersRepository.created[0]?.totalInCents).toBe(2000);
  });
});
