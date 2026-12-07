"use client";
import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMsg(""); setError(false);
    try {
      const { error: resetError } = await supabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
      if (resetError) throw resetError;
      setMsg("If an account exists for this email, a password recovery link has been requested. Check your inbox and spam folder.");
    } catch (err) { setError(true); setMsg(err?.message || "Unable to request password recovery. Please try again later."); }
    finally { setBusy(false); }
  }
  return <main className="auth-shell"><section className="auth-card"><div className="eyebrow">ACCOUNT RECOVERY</div><h1>Forgot your password?</h1><p className="muted">Enter your registered email address. We&apos;ll request a secure password reset link.</p><form onSubmit={submit} className="recovery-form"><label>Email address<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" /></label><button className="primary full" disabled={busy}>{busy?"Sending request…":"Send reset link"}</button></form>{msg&&<div role="status" className={`notice${error?" error":""}`}>{msg}</div>}<p className="recovery-back"><Link href="/login">← Back to sign in</Link></p><p className="tiny">If email delivery is rate-limited, wait before requesting another link or contact the portal administrator.</p></section></main>;
}
