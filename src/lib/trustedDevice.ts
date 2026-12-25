import Cookies from "js-cookie";

// "Recuérdame": tras validar el código, Odoo firma este dispositivo para esa cuenta durante
// 30 días y no vuelve a pedir el código. La cookie guarda esa firma: no se puede inventar,
// solo vale junto a la contraseña correcta y se anula al cambiar o restablecer la contraseña.
const TRUSTED_COOKIE = "2fa_trusted";
const TRUSTED_DAYS = 30;

export function trustedDeviceToken() {
  return Cookies.get(TRUSTED_COOKIE);
}

export function trustDevice(token: string) {
  Cookies.set(TRUSTED_COOKIE, token, {
    expires: TRUSTED_DAYS,
    // Solo por HTTPS cuando la web va con HTTPS (en local, con http, también funciona)
    secure: window.location.protocol === "https:",
    sameSite: "strict",
  });
}
