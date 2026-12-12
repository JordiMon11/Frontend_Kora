export type DiscountType = "PERCENTAGE" | "FIXED";

export type Promotion = {
  id: number;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number | null;
  maxUses: number | null;
  currentUses: number;
  startDate: string | null;
  endDate: string | null;
  active: boolean;
  applicableCategory: string | null;
};

export type PromotionInput = Omit<Promotion, "id" | "currentUses">;

/** Respuesta de Odoo al aplicar un código a la bolsa. */
export type AppliedPromotion = {
  valid: boolean;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  discount: number;
  newTotal: number;
};
