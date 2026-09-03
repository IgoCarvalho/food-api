import { createId } from "@paralleldrive/cuid2";
import type {
  CreateOrderData,
  FindOrdersByPeriodParams,
  ListOrdersParams,
  ListOrdersResult,
  MyOrderListItem,
  OrderDetails,
  OrderRow,
  OrderStatus,
  OrdersRepository,
} from "@/modules/orders/repositories/orders-repository";

const PAGE_SIZE = 10;

export class FakeOrdersRepository implements OrdersRepository {
  readonly rows = new Map<string, OrderRow>();
  readonly details = new Map<string, OrderDetails>();
  readonly created: CreateOrderData[] = [];

  seed(order: OrderRow): this {
    this.rows.set(order.id, order);
    return this;
  }

  seedDetails(details: OrderDetails): this {
    this.details.set(details.id, details);
    return this;
  }

  findById(orderId: string, restaurantId: string): Promise<OrderRow | null> {
    const order = this.rows.get(orderId);

    if (!order || order.restaurantId !== restaurantId) {
      return Promise.resolve(null);
    }

    return Promise.resolve(order);
  }

  findByIdAndCustomerId(
    orderId: string,
    customerId: string
  ): Promise<OrderRow | null> {
    const order = this.rows.get(orderId);

    if (!order || order.customerId !== customerId) {
      return Promise.resolve(null);
    }

    return Promise.resolve(order);
  }

  updateStatus(
    orderId: string,
    restaurantId: string,
    status: OrderStatus
  ): Promise<void> {
    const order = this.rows.get(orderId);

    if (!order || order.restaurantId !== restaurantId) {
      return Promise.resolve();
    }

    this.rows.set(orderId, {
      ...order,
      status,
      updatedAt: new Date().toISOString(),
    });
    return Promise.resolve();
  }

  updateStatusByCustomer(
    orderId: string,
    customerId: string,
    status: OrderStatus
  ): Promise<void> {
    const order = this.rows.get(orderId);

    if (!order || order.customerId !== customerId) {
      return Promise.resolve();
    }

    this.rows.set(orderId, {
      ...order,
      status,
      updatedAt: new Date().toISOString(),
    });
    return Promise.resolve();
  }

  list(params: ListOrdersParams): Promise<ListOrdersResult> {
    let orders = [...this.rows.values()].filter((order) => {
      return order.restaurantId === params.restaurantId;
    });

    if (params.orderId) {
      orders = orders.filter((order) => order.id === params.orderId);
    }

    if (params.status) {
      orders = orders.filter((order) => order.status === params.status);
    }

    const start = (params.page - 1) * PAGE_SIZE;
    const pageOrders = orders.slice(start, start + PAGE_SIZE);

    return Promise.resolve({
      data: pageOrders.map((order) => ({
        orderId: order.id,
        createdAt: order.createdAt,
        status: order.status,
        total: order.totalInCents,
        customerName: "Customer",
      })),
      meta: {
        page: params.page,
        nextPage: start + PAGE_SIZE < orders.length ? params.page + 1 : null,
        pageSize: PAGE_SIZE,
        perPage: PAGE_SIZE,
        totalCount: orders.length,
      },
    });
  }

  getOrderDetails(
    orderId: string,
    restaurantId: string
  ): Promise<OrderDetails | null> {
    const order = this.rows.get(orderId);

    if (!order || order.restaurantId !== restaurantId) {
      return Promise.resolve(null);
    }

    const seeded = this.details.get(orderId);

    if (seeded) {
      return Promise.resolve(seeded);
    }

    return Promise.resolve({
      id: order.id,
      status: order.status,
      totalInCents: order.totalInCents,
      deliveryAddress: order.deliveryAddress,
      notes: order.notes,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt,
      customer: null,
      orderItems: [],
    });
  }

  findByPeriod(_params: FindOrdersByPeriodParams): Promise<OrderRow[]> {
    return Promise.resolve([...this.rows.values()]);
  }

  findManyByCustomerId(customerId: string): Promise<MyOrderListItem[]> {
    const orders = [...this.rows.values()]
      .filter((order) => order.customerId === customerId)
      .map((order) => ({
        orderId: order.id,
        status: order.status,
        totalInCents: order.totalInCents,
        createdAt: order.createdAt,
        restaurantName: "Food Store",
      }));

    return Promise.resolve(orders);
  }

  create(data: CreateOrderData): Promise<OrderRow> {
    this.created.push(data);

    const now = new Date().toISOString();
    const order: OrderRow = {
      id: createId(),
      customerId: data.customerId,
      restaurantId: data.restaurantId,
      status: "pending",
      totalInCents: data.totalInCents,
      deliveryAddress: data.deliveryAddress ?? null,
      notes: data.notes ?? null,
      paymentMethod: data.paymentMethod ?? null,
      createdAt: now,
      updatedAt: now,
    };

    this.rows.set(order.id, order);
    return Promise.resolve(order);
  }
}
