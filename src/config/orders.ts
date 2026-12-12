import type { Order, OrderStatus } from "@/types/order";

// Estados del pedido (los cambia el administrador en Odoo o en /admin/pedidos).

export const ORDER_STEPS: OrderStatus[] = ["PENDING", "SHIPPED", "IN_TRANSIT", "DELIVERED"];

/** Texto que ve el cliente. */
export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Realizado",
  SHIPPED: "Enviado",
  IN_TRANSIT: "En camino",
  DELIVERED: "Entregado",
};

/** Texto del panel de administración. */
export const ADMIN_ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Pendiente",
  SHIPPED: "Enviado",
  IN_TRANSIT: "En tránsito",
  DELIVERED: "Entregado",
};

export const ORDER_STATUS_COLOR: Record<OrderStatus, string> = {
  PENDING: "#f59e0b",
  SHIPPED: "#3b82f6",
  IN_TRANSIT: "#8b5cf6",
  DELIVERED: "#10b981",
};

export const ORDER_STATUS_BADGE: Record<OrderStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700 border border-amber-200",
  SHIPPED: "bg-blue-50 text-blue-700 border border-blue-200",
  IN_TRANSIT: "bg-purple-50 text-purple-700 border border-purple-200",
  DELIVERED: "bg-green-50 text-green-700 border border-green-200",
};

/** Parte del plazo de entrega que se da por recorrida en cada estado. */
const STATUS_PROGRESS: Record<OrderStatus, number> = {
  PENDING: 0,
  SHIPPED: 0.35,
  IN_TRANSIT: 0.7,
  DELIVERED: 1,
};

/** Días de entrega si Odoo no envía otro valor (Kora > Configuración). */
export const DEFAULT_DELIVERY_DAYS = 7;

export function orderStepIndex(status: OrderStatus) {
  return Math.max(0, ORDER_STEPS.indexOf(status));
}

export function nextOrderStatus(status: OrderStatus): OrderStatus | null {
  const i = ORDER_STEPS.indexOf(status);
  return i >= 0 && i < ORDER_STEPS.length - 1 ? ORDER_STEPS[i + 1] : null;
}

export function deliveryProgress(order: Order) {
  const totalDays = order.deliveryDays ?? DEFAULT_DELIVERY_DAYS;
  const ratio = STATUS_PROGRESS[order.status] ?? 0;
  const daysLeft = order.status === "DELIVERED" ? 0 : Math.max(1, totalDays - Math.round(ratio * totalDays));
  return { daysLeft, percent: Math.round(ratio * 100) };
}

export function formatDate(date: string | Date, options: Intl.DateTimeFormatOptions = { day: "2-digit", month: "long", year: "numeric" }) {
  return new Date(date).toLocaleDateString("es-ES", options);
}

export function expectedDeliveryDate(order: Order) {
  const date = new Date(order.date);
  date.setDate(date.getDate() + (order.deliveryDays ?? DEFAULT_DELIVERY_DAYS));
  return formatDate(date);
}
