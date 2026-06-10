import React, { useState } from "react";
import { Building2, Users, Wallet, ShieldCheck, Mail, MapPin, Phone } from "lucide-react";
import { useToast } from "@/lib/toast";

export function About({ go }: { go: (v: string) => void }) {
  return (
    <div className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-6 py-20">
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">About LedgerMatch</h1>
        <p className="mt-6 text-lg text-slate-600 dark:text-slate-300">LedgerMatch is a two-sided marketplace built to make paid professional meetings simple, fair, and transparent. We connect businesses seeking expertise with verified individuals — and protect both sides with a virtual credit ledger and escrow on every booking.</p>
        <div className="mt-12 grid sm:grid-cols-3 gap-6">
          {[[Building2, "Businesses", "Find and book the right people fast."], [Users, "Professionals", "Monetize your expertise on your terms."], [ShieldCheck, "Trust", "Every credit movement is recorded immutably."]].map(([I, t, d]: any, i) => (
            <div key={i} className="rounded-2xl p-6 ring-1 ring-slate-200 dark:ring-slate-800">
              <I className="h-8 w-8 text-blue-600 mb-3" /><h3 className="font-semibold text-slate-900 dark:text-white">{t}</h3><p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-12"><button onClick={() => go("signup")} className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white">Get started</button></div>
      </div>
    </div>
  );
}

export function Pricing({ go }: { go: (v: string) => void }) {
  const tiers = [
    { name: "Starter", credits: "500 credits", desc: "Great for trying out the platform.", features: ["Directory access", "Escrow-protected bookings", "Ledger history"] },
    { name: "Growth", credits: "2,500 credits", desc: "For active teams booking regularly.", features: ["Everything in Starter", "Priority directory placement", "CSV exports", "Faster dispute review"], featured: true },
    { name: "Scale", credits: "Custom", desc: "For high-volume organizations.", features: ["Everything in Growth", "Dedicated admin support", "Bulk credit loading", "Custom reporting"] },
  ];
  return (
    <div className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">Simple credit pricing</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-300">LedgerMatch uses <strong>virtual credits</strong>. Real payments are handled externally — once received, our admin team manually loads credits into your account balance.</p>
        </div>
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {tiers.map((t) => (
            <div key={t.name} className={`rounded-2xl p-8 ring-1 ${t.featured ? "ring-blue-600 bg-blue-50/50 dark:bg-blue-500/5 shadow-xl" : "ring-slate-200 dark:ring-slate-800"}`}>
              {t.featured && <span className="inline-block rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white mb-3">Most popular</span>}
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{t.name}</h3>
              <div className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">{t.credits}</div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t.desc}</p>
              <ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">{t.features.map((f) => <li key={f} className="flex gap-2"><Wallet className="h-4 w-4 text-teal-500 shrink-0" /> {f}</li>)}</ul>
              <button onClick={() => go("signup")} className={`mt-7 w-full rounded-xl px-5 py-3 font-semibold ${t.featured ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-slate-900 text-white dark:bg-white dark:text-slate-900"}`}>Get started</button>
            </div>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-slate-500">No real payment processing happens on LedgerMatch. Credits are added manually by an admin after external payment is confirmed.</p>
      </div>
    </div>
  );
}

export function Contact() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [sms, setSms] = useState(true);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      await fetch("https://famous.ai/api/crm/6a29adcd142dfa64ca5c4fb7/subscribe", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, name: form.name || undefined, phone: form.phone || undefined, sms_opt_in: sms, source: "contact-form", tags: ["contact"] }),
      });
      toast("Thanks! We'll be in touch shortly.");
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch { toast("Something went wrong", "error"); }
    setBusy(false);
  };
  return (
    <div className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-6 py-20 grid md:grid-cols-2 gap-12">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">Get in touch</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-300">Questions about credits, bookings, or partnerships? We'd love to hear from you.</p>
          <div className="mt-8 space-y-4 text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-3"><Mail className="h-5 w-5 text-blue-600" /> hello@ledgermatch.app</div>
            <div className="flex items-center gap-3"><Phone className="h-5 w-5 text-blue-600" /> +1 (555) 010-2050</div>
            <div className="flex items-center gap-3"><MapPin className="h-5 w-5 text-blue-600" /> 100 Market Street, San Francisco</div>
          </div>
        </div>
        <form onSubmit={submit} className="rounded-2xl ring-1 ring-slate-200 dark:ring-slate-800 p-6 space-y-4 bg-white dark:bg-slate-900">
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white" />
          <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email address" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white" />
          <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone number (optional)" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white" />
          <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help?" rows={4} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white" />
          <label className="flex items-start gap-2 text-xs text-slate-500"><input type="checkbox" checked={sms} onChange={(e) => setSms(e.target.checked)} className="mt-0.5" /> Text me updates. Msg &amp; data rates may apply. Reply STOP to unsubscribe.</label>
          <button disabled={busy} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{busy ? "Sending..." : "Send message"}</button>
        </form>
      </div>
    </div>
  );
}
