import { describe, expect, it } from "vitest";
import {
  defaultPasskeyName,
  generatePasskeyAccountPassword,
  passkeyErrorMessage,
} from "@/lib/auth/passkey";

describe("generatePasskeyAccountPassword", () => {
  it("génère un mot de passe aléatoire de 32 caractères", () => {
    const a = generatePasskeyAccountPassword();
    const b = generatePasskeyAccountPassword();
    expect(a).toHaveLength(32);
    expect(b).toHaveLength(32);
    expect(a).not.toBe(b);
  });
});

describe("defaultPasskeyName", () => {
  it("identifie l'appareil depuis le user-agent", () => {
    expect(defaultPasskeyName("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)")).toBe("Face ID · iPhone");
    expect(defaultPasskeyName("Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)")).toBe("Face ID · iPad");
    expect(defaultPasskeyName("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)")).toBe("Touch ID · Mac");
    expect(defaultPasskeyName("Mozilla/5.0 (Linux; Android 15)")).toBe("Biométrie · Android");
    expect(defaultPasskeyName("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("Windows Hello · PC");
    expect(defaultPasskeyName("CustomAgent/1.0")).toBe("Face ID / Passkey");
  });
});

describe("passkeyErrorMessage", () => {
  it("traduit l'annulation par l'utilisateur", () => {
    expect(passkeyErrorMessage({ code: "ERROR_CEREMONY_ABORTED" }, "signin")).toBe("Connexion avec Face ID annulée.");
    expect(passkeyErrorMessage({ code: "ERROR_CEREMONY_ABORTED" }, "register")).toBe("Enregistrement de Face ID annulé.");
  });

  it("détecte passkey désactivé sur Supabase", () => {
    expect(passkeyErrorMessage({ code: "passkey_disabled" }, "signin")).toMatch(/pas encore activé/i);
    expect(passkeyErrorMessage({ status: 404, message: "Not Found" }, "register")).toMatch(/pas encore activé/i);
  });

  it("traduit challenge expiré et appareil déjà enregistré", () => {
    expect(passkeyErrorMessage({ error_code: "webauthn_challenge_expired" }, "signin")).toMatch(/expiré/i);
    expect(passkeyErrorMessage({ code: "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED" }, "register")).toMatch(/déjà enregistré/i);
  });

  it("propose d'activer Face ID dans Paramètres si aucune clé n'est reconnue", () => {
    expect(passkeyErrorMessage({ message: "Passkey not found" }, "signin")).toMatch(/Paramètres/);
  });
});
