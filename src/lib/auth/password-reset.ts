// Validation et messages pour « Mot de passe oublié » et la réinitialisation par e-mail.
import { z } from "zod";

const emailSchema = z.string().trim().toLowerCase().pipe(z.email("Adresse e-mail invalide."));

export function validateResetEmail(email: string): { ok: true; email: string } | { ok: false; error: string } {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Adresse e-mail invalide." };
  return { ok: true, email: parsed.data };
}

export function validateNewPassword(input: {
  password: string;
  confirm: string;
}): { ok: true } | { ok: false; error: string } {
  if (input.password.length < 8) return { ok: false, error: "Le mot de passe doit contenir au moins 8 caractères." };
  if (input.password.length > 200) return { ok: false, error: "Le mot de passe est trop long." };
  if (input.password !== input.confirm) return { ok: false, error: "Les deux mots de passe ne correspondent pas." };
  return { ok: true };
}

/** Adresse de retour envoyée dans l'e-mail de réinitialisation (avec « / » final pour GitHub Pages). */
export function resetRedirectUrl(origin: string, basePath: string): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const cleanBase = basePath.replace(/\/+$/, "");
  return `${cleanOrigin}${cleanBase}/reset-password/`;
}

/** Lit une éventuelle erreur renvoyée par Supabase dans le hash ou la query de /reset-password. */
export function parseRecoveryError(hash: string, search: string): string | null {
  const sources = [hash.replace(/^#/, ""), search.replace(/^\?/, "")];
  for (const raw of sources) {
    if (!raw) continue;
    const params = new URLSearchParams(raw);
    const error = params.get("error");
    const code = params.get("error_code");
    const description = params.get("error_description") ?? "";
    if (!error && !code) continue;
    if (code === "otp_expired" || /expired|invalid/i.test(description)) {
      return "Ce lien de réinitialisation a expiré ou a déjà été utilisé. Demandez un nouveau lien.";
    }
    return "Ce lien de réinitialisation n'est pas valide. Demandez un nouveau lien.";
  }
  return null;
}

export function resetRequestErrorMessage(message: string): string {
  if (/rate limit|for security purposes/i.test(message)) {
    return "Trop de demandes. Patientez quelques instants avant de réessayer.";
  }
  return "Envoi de l'e-mail impossible pour le moment. Réessayez plus tard.";
}

export function resetUpdateErrorMessage(message: string): string {
  if (/same password|different from the old password/i.test(message)) {
    return "Le nouveau mot de passe doit être différent de l'ancien.";
  }
  if (/weak password|at least/i.test(message)) {
    return "Le mot de passe doit contenir au moins 8 caractères.";
  }
  if (/session|expired|not authenticated/i.test(message)) {
    return "Votre lien de réinitialisation a expiré. Demandez un nouveau lien.";
  }
  return "Le mot de passe n'a pas pu être modifié. Réessayez plus tard.";
}
