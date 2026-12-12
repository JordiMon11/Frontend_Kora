import { api } from "./http";
import type { AppliedPromotion, Promotion, PromotionInput } from "@/types/promotion";

/** Aplica el código a la bolsa: Odoo ajusta el importe que cobrará Stripe. */
export function applyPromotion(code: string, orderTotal: number, bagId?: string) {
  return api<AppliedPromotion>("/api/promotions/apply", { method: "POST", body: { code, orderTotal, bagId } });
}

export function removePromotion(bagId: string) {
  return api<{ removed: boolean; total: number }>("/api/promotions/remove", { method: "POST", body: { bagId } });
}

// ── Administración ───────────────────────────────────────────────────────

export function getPromotions() {
  return api<Promotion[]>("/api/promotions");
}

/** Crea la promoción, o la actualiza si se pasa id. */
export function savePromotion(promotion: Partial<PromotionInput>, id?: number) {
  return id
    ? api<Promotion>(`/api/promotions/${id}`, { method: "PUT", body: promotion })
    : api<Promotion>("/api/promotions", { method: "POST", body: promotion });
}

export function togglePromotion(id: number) {
  return api<Promotion>(`/api/promotions/${id}/toggle`, { method: "PATCH" });
}

export function deletePromotion(id: number) {
  return api(`/api/promotions/${id}`, { method: "DELETE" });
}
