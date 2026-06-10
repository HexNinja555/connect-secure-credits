import React, { useState } from "react";
import { Layers, Menu, X } from "lucide-react";

export default function PublicNav({ go }: { go: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const links = [
    { label: "How it works", v: "home#how" },
    { label: "Pricing", v: "pricing" },
    { label: "About", v: "about" },
    { label: "Contact", v: "contact" },
  ];
  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 flex items-center justify-between h-16">
        <button onClick={() => go("home")} className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-lg">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-white"><Layers className="h-5 w-5" /></span>
          LedgerMatch
        </button>
        <nav className="hidden md:flex items-center gap-7">
          {links.map((l) => (
            <button key={l.label} onClick={() => go(l.v)} className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 transition">{l.label}</button>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-3">
          <button onClick={() => go("login")} className="text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600">Log in</button>
          <button onClick={() => go("signup")} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition">Get started</button>
        </div>
        <button className="md:hidden text-slate-700 dark:text-slate-200" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-3 space-y-2 bg-white dark:bg-slate-900">
          {links.map((l) => <button key={l.label} onClick={() => { go(l.v); setOpen(false); }} className="block w-full text-left py-2 text-slate-700 dark:text-slate-200">{l.label}</button>)}
          <button onClick={() => { go("login"); setOpen(false); }} className="block w-full text-left py-2 text-slate-700 dark:text-slate-200">Log in</button>
          <button onClick={() => { go("signup"); setOpen(false); }} className="block w-full rounded-lg bg-blue-600 px-4 py-2 text-white font-semibold mt-1">Get started</button>
        </div>
      )}
    </header>
  );
}
