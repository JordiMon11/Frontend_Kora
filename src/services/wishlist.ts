import { api, ApiError } from "./http";
import type { WishlistProduct } from "@/types/wishlist";

export async function getWishlist(): Promise<WishlistProduct[]> {
  try {
    return (await api<WishlistProduct[]>("/wishlist")) ?? [];
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return [];
    throw error;
  }
}

export function addToWishlist(productId: number) {
  return api<WishlistProduct>(`/wishlist/${productId}`, { method: "POST" });
}

export function removeFromWishlist(productId: number) {
  return api(`/wishlist/${productId}`, { method: "DELETE" });
}
