import Cookies from "js-cookie";
import { api, ApiError } from "./http";
import type { AddBagItemRequest, BagType } from "@/types/bag";

// La bolsa vive en Odoo. La web recuerda su id en la cookie "bagId" (sirve igual
// para invitados y para clientes con sesión). Al pagar, Odoo asigna la bolsa al cliente.

const BAG_COOKIE = "bagId";
const BAG_COOKIE_MINUTES = 30;

export function getBagIdFromCookie() {
  return Cookies.get(BAG_COOKIE);
}

export function removeBagIdCookie() {
  Cookies.remove(BAG_COOKIE);
}

function rememberBag(bag: BagType | null) {
  if (bag?.id && bag.status === "ACTIVE") {
    Cookies.set(BAG_COOKIE, String(bag.id), {
      expires: new Date(Date.now() + BAG_COOKIE_MINUTES * 60 * 1000),
      sameSite: "lax",
    });
  } else {
    removeBagIdCookie();
  }
  return bag;
}

function isUnauthorized(error: unknown) {
  return error instanceof ApiError && error.status === 401;
}

async function getCookieBag(): Promise<BagType | null> {
  const bagId = getBagIdFromCookie();
  if (!bagId) return null;
  try {
    const bag = await api<BagType>(`/bag/${bagId}`);
    return bag.status === "ACTIVE" ? bag : rememberBag(null);
  } catch {
    return rememberBag(null);
  }
}

/** Bolsa actual (o null si no hay ninguna). */
export async function getCurrentBag(): Promise<BagType | null> {
  const bag = await getCookieBag();
  if (bag) return bag;
  try {
    return rememberBag(await api<BagType | null>("/bag/me"));
  } catch {
    return null; // sin sesión y sin bolsa de invitado
  }
}

/** Bolsa actual; si no existe la crea (del cliente si tiene sesión, de invitado si no). */
export async function getOrCreateBag(): Promise<BagType> {
  const bag = await getCookieBag();
  if (bag) return bag;
  let created: BagType;
  try {
    created = await api<BagType>("/bag/me", { method: "POST" });
  } catch (error) {
    if (!isUnauthorized(error)) throw error;
    created = await api<BagType>("/bag/guest", { method: "POST" });
  }
  rememberBag(created);
  return created;
}

export async function addBagItem(item: AddBagItemRequest): Promise<BagType | null> {
  const add = async () => {
    const bag = await getOrCreateBag();
    return rememberBag(await api<BagType>("/bag/items", { method: "POST", body: { ...item, bagId: bag.id } }));
  };
  try {
    return await add();
  } catch (error) {
    // La bolsa caducó entre medias: se empieza una nueva y se reintenta una vez.
    if (error instanceof ApiError && /expirad|activa/i.test(error.message)) {
      removeBagIdCookie();
      return add();
    }
    throw error;
  }
}

export async function deleteBagItem(itemId: number) {
  return rememberBag(await api<BagType | null>(`/bag/items/${itemId}`, { method: "DELETE" }));
}

export async function updateBagItemQuantity(itemId: number, quantity: number) {
  return rememberBag(await api<BagType | null>(`/bag/items/${itemId}`, { method: "PATCH", body: { quantity } }));
}
