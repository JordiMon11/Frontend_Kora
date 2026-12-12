import { api } from "./http";
import type { Order } from "@/types/order";

/** Pedidos pagados del cliente. */
export function getMyOrders(year?: number) {
  return api<Order[]>("/orders", { query: { year } });
}

export function getOrder(orderId: number) {
  return api<Order>(`/orders/${orderId}`);
}

/** Tras pagar: devuelve el pedido que Odoo ha confirmado para la bolsa (402 si el pago no está completo). */
export function getOrderFromBag(bagId: string, shippingAddress = "") {
  return api<Order>(`/orders/from-bag/${bagId}`, { method: "POST", body: { shippingAddress } });
}
