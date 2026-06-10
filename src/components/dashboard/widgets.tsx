import React from "react";
import { StatusBadge } from "@/components/Badges";
import type { Tx } from "@/lib/types";
import { Inbox, Download } from "lucide-react";

export function StatCard({ label, value, sub, icon: Icon, accent = "blue" }: { label: string; value: React.ReactNode; sub?: string; icon: any; accent?: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10",
    teal: "bg-teal-50 text-teal-600 dark:bg-teal-500/10",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/10",
    slate: "bg-slate-100 text-slate-600 dark:bg-slate-700",
    red: "bg-red-50 text-red-600 dark:bg-red-500/10",
  };
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 ring-1 ring-slate-200 dark:ring-slate-800 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</span>
        <span className={`grid h-9 w-9 place-items-center rounded-lg ${colors[accent]}`}><Icon className="h-5 w-5" /></span>
      </div>
      <div className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{value}</div>
      {sub && <div className="mt-1 text-xs text-slate-400">{sub}</div>}
    </div>
  );
}

export function EmptyState({ title, desc, action }: { title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 p-12 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3"><Inbox className="h-6 w-6" /></div>
      <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
      {desc && <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">{desc}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800 ${className}`} />;
}

export function LedgerTable({ txs }: { txs: Tx[] }) {
  const csv = () => {
    const rows = [["Date", "Type", "Amount", "Note"], ...txs.map((t) => [new Date(t.created_at).toLocaleString(), t.type, String(t.amount), t.note || ""])];
    const blob = new Blob([rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ledger.csv"; a.click();
  };
  if (!txs.length) return <EmptyState title="No transactions yet" desc="Your ledger history will appear here." />;
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 dark:border-slate-800">
        <span className="font-semibold text-sm text-slate-900 dark:text-white">Ledger transactions</span>
        <button onClick={csv} className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline"><Download className="h-3.5 w-3.5" /> Export CSV</button>
      </div>
      {/* desktop */}
      <table className="hidden sm:table w-full text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs font-semibold text-slate-500 uppercase">
          <tr><th className="px-5 py-3">Date</th><th className="px-5 py-3">Type</th><th className="px-5 py-3">Note</th><th className="px-5 py-3 text-right">Amount</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {txs.map((t) => (
            <tr key={t.id}>
              <td className="px-5 py-3 text-slate-500 whitespace-nowrap">{new Date(t.created_at).toLocaleDateString()}</td>
              <td className="px-5 py-3"><span className="capitalize text-slate-700 dark:text-slate-200">{t.type.replace(/_/g, " ")}</span></td>
              <td className="px-5 py-3 text-slate-500">{t.note}</td>
              <td className={`px-5 py-3 text-right font-mono font-semibold ${t.amount >= 0 ? "text-teal-600" : "text-slate-600 dark:text-slate-300"}`}>{t.amount >= 0 ? "+" : ""}{t.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* mobile cards */}
      <div className="sm:hidden divide-y divide-slate-100 dark:divide-slate-800">
        {txs.map((t) => (
          <div key={t.id} className="px-4 py-3 flex justify-between items-center">
            <div><div className="text-sm font-medium text-slate-800 dark:text-slate-100 capitalize">{t.type.replace(/_/g, " ")}</div><div className="text-xs text-slate-400">{new Date(t.created_at).toLocaleDateString()} · {t.note}</div></div>
            <span className={`font-mono font-semibold text-sm ${t.amount >= 0 ? "text-teal-600" : "text-slate-600"}`}>{t.amount >= 0 ? "+" : ""}{t.amount}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export { StatusBadge };
