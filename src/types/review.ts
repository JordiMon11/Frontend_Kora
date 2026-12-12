export type Review = {
  id: number;
  /** Autor de la reseña: permite mostrarle el botón de borrar. */
  userId?: number;
  userName: string;
  rating: number;
  comment: string;
  createdAt?: string;
};
