"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ActionForm, Field, type FormState } from "@/components/ActionForm";
import { AuthShell } from "@/components/layout/AuthShell";
import { IconFaceId } from "@/components/layout/Icons";
import {
  defaultPasskeyName,
  generatePasskeyAccountPassword,
  isPasskeySupported,
  passkeyErrorMessage,
} from "@/lib/auth/passkey";
import { signupErrorMessage, validatePasskeySignup, validateSignup } from "@/lib/auth/signup-form";
import { getSupabase } from "@/lib/supabase/client";

type SignupMode = "password" | "faceid";

export default function SignupPage() {
  const router = useRouter();
  const [mode, setMode] = useState<SignupMode>("password");
  const [passkeySupported, setPasskeySupported] = useState(false);
  const [createdWithoutPasskey, setCreatedWithoutPasskey] = useState(false);
  const [retryBusy, setRetryBusy] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);

  useEffect(() => {
    setPasskeySupported(isPasskeySupported());
  }, []);

  async function enrollPasskey(): Promise<{ ok: true } | { ok: false; error: string }> {
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.registerPasskey();
    if (error) return { ok: false, error: passkeyErrorMessage(error, "register") };
    if (data?.id) {
      void supabase.auth.passkey.update({ passkeyId: data.id, friendlyName: defaultPasskeyName() }).catch(() => undefined);
    }
    return { ok: true };
  }

  async function signupWithPassword(_prev: FormState, fd: FormData): Promise<FormState> {
    const v = validateSignup({
      email: String(fd.get("email") ?? ""),
      prenom: String(fd.get("prenom") ?? ""),
      nom: String(fd.get("nom") ?? ""),
      password: String(fd.get("password") ?? ""),
      confirm: String(fd.get("confirm") ?? ""),
    });
    if (!v.ok) return { error: v.error };
    const alsoFaceId = fd.get("enableFaceId") === "on";
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.signUp({
      email: v.value.email,
      password: v.value.password,
      options: { data: { name: v.value.name } },
    });
    if (error) return { error: signupErrorMessage(error.message) };
    if (!data.session) {
      // Confirmation par e-mail encore active dans Supabase : la personne doit d'abord cliquer le lien.
      return { message: "Demande enregistrée. Confirmez votre adresse e-mail, puis attendez la validation de l'administrateur." };
    }
    void supabase.functions.invoke("notify", { body: { event: "signup" } }).catch(() => undefined);
    if (alsoFaceId) {
      const enrolled = await enrollPasskey();
      if (!enrolled.ok) {
        setCreatedWithoutPasskey(true);
        setRetryError(enrolled.error);
        return null;
      }
    }
    router.replace("/pending");
    return null;
  }

  async function signupWithFaceId(_prev: FormState, fd: FormData): Promise<FormState> {
    if (!isPasskeySupported()) {
      return { error: "Cet appareil ou navigateur ne prend pas en charge Face ID / Passkey." };
    }
    const v = validatePasskeySignup({
      email: String(fd.get("email") ?? ""),
      prenom: String(fd.get("prenom") ?? ""),
      nom: String(fd.get("nom") ?? ""),
    });
    if (!v.ok) return { error: v.error };
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.signUp({
      email: v.value.email,
      password: generatePasskeyAccountPassword(),
      options: { data: { name: v.value.name } },
    });
    if (error) return { error: signupErrorMessage(error.message) };
    if (!data.session) {
      return {
        message:
          "Demande enregistrée. Confirmez votre adresse e-mail, puis utilisez « Mot de passe oublié » ou activez Face ID dans Paramètres.",
      };
    }
    void supabase.functions.invoke("notify", { body: { event: "signup" } }).catch(() => undefined);
    const enrolled = await enrollPasskey();
    if (!enrolled.ok) {
      setCreatedWithoutPasskey(true);
      setRetryError(enrolled.error);
      return null;
    }
    router.replace("/pending");
    return null;
  }

  async function retryFaceId() {
    setRetryBusy(true);
    setRetryError(null);
    const enrolled = await enrollPasskey();
    setRetryBusy(false);
    if (!enrolled.ok) {
      setRetryError(enrolled.error);
      return;
    }
    router.replace("/pending");
  }

  if (createdWithoutPasskey) {
    return (
      <AuthShell
        title="Activer Face ID"
        intro="Votre demande de compte a bien été enregistrée, mais Face ID n'a pas encore été activé sur cet appareil."
      >
        {retryError && (
          <p role="alert" className="rounded-md border border-danger/30 bg-danger-bg p-2.5 text-sm text-danger">
            {retryError}
          </p>
        )}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            className="btn btn-primary h-10 w-full justify-center gap-2"
            disabled={retryBusy}
            onClick={() => void retryFaceId()}
          >
            <IconFaceId size={18} />
            {retryBusy ? "Enregistrement Face ID…" : "Réessayer avec Face ID"}
          </button>
          <button type="button" className="btn w-full justify-center" onClick={() => router.replace("/pending")}>
            Continuer sans Face ID
          </button>
        </div>
        <p className="text-[13px] text-ink-3">
          Vous pourrez toujours activer Face ID dans Paramètres ou définir un mot de passe via « Mot de passe oublié ».
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Créer un compte"
      intro="Votre demande est envoyée à l'administrateur : vous aurez accès au site dès qu'il l'aura acceptée."
    >
      {passkeySupported && (
        <div role="tablist" aria-label="Méthode d'inscription" className="grid grid-cols-2 gap-1 rounded-md border border-line bg-surface p-1">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "password"}
            onClick={() => setMode("password")}
            className={`rounded px-3 py-1.5 text-sm font-medium transition ${
              mode === "password" ? "bg-ink text-bg" : "text-ink-2 hover:text-ink"
            }`}
          >
            Mot de passe
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "faceid"}
            onClick={() => setMode("faceid")}
            className={`flex items-center justify-center gap-1.5 rounded px-3 py-1.5 text-sm font-medium transition ${
              mode === "faceid" ? "bg-ink text-bg" : "text-ink-2 hover:text-ink"
            }`}
          >
            <IconFaceId size={16} />
            Face ID
          </button>
        </div>
      )}

      {mode === "faceid" ? (
        <ActionForm key="faceid" action={signupWithFaceId} submitLabel="Créer le compte avec Face ID">
          <Field label="E-mail" name="email" type="email" autoComplete="email" />
          <Field label="Prénom" name="prenom" autoComplete="given-name" />
          <Field label="Nom" name="nom" autoComplete="family-name" />
          <p className="text-[13px] text-ink-3">
            Aucun mot de passe à retenir : votre appareil enregistrera une clé Face ID / Passkey liée à votre compte.
          </p>
        </ActionForm>
      ) : (
        <ActionForm key="password" action={signupWithPassword} submitLabel="Envoyer la demande">
          <Field label="E-mail" name="email" type="email" autoComplete="email" />
          <Field label="Prénom" name="prenom" autoComplete="given-name" />
          <Field label="Nom" name="nom" autoComplete="family-name" />
          <Field label="Mot de passe (8 caractères min.)" name="password" type="password" autoComplete="new-password" />
          <Field label="Confirmez le mot de passe" name="confirm" type="password" autoComplete="new-password" />
          {passkeySupported && (
            <label className="flex items-center gap-2.5 text-sm text-ink-2">
              <input type="checkbox" name="enableFaceId" className="h-4 w-4" />
              Activer aussi Face ID sur cet appareil
            </label>
          )}
        </ActionForm>
      )}

      <p className="text-sm text-ink-2">
        Déjà un compte ?{" "}
        <Link href="/login" className="text-ink underline underline-offset-2">
          Se connecter
        </Link>
      </p>
    </AuthShell>
  );
}
