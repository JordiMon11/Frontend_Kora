import { api } from "./http";
import type { Order, OrderStatus } from "@/types/order";
import type { UserProfile } from "@/types/user";
import type { BulkImageEntry, BulkImagePreview, BulkImageResult, Report, ReportStatus } from "@/types/admin";

// Panel de administración. Odoo comprueba en cada llamada que el usuario es ADMIN.

/** Vuelve a pedir la contraseña antes de entrar al panel. */
export function verifyAdminPassword(password: string) {
  return api("/api/admin/verify", { method: "POST", body: { password } });
}

export function getUsers() {
  return api<UserProfile[]>("/api/admin/users");
}

export function getAllOrders() {
  return api<Order[]>("/api/admin/orders");
}

export function updateOrderStatus(orderId: number, status: OrderStatus) {
  return api<Order>(`/api/admin/orders/${orderId}/status`, { method: "PATCH", body: { status } });
}

export function previewBulkImages(entries: BulkImageEntry[]) {
  return api<BulkImagePreview>("/api/admin/bulk-images/preview", { method: "POST", body: entries });
}

export function insertBulkImages(entries: BulkImageEntry[]) {
  return api<BulkImageResult>("/api/admin/bulk-images", { method: "POST", body: entries });
}

export function getReports() {
  return api<Report[]>("/api/admin/reports");
}

export function updateReportStatus(reportId: number, status: ReportStatus) {
  return api<Report>(`/api/admin/reports/${reportId}/status`, { method: "PATCH", body: { status } });
}

export function replyToReport(reportId: number, reply: string) {
  return api<Report>(`/api/admin/reports/${reportId}/reply`, { method: "POST", body: { reply } });
}

export function deleteReport(reportId: number) {
  return api(`/api/admin/reports/${reportId}`, { method: "DELETE" });
}
