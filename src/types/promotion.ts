export type DiscountType = "PERCENTAGE" | "FIXED";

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
