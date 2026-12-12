export type ReportStatus = "PENDING" | "READ" | "REPLIED" | "CLOSED";

/** Mensaje del formulario de contacto. */
export type Report = {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ReportStatus;
  createdAt: string;
  adminReply: string | null;
  repliedAt: string | null;
};

/** Carga masiva de fotos por URL. */
export type BulkImageEntry = { productId: number; urls: string[]; replace?: boolean };
export type BulkImagePreviewRow = {
  productId: number;
  productName: string;
  urlCount: number;
  currentImages: number;
  found: boolean;
};
export type BulkImagePreview = { totalUrls: number; productsNotFound: number; detail: BulkImagePreviewRow[] };
export type BulkImageResult = { inserted: number; skipped: number; errors: string[]; ok: boolean };
