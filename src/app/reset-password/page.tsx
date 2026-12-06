"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ActionForm, Field, type FormState } from "@/components/ActionForm";
import { useAuth } from "@/components/auth/AuthProvider";
import { AuthShell } from "@/components/layout/AuthShell";
import { parseRecoveryError, resetUpdateErrorMessage, validateNewPassword } from "@/lib/auth/password-reset";
import { getSupabase } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const { session, loading, isGuest } = useAuth();
  const router = useRouter();
  const [linkError, setLinkError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [exchanging, setExchanging] = useState(true);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const err = parseRecoveryError(window.location.hash, window.location.search);
    if (err) {
      setLinkError(err);
      setExchanging(false);
      return;
    }

    const supabase = getSupabase();
    let cancelled = false;

    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      if (cancelled) return;
      if ((event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") && next && !next.user.is_anonymous) {
        setReady(true);
        setExchanging(false);
      }
    });

    async function init() {
      const code = new URLSearchParams(window.location.search).get("code");
      if (code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (cancelled) return;
        if (error) {
          setLinkError("Ce lien de réinitialisation a expiré ou a déjà été utilisé. Demandez un nouveau lien.");
        } else if (data.session && !data.session.user.is_anonymous) {
          setReady(true);
        }
        setExchanging(false);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session && !data.session.user.is_anonymous) {
        setReady(true);
      }
      setExchanging(false);
    }

    void init();
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  const hasRecoverySession = ready || (!loading && !!session && !isGuest);

  async function savePassword(_prev: FormState, fd: FormData): Promise<FormState> {
    const password = String(fd.get("password") ?? "");
    const confirm = String(fd.get("confirm") ?? "");
    const v = validateNewPassword({ password, confirm });
    if (!v.ok) return { error: v.error };

    const { error } = await getSupabase().auth.updateUser({ password });
    if (error) return { error: resetUpdateErrorMessage(error.message) };

    // Nettoie les paramètres de récupération de l'URL.
    window.history.replaceState(null, "", window.location.pathname);
    setDone(true);
    return { message: "Mot de passe enregistré. Vous êtes maintenant connecté." };
  }

  if (done) {
    return (
      <AuthShell
        title="Mot de passe mis à jour"
        intro="Votre nouveau mot de passe a bien été enregistré."
      >
        <button type="button" className="btn btn-primary h-10 w-full justify-center" onClick={() => router.replace("/")}>
          Accéder à Biblio B1
        </button>
      </AuthShell>
    );
  }

  if (linkError) {
    return (
      <AuthShell title="Lien expiré ou invalide">
        <p role="alert" className="rounded-md border border-danger/30 bg-danger-bg p-3 text-sm text-danger">
          {linkError}
        </p>
        <div className="flex flex-col gap-2">
          <Link href="/forgot-password" className="btn btn-primary h-10 w-full justify-center">
            Demander un nouveau lien
          </Link>
          <Link href="/login" className="text-center text-sm text-ink-2 underline underline-offset-2">
            Retour à la connexion
          </Link>
        </div>
      </AuthShell>
    );
  }

  if (loading || exchanging) {
    return (
      <AuthShell title="Nouveau mot de passe" intro="Vérification de votre lien de réinitialisation…">
        <p className="text-sm text-ink-3">Patientez un instant…</p>
      </AuthShell>
    );
  }

  if (!hasRecoverySession) {
    return (
      <AuthShell
        title="Lien requis"
        intro="Ouvrez cette page depuis le lien reçu par e-mail pour choisir un nouveau mot de passe."
      >
        <div className="flex flex-col gap-2">
          <Link href="/forgot-password" className="btn btn-primary h-10 w-full justify-center">
            Recevoir un lien par e-mail
          </Link>
          <Link href="/login" className="text-center text-sm text-ink-2 underline underline-offset-2">
            Retour à la connexion
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Nouveau mot de passe"
      intro={
        session?.user.email
          ? `Choisissez un nouveau mot de passe pour ${session.user.email}.`
          : "Choisissez votre nouveau mot de passe."
      }
    >
      <ActionForm action={savePassword} submitLabel="Enregistrer le nouveau mot de passe">
        <Field label="Nouveau mot de passe (8 caractères min.)" name="password" type="password" autoComplete="new-password" />
        <Field label="Confirmez le nouveau mot de passe" name="confirm" type="password" autoComplete="new-password" />
      </ActionForm>
    </AuthShell>
  );
}
