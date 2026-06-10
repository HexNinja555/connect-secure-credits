import React, { useState } from "react";
import { Layers } from "lucide-react";
import { useToast } from "@/lib/toast";

export default function Footer({ go }: { go: (v: string) => void }) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [sms, setSms] = useState(true);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setBusy(true);
    try {
      await fetch("https://famous.ai/api/crm/6a29adcd142dfa64ca5c4fb7/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone: phone || undefined, sms_opt_in: sms, source: "footer-signup", tags: ["newsletter"] }),
      });
      toast("You're subscribed to LedgerMatch updates!");
      setEmail(""); setPhone("");
    } catch { toast("Something went wrong", "error"); }
    setBusy(false);
  };

  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-6 py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2 font-bold text-white text-lg mb-3">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-blue-600 to-teal-500"><Layers className="h-4 w-4" /></span>
            LedgerMatch
          </div>
          <p className="text-sm text-slate-400">The trusted marketplace connecting businesses with verified professionals through a secure virtual credit ledger.</p>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3 text-sm">Platform</h4>
          <ul className="space-y-2 text-sm">
            <li><button onClick={() => go("home")} className="hover:text-white">Home</button></li>
            <li><button onClick={() => go("pricing")} className="hover:text-white">Pricing</button></li>
            <li><button onClick={() => go("about")} className="hover:text-white">About</button></li>
            <li><button onClick={() => go("contact")} className="hover:text-white">Contact</button></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3 text-sm">Get started</h4>
          <ul className="space-y-2 text-sm">
            <li><button onClick={() => go("signup")} className="hover:text-white">Join as Business</button></li>
            <li><button onClick={() => go("signup")} className="hover:text-white">Join as Individual</button></li>
            <li><button onClick={() => go("login")} className="hover:text-white">Log in</button></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3 text-sm">Stay in the loop</h4>
          <form onSubmit={submit} className="space-y-2">
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="Email address" className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" placeholder="Phone number (optional)" className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <label className="flex items-start gap-2 text-xs text-slate-400">
              <input type="checkbox" checked={sms} onChange={(e) => setSms(e.target.checked)} className="mt-0.5" />
              <span>Text me updates. Msg &amp; data rates may apply. Reply STOP to unsubscribe.</span>
            </label>
            <button disabled={busy} className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{busy ? "Subscribing..." : "Subscribe"}</button>
          </form>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">© {new Date().getFullYear()} LedgerMatch. All rights reserved. Virtual credits only — real payments handled externally.</div>
    </footer>
  );
}
