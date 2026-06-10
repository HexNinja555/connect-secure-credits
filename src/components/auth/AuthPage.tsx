import React, { useState } from "react";
import { supabase } from "@/lib/supabase";
import { callLedger } from "@/lib/api";
import { useToast } from "@/lib/toast";
import { Layers, Building2, Users, Loader2 } from "lucide-react";

export default function AuthPage({ mode, go }: { mode: "login" | "signup"; go: (v: string) => void }) {
  const { toast } = useToast();
  const [tab, setTab] = useState<"login" | "signup">(mode);
  const [role, setRole] = useState<"business" | "individual">("business");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (forgot) {
        await supabase.auth.resetPasswordForEmail(email);
        toast("Password reset email sent (if account exists).", "info");
        setForgot(false);
      } else if (tab === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { role } } });
        if (error) throw error;
        if (data.session) {
          await new Promise((r) => setTimeout(r, 300));
          try { await callLedger("set_role", { role }); } catch { /* */ }
          toast("Account created! Let's set up your profile.");
        } else {
          toast("Account created! Check your email to confirm, then log in.", "info");
          setTab("login");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast("Welcome back!");
      }
    } catch (err: any) {
      toast(err.message || "Authentication failed", "error");
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <button onClick={() => go("home")} className="mx-auto mb-6 flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xl justify-center w-full">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-white"><Layers className="h-5 w-5" /></span>
          LedgerMatch
        </button>
        <div className="rounded-2xl bg-white dark:bg-slate-900 shadow-xl ring-1 ring-slate-200 dark:ring-slate-800 p-7">
          <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1 mb-6">
            {(["login", "signup"] as const).map((t) => (
              <button key={t} onClick={() => { setTab(t); setForgot(false); }} className={`flex-1 rounded-md py-2 text-sm font-semibold capitalize transition ${tab === t ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow" : "text-slate-500"}`}>{t === "login" ? "Log in" : "Sign up"}</button>
            ))}
          </div>

          {tab === "signup" && !forgot && (
            <div className="mb-5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">I'm joining as</label>
              <div className="grid grid-cols-2 gap-3">
                {([["business", Building2, "Business"], ["individual", Users, "Individual"]] as const).map(([r, I, label]) => (
                  <button key={r} type="button" onClick={() => setRole(r as any)} className={`rounded-xl border-2 p-4 text-center transition ${role === r ? "border-blue-600 bg-blue-50 dark:bg-blue-500/10" : "border-slate-200 dark:border-slate-700"}`}>
                    <I className={`mx-auto h-6 w-6 mb-1 ${role === r ? "text-blue-600" : "text-slate-400"}`} />
                    <div className={`text-sm font-medium ${role === r ? "text-blue-700 dark:text-blue-400" : "text-slate-600 dark:text-slate-300"}`}>{label}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
            {!forgot && (
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              </div>
            )}
            <button disabled={busy} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {forgot ? "Send reset link" : tab === "login" ? "Log in" : "Create account"}
            </button>
          </form>

          {tab === "login" && !forgot && (
            <button onClick={() => setForgot(true)} className="mt-4 w-full text-center text-sm text-blue-600 hover:underline">Forgot password?</button>
          )}
          {forgot && <button onClick={() => setForgot(false)} className="mt-4 w-full text-center text-sm text-slate-500 hover:underline">Back to login</button>}
        </div>
        <p className="mt-5 text-center text-xs text-slate-400">Demo individuals available — sign up as a Business to explore booking.</p>
      </div>
    </div>
  );
}
