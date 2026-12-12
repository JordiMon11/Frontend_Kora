import Cookies from "js-cookie";

// "Recuérdame": el dispositivo queda como de confianza para ese email durante 30 días
// y no vuelve a pedir el código 2FA. Va ligado al email para que otra cuenta no lo herede.
const TRUSTED_COOKIE = "2fa_trusted";
const TRUSTED_DAYS = 30;

export function isTrustedDevice(email: string) {
  return Cookies.get(TRUSTED_COOKIE) === email;
}

export function trustDevice(email: string) {
  Cookies.set(TRUSTED_COOKIE, email, {
    expires: TRUSTED_DAYS,
    // Solo por HTTPS cuando la web va con HTTPS (en local, con http, también funciona)
    secure: window.location.protocol === "https:",
    sameSite: "strict",
  });
}
