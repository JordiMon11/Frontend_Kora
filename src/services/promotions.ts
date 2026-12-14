import { api } from "./http";
import type { AppliedPromotion } from "@/types/promotion";

/** Aplica el código a la bolsa: Odoo ajusta el importe que cobrará Stripe. */
export function applyPromotion(code: string, orderTotal: number, bagId?: string) {
  return api<AppliedPromotion>("/api/promotions/apply", { method: "POST", body: { code, orderTotal, bagId } });
}

export function removePromotion(bagId: string) {
  return api<{ removed: boolean; total: number }>("/api/promotions/remove", { method: "POST", body: { bagId } });
}
