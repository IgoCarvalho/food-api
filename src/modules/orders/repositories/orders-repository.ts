import type { orderStatus } from "@/shared/database/schema/orders";

export type OrderStatus = (typeof orderStatus)[number];

export interface OrderRow {
  id: string;
  customerId: string | null;
  restaurantId: string;
  status: OrderStatus;
  totalInCents: number;
  createdAt: string;
  updatedAt: string;
}

export interface ListOrdersParams {
  restaurantId: string;
  customerName?: string;
  orderId?: string;
  status?: OrderStatus;
  page: number;
}

export interface OrderListItem {
  orderId: string;
  createdAt: string;
  status: OrderStatus;
  total: number;
  customerName: string;
}

export interface ListOrdersResult {
  data: OrderListItem[];
  meta: {
    page: number;
    nextPage: number | null;
    pageSize: number;
    perPage: number;
    totalCount: number;
  };
}

export interface FindOrdersByPeriodParams {
  restaurantId: string;
  from: string;
  to?: string;
  status?: OrderStatus;
}

export interface OrderDetails {
  id: string;
  status: OrderStatus;
  totalInCents: number;
  createdAt: string;
  customer: {
    fullname: string;
    phone: string | null;
    email: string | null;
  } | null;
  orderItems: Array<{
    id: string;
    priceInCents: number;
    quantity: number;
    product: { name: string } | null;
  }>;
}

export interface OrdersRepository {
  findById(orderId: string, restaurantId: string): Promise<OrderRow | null>;
  updateStatus(
    orderId: string,
    restaurantId: string,
    status: OrderStatus
  ): Promise<void>;
  list(params: ListOrdersParams): Promise<ListOrdersResult>;
  getOrderDetails(
    orderId: string,
    restaurantId: string
  ): Promise<OrderDetails | null>;
  findByPeriod(params: FindOrdersByPeriodParams): Promise<OrderRow[]>;
}
