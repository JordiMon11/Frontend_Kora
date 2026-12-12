import { api } from "./http";
import type { Review } from "@/types/review";

export function getReviews(productId: number) {
  return api<Review[]>(`/products/${productId}/reviews`);
}

/** Crea o actualiza la reseña del cliente para ese producto. */
export function saveReview(productId: number, rating: number, comment: string) {
  return api<Review>(`/products/${productId}/reviews`, { method: "POST", body: { rating, comment } });
}

export function deleteReview(reviewId: number) {
  return api(`/reviews/${reviewId}`, { method: "DELETE" });
}
