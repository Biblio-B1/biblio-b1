"use client";

import Link from "next/link";
import { ActionForm, Field, type FormState } from "@/components/ActionForm";
import { AuthShell } from "@/components/layout/AuthShell";
import { resetRedirectUrl, resetRequestErrorMessage, validateResetEmail } from "@/lib/auth/password-reset";
import { BASE_PATH } from "@/lib/site";
import { getSupabase } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  async function requestReset(_prev: FormState, fd: FormData): Promise<FormState> {
    const v = validateResetEmail(String(fd.get("email") ?? ""));
    if (!v.ok) return { error: v.error };

    const redirectTo = resetRedirectUrl(window.location.origin, BASE_PATH);
    const { error } = await getSupabase().auth.resetPasswordForEmail(v.email, { redirectTo });
    if (error) return { error: resetRequestErrorMessage(error.message) };

    return {
      message:
        "Si un compte existe avec cette adresse e-mail, un lien de réinitialisation vient d'être envoyé. Vérifiez votre boîte de réception (et vos courriers indésirables).",
    };
  }

  return (
    <AuthShell
      title="Mot de passe oublié"
      intro="Saisissez l'adresse e-mail de votre compte : vous recevrez un lien pour choisir un nouveau mot de passe."
    >
      <ActionForm action={requestReset} submitLabel="Envoyer le lien de réinitialisation">
        <Field label="E-mail du compte" name="email" type="email" autoComplete="email" />
      </ActionForm>
      <p className="text-sm text-ink-2">
        <Link href="/login" className="text-ink underline underline-offset-2">
          Retour à la connexion
        </Link>
      </p>
    </AuthShell>
  );
}
