export type OrderStatus = "PENDING" | "SHIPPED" | "IN_TRANSIT" | "DELIVERED";

export type OrderItem = {
  id: number;
  productName: string;
  productImage: string;
  sizeName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
};

export type Order = {
  id: number;
  /** Número del pedido en Odoo, p. ej. KOR-000012. */
  reference: string;
  date: string;
  total: number;
  status: OrderStatus;
  deliveryDays: number;
  items: OrderItem[];
  userName?: string;
  userEmail?: string;
  userAddress?: string;
  promoCode?: string;
  promoDescription?: string;
  promoDiscountType?: "PERCENTAGE" | "FIXED";
  promoDiscountValue?: number;
  promoSaving?: number;
};
