import { api } from "./http";

export type PaymentIntent = {
  clientSecret: string;
  publishableKey: string;
  orderId: number;
  reference: string;
  amount: number;
};

/** Odoo crea (o actualiza) el pedido y su cobro en Stripe. Exige sesión (401 si no). */
export function createPaymentIntent(bagId: string) {
  return api<PaymentIntent>(`/checkout/create-payment-intent/${bagId}`, { method: "POST" });
}
