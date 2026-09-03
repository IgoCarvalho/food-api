import { describe, expect, it } from "bun:test";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { makeOrder } from "@/shared/testing/builders";
import { FakeOrdersRepository } from "@/shared/testing/fakes/fake-orders-repository";
import { OrderNotFoundError } from "../errors/order-not-found-error";
import { GetOrderDetailsUseCase } from "./get-order-details";
import { ListMyOrdersUseCase } from "./list-my-orders";
import { ListOrdersUseCase } from "./list-orders";

describe("ListOrdersUseCase", () => {
  const setup = () => {
    const ordersRepository = new FakeOrdersRepository();
    const useCase = new ListOrdersUseCase(ordersRepository);

    return { ordersRepository, useCase };
  };

  it("throws UnauthorizedError without restaurantId", async () => {
    const { useCase } = setup();

    await expect(useCase.execute({})).rejects.toThrow(UnauthorizedError);
  });

  it("lists only orders of the restaurant", async () => {
    const { ordersRepository, useCase } = setup();
    ordersRepository.seed(
      makeOrder({
        id: "order-1",
        restaurantId: "restaurant-1",
        status: "pending",
      })
    );
    ordersRepository.seed(
      makeOrder({
        id: "order-2",
        restaurantId: "restaurant-2",
        status: "pending",
      })
    );

    const result = await useCase.execute({ restaurantId: "restaurant-1" });

    expect(result.data).toHaveLength(1);
    expect(result.data[0]?.orderId).toBe("order-1");
    expect(result.meta.totalCount).toBe(1);
  });

  it("filters by status and paginates", async () => {
    const { ordersRepository, useCase } = setup();
    ordersRepository.seed(
      makeOrder({
        id: "order-1",
        restaurantId: "restaurant-1",
        status: "pending",
      })
    );
    ordersRepository.seed(
      makeOrder({
        id: "order-2",
        restaurantId: "restaurant-1",
        status: "delivered",
      })
    );

    const result = await useCase.execute({
      restaurantId: "restaurant-1",
      status: "pending",
      page: 1,
    });

    expect(result.data).toHaveLength(1);
    expect(result.data[0]?.orderId).toBe("order-1");
  });
});

describe("ListMyOrdersUseCase", () => {
  const setup = () => {
    const ordersRepository = new FakeOrdersRepository();
    const useCase = new ListMyOrdersUseCase(ordersRepository);

    return { ordersRepository, useCase };
  };

  it("throws UnauthorizedError without userId", async () => {
    const { useCase } = setup();

    await expect(useCase.execute({})).rejects.toThrow(UnauthorizedError);
  });

  it("returns only the orders of the customer", async () => {
    const { ordersRepository, useCase } = setup();
    ordersRepository.seed(
      makeOrder({ id: "order-1", customerId: "customer-1" })
    );
    ordersRepository.seed(
      makeOrder({ id: "order-2", customerId: "customer-2" })
    );

    const result = await useCase.execute({ userId: "customer-1" });

    expect(result.orders).toHaveLength(1);
    expect(result.orders[0]?.orderId).toBe("order-1");
  });
});

describe("GetOrderDetailsUseCase", () => {
  const setup = () => {
    const ordersRepository = new FakeOrdersRepository();
    const useCase = new GetOrderDetailsUseCase(ordersRepository);

    return { ordersRepository, useCase };
  };

  it("throws UnauthorizedError without restaurantId", async () => {
    const { useCase } = setup();

    await expect(useCase.execute({ orderId: "order-1" })).rejects.toThrow(
      UnauthorizedError
    );
  });

  it("throws OrderNotFoundError when the order does not exist", async () => {
    const { useCase } = setup();

    await expect(
      useCase.execute({ orderId: "order-1", restaurantId: "restaurant-1" })
    ).rejects.toThrow(OrderNotFoundError);
  });

  it("returns the order details", async () => {
    const { ordersRepository, useCase } = setup();
    ordersRepository.seed(
      makeOrder({ id: "order-1", restaurantId: "restaurant-1" })
    );
    ordersRepository.seedDetails({
      id: "order-1",
      status: "pending",
      totalInCents: 2500,
      deliveryAddress: null,
      notes: null,
      paymentMethod: "pix",
      createdAt: "2026-01-01T00:00:00.000Z",
      customer: { fullname: "John Doe", phone: null, email: null },
      orderItems: [
        {
          id: "item-1",
          priceInCents: 2000,
          quantity: 1,
          product: { name: "Burger" },
        },
      ],
    });

    const result = await useCase.execute({
      orderId: "order-1",
      restaurantId: "restaurant-1",
    });

    expect(result.order.id).toBe("order-1");
    expect(result.order.customer?.fullname).toBe("John Doe");
    expect(result.order.orderItems).toHaveLength(1);
  });
});
