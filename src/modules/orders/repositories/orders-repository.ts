import type { orderStatus } from "@/shared/database/schema/orders";

export type OrderStatus = (typeof orderStatus)[number];

export interface OrderRow {
  id: string;
  customerId: string | null;
  restaurantId: string;
  status: OrderStatus;
  totalInCents: number;
  deliveryAddress: string | null;
  notes: string | null;
  paymentMethod: string | null;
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
  deliveryAddress: string | null;
  notes: string | null;
  paymentMethod: string | null;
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

export interface CreateOrderItemData {
  productId: string;
  priceInCents: number;
  quantity: number;
}

export interface CreateOrderData {
  customerId: string;
  restaurantId: string;
  totalInCents: number;
  deliveryAddress?: string | null;
  notes?: string | null;
  paymentMethod?: string | null;
  items: CreateOrderItemData[];
}

export interface MyOrderListItem {
  orderId: string;
  status: OrderStatus;
  totalInCents: number;
  createdAt: string;
  restaurantName: string;
}

export interface OrdersRepository {
  findById(orderId: string, restaurantId: string): Promise<OrderRow | null>;
  findByIdAndCustomerId(
    orderId: string,
    customerId: string
  ): Promise<OrderRow | null>;
  updateStatus(
    orderId: string,
    restaurantId: string,
    status: OrderStatus
  ): Promise<void>;
  updateStatusByCustomer(
    orderId: string,
    customerId: string,
    status: OrderStatus
  ): Promise<void>;
  list(params: ListOrdersParams): Promise<ListOrdersResult>;
  getOrderDetails(
    orderId: string,
    restaurantId: string
  ): Promise<OrderDetails | null>;
  findByPeriod(params: FindOrdersByPeriodParams): Promise<OrderRow[]>;
  findManyByCustomerId(customerId: string): Promise<MyOrderListItem[]>;
  create(data: CreateOrderData): Promise<OrderRow>;
}
