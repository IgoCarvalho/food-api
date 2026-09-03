import { describe, expect, it } from "bun:test";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { makeOrder } from "@/shared/testing/builders";
import { FakeOrdersRepository } from "@/shared/testing/fakes/fake-orders-repository";
import { OrderNotDeliveringError } from "../errors/order-not-delivering-error";
import { OrderNotFoundError } from "../errors/order-not-found-error";
import { OrderNotPendingError } from "../errors/order-not-pending-error";
import { OrderNotProcessingError } from "../errors/order-not-processing-error";
import { ApproveOrderUseCase } from "./approve-order";
import { DeliverOrderUseCase } from "./deliver-order";
import { DispatchOrderUseCase } from "./dispatch-order";

describe("ApproveOrderUseCase", () => {
  const setup = () => {
    const ordersRepository = new FakeOrdersRepository();
    const useCase = new ApproveOrderUseCase(ordersRepository);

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

  it("throws OrderNotPendingError when the order is not pending", async () => {
    const { ordersRepository, useCase } = setup();
    ordersRepository.seed(
      makeOrder({
        id: "order-1",
        restaurantId: "restaurant-1",
        status: "processing",
      })
    );

    await expect(
      useCase.execute({ orderId: "order-1", restaurantId: "restaurant-1" })
    ).rejects.toThrow(OrderNotPendingError);
  });

  it("moves a pending order to processing", async () => {
    const { ordersRepository, useCase } = setup();
    ordersRepository.seed(
      makeOrder({
        id: "order-1",
        restaurantId: "restaurant-1",
        status: "pending",
      })
    );

    await useCase.execute({ orderId: "order-1", restaurantId: "restaurant-1" });

    expect(ordersRepository.rows.get("order-1")?.status).toBe("processing");
  });
});

describe("DispatchOrderUseCase", () => {
  const setup = () => {
    const ordersRepository = new FakeOrdersRepository();
    const useCase = new DispatchOrderUseCase(ordersRepository);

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

  it("throws OrderNotProcessingError when the order is not being processed", async () => {
    const { ordersRepository, useCase } = setup();
    ordersRepository.seed(
      makeOrder({
        id: "order-1",
        restaurantId: "restaurant-1",
        status: "pending",
      })
    );

    await expect(
      useCase.execute({ orderId: "order-1", restaurantId: "restaurant-1" })
    ).rejects.toThrow(OrderNotProcessingError);
  });

  it("moves a processing order to delivering", async () => {
    const { ordersRepository, useCase } = setup();
    ordersRepository.seed(
      makeOrder({
        id: "order-1",
        restaurantId: "restaurant-1",
        status: "processing",
      })
    );

    await useCase.execute({ orderId: "order-1", restaurantId: "restaurant-1" });

    expect(ordersRepository.rows.get("order-1")?.status).toBe("delivering");
  });
});

describe("DeliverOrderUseCase", () => {
  const setup = () => {
    const ordersRepository = new FakeOrdersRepository();
    const useCase = new DeliverOrderUseCase(ordersRepository);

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

  it("throws OrderNotDeliveringError when the order is not being delivered", async () => {
    const { ordersRepository, useCase } = setup();
    ordersRepository.seed(
      makeOrder({
        id: "order-1",
        restaurantId: "restaurant-1",
        status: "processing",
      })
    );

    await expect(
      useCase.execute({ orderId: "order-1", restaurantId: "restaurant-1" })
    ).rejects.toThrow(OrderNotDeliveringError);
  });

  it("moves a delivering order to delivered", async () => {
    const { ordersRepository, useCase } = setup();
    ordersRepository.seed(
      makeOrder({
        id: "order-1",
        restaurantId: "restaurant-1",
        status: "delivering",
      })
    );

    await useCase.execute({ orderId: "order-1", restaurantId: "restaurant-1" });

    expect(ordersRepository.rows.get("order-1")?.status).toBe("delivered");
  });
});
