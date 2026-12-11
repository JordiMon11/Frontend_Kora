import Cookies from "js-cookie";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/checkout`;

export class PaymentError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// Odoo crea el pedido y el cobro de Stripe. Devuelve clientSecret y la clave publicable de Stripe.
export async function createPaymentIntent(bagId: string) {
  const token = Cookies.get("token");
  const res = await fetch(`${API_URL}/create-payment-intent/${bagId}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new PaymentError(res.status, data.error || "Error creando el pago");
  }

  return res.json();
}
