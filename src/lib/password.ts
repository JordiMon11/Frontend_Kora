// Reglas de contraseña. Son las mismas que comprueba Odoo (kora_api/models/res_users.py, PASSWORD_PATTERN).

export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{6,}$/;
export const PASSWORD_HINT = "Mínimo 6 caracteres, con mayúscula, minúscula, número y símbolo (@$!%*?&).";

export const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;
export const USERNAME_HINT = "Solo letras, números y _ (3-20 caracteres)";

export function isValidPassword(password: string) {
  return PASSWORD_PATTERN.test(password);
}

/** Fuerza orientativa de 0 a 4 para la barra de colores. */
export function passwordStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}
