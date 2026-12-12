import { api } from "./http";
import type { UserProfile } from "@/types/user";

export type ProfileUpdate = Partial<{
  name: string;
  username: string;
  email: string;
  address: string;
  photoURL: string;
}>;

export function getMyProfile() {
  return api<UserProfile>("/users/me");
}

export function updateMyProfile(changes: ProfileUpdate) {
  return api<UserProfile>("/users/me", { method: "PUT", body: changes });
}

/** Sube la foto de perfil a Odoo. */
export function uploadMyPhoto(file: File) {
  const form = new FormData();
  form.append("file", file);
  return api<UserProfile>("/users/me/photo", { method: "POST", body: form });
}
