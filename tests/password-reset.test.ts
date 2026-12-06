import { describe, expect, it } from "vitest";
import {
  parseRecoveryError,
  resetRedirectUrl,
  resetRequestErrorMessage,
  resetUpdateErrorMessage,
  validateNewPassword,
  validateResetEmail,
} from "@/lib/auth/password-reset";

describe("validateResetEmail", () => {
  it("normalise et accepte une adresse valide", () => {
    expect(validateResetEmail("  Lea@Example.com ")).toEqual({ ok: true, email: "lea@example.com" });
  });

  it("refuse une adresse invalide", () => {
    expect(validateResetEmail("pas-un-email")).toMatchObject({ ok: false });
    expect(validateResetEmail("")).toMatchObject({ ok: false });
  });
});

describe("validateNewPassword", () => {
  it("accepte un mot de passe valide et confirmé", () => {
    expect(validateNewPassword({ password: "nouveau123", confirm: "nouveau123" })).toEqual({ ok: true });
  });

  it("refuse trop court, trop long ou confirmation différente", () => {
    expect(validateNewPassword({ password: "court", confirm: "court" })).toMatchObject({ ok: false });
    expect(validateNewPassword({ password: "a".repeat(201), confirm: "a".repeat(201) })).toMatchObject({ ok: false });
    expect(validateNewPassword({ password: "nouveau123", confirm: "autre1234" })).toEqual({
      ok: false,
      error: "Les deux mots de passe ne correspondent pas.",
    });
  });
});

describe("resetRedirectUrl", () => {
  it("construit l'URL avec basePath et slash final", () => {
    expect(resetRedirectUrl("https://biblio-b1.github.io", "/biblio-b1")).toBe(
      "https://biblio-b1.github.io/biblio-b1/reset-password/",
    );
    expect(resetRedirectUrl("http://127.0.0.1:3000/", "")).toBe("http://127.0.0.1:3000/reset-password/");
  });
});

describe("parseRecoveryError", () => {
  it("renvoie null sans erreur", () => {
    expect(parseRecoveryError("#access_token=abc&type=recovery", "")).toBeNull();
    expect(parseRecoveryError("", "")).toBeNull();
  });

  it("détecte un lien expiré dans le hash ou la query", () => {
    expect(parseRecoveryError("#error=access_denied&error_code=otp_expired", "")).toMatch(/expiré/i);
    expect(parseRecoveryError("", "?error=invalid_request&error_description=Link+expired")).toMatch(/expiré/i);
  });
});

describe("messages d'erreur de réinitialisation", () => {
  it("gère rate limit et même mot de passe", () => {
    expect(resetRequestErrorMessage("For security purposes, you can only request this after 60 seconds")).toMatch(/Trop de demandes/i);
    expect(resetUpdateErrorMessage("New password should be different from the old password")).toMatch(/différent de l'ancien/i);
  });
});
