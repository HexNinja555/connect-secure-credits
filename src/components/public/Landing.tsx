import React, { useState } from "react";
import { ShieldCheck, Search, CalendarCheck, Wallet, Lock, Users, Building2, ChevronDown, Star, CheckCircle2 } from "lucide-react";

const HERO = "https://d64gsuwffb70l.cloudfront.net/6a29adcd142dfa64ca5c4fb7_1781116522016_3493745d.png";

function Section({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`mx-auto max-w-7xl px-6 ${className}`}>{children}</section>;
}

export default function Landing({ go }: { go: (v: string) => void }) {
  const [faq, setFaq] = useState<number | null>(0);
  const steps = [
    { icon: Search, title: "Discover", desc: "Businesses search a verified directory of professionals by skill, industry, rate, and availability." },
    { icon: CalendarCheck, title: "Book & escrow", desc: "Pick a slot. Credits are instantly locked in secure escrow until the meeting is confirmed." },
    { icon: ShieldCheck, title: "Confirm", desc: "Both sides confirm attendance after the call. Disputes are reviewed by our admin team." },
    { icon: Wallet, title: "Get paid", desc: "Escrow releases to the professional's earned balance, ready for payout." },
  ];
  const faqs = [
    ["How does the virtual credit system work?", "Businesses load credits (handled externally by our admin team) and spend them booking meetings. Credits move through available → escrow → earned balances, with every movement recorded in an immutable ledger."],
    ["Are real payments processed on the platform?", "No. LedgerMatch tracks virtual credits only. Real money is handled outside the platform, and an admin manually loads credits when payment is received."],
    ["What happens if a meeting doesn't take place?", "Credits stay locked in escrow until both parties confirm. If there's a disagreement, you can open a dispute and our admin team resolves it — releasing, refunding, or splitting credits."],
    ["How do professionals get paid out?", "Individuals request a payout from their earned balance. Admin approves and marks it paid once the external transfer is complete."],
  ];
  return (
    <div className="bg-white dark:bg-slate-950">
      {/* Hero */}
      <Section className="pt-16 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-400 mb-5">
            <ShieldCheck className="h-3.5 w-3.5" /> Verified professionals · Escrow-protected
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            Connect with <span className="bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">verified professionals</span>, on your schedule.
          </h1>
          <p className="mt-5 text-lg text-slate-600 dark:text-slate-300 max-w-xl">
            A two-sided marketplace for paid meetings — backed by a secure virtual credit ledger and escrow protection on every booking.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button onClick={() => go("signup")} className="rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white hover:bg-blue-700 transition shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"><Building2 className="h-5 w-5" /> Join as Business</button>
            <button onClick={() => go("signup")} className="rounded-xl bg-slate-900 dark:bg-white dark:text-slate-900 px-6 py-3.5 font-semibold text-white hover:opacity-90 transition flex items-center justify-center gap-2"><Users className="h-5 w-5" /> Join as Individual</button>
          </div>
          <div className="mt-8 flex items-center gap-6 text-sm text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-teal-500" /> Escrow on every meeting</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-teal-500" /> Immutable ledger</span>
          </div>
        </div>
        <div className="relative animate-in fade-in slide-in-from-bottom-4 duration-700">
          <img src={HERO} alt="LedgerMatch platform" className="rounded-2xl shadow-2xl ring-1 ring-slate-200 dark:ring-slate-800" />
          <div className="absolute -bottom-6 -left-4 bg-white dark:bg-slate-800 rounded-xl shadow-xl p-4 ring-1 ring-slate-200 dark:ring-slate-700 hidden sm:block">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white"><Lock className="h-4 w-4 text-amber-500" /> Escrow held</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">80 credits</div>
            <div className="text-xs text-teal-600">Released on confirmation</div>
          </div>
        </div>
      </Section>

      {/* How it works */}
      <div id="how" className="bg-slate-50 dark:bg-slate-900/40 py-20">
        <Section>
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">How LedgerMatch works</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">Four simple steps from discovery to payout, with credits protected the whole way.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={i} className="rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 mb-4"><s.icon className="h-6 w-6" /></div>
                <div className="text-xs font-bold text-blue-600 mb-1">STEP {i + 1}</div>
                <h3 className="font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{s.desc}</p>
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* Two audiences */}
      <Section className="py-20 grid md:grid-cols-2 gap-6">
        {[
          { icon: Building2, color: "blue", title: "For Businesses", points: ["Search verified professionals by skill & rate", "Book meetings with escrow-protected credits", "Track spend across an audit-ready ledger", "Get refunds automatically on declines"], cta: "Join as Business" },
          { icon: Users, color: "teal", title: "For Individuals", points: ["Build a professional profile & set your rate", "Control availability with a flexible calendar", "Earn credits held safely in escrow", "Request payouts any time from earned balance"], cta: "Join as Individual" },
        ].map((c, i) => (
          <div key={i} className="rounded-2xl p-8 ring-1 ring-slate-200 dark:ring-slate-800 bg-white dark:bg-slate-900">
            <div className={`grid h-12 w-12 place-items-center rounded-xl mb-5 ${c.color === "blue" ? "bg-blue-50 text-blue-600 dark:bg-blue-500/10" : "bg-teal-50 text-teal-600 dark:bg-teal-500/10"}`}><c.icon className="h-6 w-6" /></div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{c.title}</h3>
            <ul className="mt-5 space-y-3">
              {c.points.map((p) => <li key={p} className="flex items-start gap-2 text-slate-600 dark:text-slate-300"><CheckCircle2 className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" /> {p}</li>)}
            </ul>
            <button onClick={() => go("signup")} className={`mt-7 rounded-xl px-5 py-3 font-semibold text-white transition ${c.color === "blue" ? "bg-blue-600 hover:bg-blue-700" : "bg-teal-600 hover:bg-teal-700"}`}>{c.cta}</button>
          </div>
        ))}
      </Section>

      {/* Credit system */}
      <div className="bg-slate-900 py-20 text-white">
        <Section className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold">The virtual credit ledger</h2>
            <p className="mt-4 text-slate-300">Every credit movement is recorded immutably. Credits never disappear — they flow between available, escrow, and earned balances with a full audit trail.</p>
            <div className="mt-8 grid grid-cols-3 gap-4">
              {[["Available", "bg-blue-500"], ["Escrow", "bg-amber-500"], ["Earned", "bg-teal-500"]].map(([l, c]) => (
                <div key={l} className="rounded-xl bg-slate-800 p-4 text-center">
                  <div className={`mx-auto mb-2 h-3 w-3 rounded-full ${c}`} />
                  <div className="text-sm font-semibold">{l}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-800 p-6 ring-1 ring-slate-700 space-y-3">
            {[["Booking hold", "-80", "amber"], ["Escrow released", "+80", "teal"], ["Admin credit", "+500", "blue"], ["Payout paid", "-200", "slate"]].map(([t, a, c], i) => (
              <div key={i} className="flex items-center justify-between rounded-lg bg-slate-900/60 px-4 py-3">
                <span className="text-sm text-slate-200">{t}</span>
                <span className={`font-mono font-semibold ${c === "teal" ? "text-teal-400" : c === "amber" ? "text-amber-400" : c === "blue" ? "text-blue-400" : "text-slate-400"}`}>{a}</span>
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* Trust */}
      <Section className="py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Trust &amp; safety, built in</h2>
        </div>
        <div className="grid sm:grid-cols-3 gap-6">
          {[[ShieldCheck, "Verified profiles", "Every professional is reviewed before appearing in the directory."], [Lock, "Escrow protection", "Credits are locked until both parties confirm the meeting took place."], [Star, "Dispute resolution", "Our admin team reviews any disagreement and settles fairly."]].map(([Icon, t, d]: any, i) => (
            <div key={i} className="text-center rounded-2xl p-6 ring-1 ring-slate-200 dark:ring-slate-800">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-teal-50 dark:bg-teal-500/10 text-teal-600 mb-4"><Icon className="h-6 w-6" /></div>
              <h3 className="font-semibold text-slate-900 dark:text-white">{t}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* FAQ */}
      <div className="bg-slate-50 dark:bg-slate-900/40 py-20">
        <Section className="max-w-3xl">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white text-center mb-10">Frequently asked questions</h2>
          <div className="space-y-3">
            {faqs.map(([q, a], i) => (
              <div key={i} className="rounded-xl bg-white dark:bg-slate-800 ring-1 ring-slate-200 dark:ring-slate-700 overflow-hidden">
                <button onClick={() => setFaq(faq === i ? null : i)} className="flex w-full items-center justify-between px-5 py-4 text-left font-medium text-slate-900 dark:text-white">
                  {q} <ChevronDown className={`h-5 w-5 transition ${faq === i ? "rotate-180" : ""}`} />
                </button>
                {faq === i && <div className="px-5 pb-5 text-sm text-slate-600 dark:text-slate-300">{a}</div>}
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* CTA */}
      <Section className="py-20">
        <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-teal-500 px-8 py-16 text-center text-white">
          <h2 className="text-3xl sm:text-4xl font-bold">Ready to get started?</h2>
          <p className="mt-3 text-blue-50 max-w-xl mx-auto">Join LedgerMatch today and start connecting through secure, escrow-protected meetings.</p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
            <button onClick={() => go("signup")} className="rounded-xl bg-white px-7 py-3.5 font-semibold text-blue-700 hover:bg-blue-50">Join as Business</button>
            <button onClick={() => go("signup")} className="rounded-xl bg-blue-800/30 ring-1 ring-white/40 px-7 py-3.5 font-semibold text-white hover:bg-blue-800/50">Join as Individual</button>
          </div>
        </div>
      </Section>
    </div>
  );
}
