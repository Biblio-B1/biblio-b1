// Aides pour l'authentification par Face ID / Passkey (WebAuthn via Supabase Auth).

export type PasskeyErrorLike = {
  code?: string;
  error_code?: string;
  message?: string;
  status?: number;
};

/** Le navigateur prend-il en charge WebAuthn (Face ID, Touch ID, Windows Hello, Passkeys) ? */
export function isPasskeySupported(): boolean {
  return typeof window !== "undefined" && typeof window.PublicKeyCredential !== "undefined";
}

/**
 * Mot de passe aléatoire fort utilisé en interne lors d'une inscription « Face ID uniquement » :
 * Supabase Auth exige un mot de passe à signUp() pour ouvrir la session qui enregistre la passkey.
 * L'utilisateur pourra toujours définir un mot de passe plus tard via « Mot de passe oublié ».
 */
export function generatePasskeyAccountPassword(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_";
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const b of bytes) {
    out += alphabet[b % alphabet.length];
  }
  return out;
}

/** Nom lisible proposé pour la clé enregistrée sur l'appareil courant. */
export function defaultPasskeyName(userAgent = typeof navigator !== "undefined" ? navigator.userAgent : ""): string {
  if (/iPhone/i.test(userAgent)) return "Face ID · iPhone";
  if (/iPad/i.test(userAgent)) return "Face ID · iPad";
  if (/Macintosh|Mac OS X/i.test(userAgent)) return "Touch ID · Mac";
  if (/Android/i.test(userAgent)) return "Biométrie · Android";
  if (/Windows/i.test(userAgent)) return "Windows Hello · PC";
  return "Face ID / Passkey";
}

/** Message d'erreur lisible en français pour les cérémonies WebAuthn et l'API Supabase Passkey. */
export function passkeyErrorMessage(
  error: PasskeyErrorLike | null | undefined,
  mode: "signin" | "register" | "manage",
): string {
  const code = (error?.code ?? error?.error_code ?? "").toLowerCase();
  const message = (error?.message ?? "").toLowerCase();

  if (
    code === "error_ceremony_aborted" ||
    /abort|cancel|notallowederror|the operation either timed out or was not allowed/i.test(message)
  ) {
    if (mode === "signin") return "Connexion avec Face ID annulée.";
    if (mode === "register") return "Enregistrement de Face ID annulé.";
    return "Opération Face ID annulée.";
  }

  if (
    code === "webauthn_disabled" ||
    code === "passkey_disabled" ||
    /passkey.*disabled|webauthn.*disabled|not enabled/i.test(message) ||
    error?.status === 404
  ) {
    return "Face ID / Passkey n'est pas encore activé sur le serveur Supabase.";
  }

  if (code === "webauthn_challenge_expired" || /challenge.*expired/i.test(message)) {
    return "La demande Face ID a expiré. Réessayez.";
  }

  if (code === "error_authenticator_previously_registered" || /already registered|previously registered/i.test(message)) {
    return "Cet appareil est déjà enregistré avec Face ID sur ce compte.";
  }

  if (code === "error_invalid_domain" || code === "error_invalid_rp_id" || /invalid.*rp|invalid.*domain/i.test(message)) {
    return "Face ID n'est pas disponible sur cette adresse (domaine non autorisé).";
  }

  if (
    code === "error_authenticator_missing_user_verification_support" ||
    code === "error_authenticator_missing_discoverable_credential_support"
  ) {
    return "Cet appareil ou navigateur ne prend pas en charge la connexion par Face ID / Passkey.";
  }

  if (/rate limit/i.test(message)) {
    return "Trop de tentatives. Réessayez dans quelques minutes.";
  }

  if (mode === "signin" && /not found|no passkey|invalid|credential/i.test(message)) {
    return "Aucune clé Face ID reconnue. Connectez-vous avec votre mot de passe puis activez Face ID dans Paramètres.";
  }

  if (mode === "signin") return "Connexion avec Face ID impossible pour le moment.";
  if (mode === "register") return "Impossible d'enregistrer Face ID pour le moment.";
  return "Impossible de modifier vos clés Face ID pour le moment.";
}
