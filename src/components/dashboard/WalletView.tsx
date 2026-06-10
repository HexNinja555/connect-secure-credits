import React, { useState } from "react";
import { useWallet, useLedger } from "@/lib/hooks";
import { useAuth } from "@/lib/auth";
import { callLedger } from "@/lib/api";
import { useToast } from "@/lib/toast";
import { StatCard, LedgerTable, Skeleton } from "@/components/dashboard/widgets";
import { Wallet, Lock, TrendingUp, Coins, BadgeDollarSign, Loader2, Info } from "lucide-react";

export default function WalletView() {
  const { profile } = useAuth();
  const { wallet, loading, reload } = useWallet();
  const { txs, reload: reloadTx } = useLedger();
  const { toast } = useToast();
  const [showPayout, setShowPayout] = useState(false);
  const isInd = profile?.role === "individual";

  if (loading || !wallet) return <div className="space-y-4"><div className="grid sm:grid-cols-3 gap-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-64" /></div>;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        {isInd ? (
          <>
            <StatCard label="Earned Balance" value={`${wallet.earned_balance} cr`} icon={TrendingUp} accent="teal" sub="Available to request payout" />
            <StatCard label="Pending Escrow" value={`${wallet.pending_escrow} cr`} icon={Lock} accent="amber" sub="Locked in active meetings" />
            <StatCard label="Pending Payout" value={`${wallet.pending_payout} cr`} icon={BadgeDollarSign} accent="blue" sub={`${wallet.total_paid_out} cr paid out`} />
          </>
        ) : (
          <>
            <StatCard label="Available Balance" value={`${wallet.available_balance} cr`} icon={Wallet} accent="blue" sub="Ready to spend on bookings" />
            <StatCard label="In Escrow" value={`${wallet.escrow_balance} cr`} icon={Lock} accent="amber" sub="Held for active meetings" />
            <StatCard label="Total Spent" value={`${wallet.total_spent} cr`} icon={Coins} accent="slate" sub="Lifetime spend" />
          </>
        )}
      </div>

      {isInd ? (
        <div className="rounded-2xl bg-gradient-to-r from-teal-600 to-blue-600 p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div><h3 className="font-bold text-lg">Request a payout</h3><p className="text-teal-50 text-sm">Withdraw from your earned balance. Admin processes payouts externally.</p></div>
          <button onClick={() => setShowPayout(true)} className="rounded-xl bg-white px-5 py-2.5 font-semibold text-teal-700 hover:bg-teal-50">Request payout</button>
        </div>
      ) : (
        <div className="rounded-2xl bg-blue-50 dark:bg-blue-500/10 p-5 flex items-start gap-3"><Info className="h-5 w-5 text-blue-600 shrink-0" /><div className="text-sm text-blue-900 dark:text-blue-300">Need more credits? Real payments are handled externally. <strong>Contact admin to add credits</strong> to your available balance once payment is confirmed.</div></div>
      )}

      <LedgerTable txs={txs} />

      {showPayout && <PayoutModal max={wallet.earned_balance} onClose={() => setShowPayout(false)} onDone={() => { setShowPayout(false); reload(); reloadTx(); }} />}
    </div>
  );
}

function PayoutModal({ max, onClose, onDone }: { max: number; onClose: () => void; onDone: () => void }) {
  const { toast } = useToast();
  const [amount, setAmount] = useState(max);
  const [method, setMethod] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (amount <= 0 || amount > max) { toast("Invalid amount", "error"); return; }
    setBusy(true);
    try { await callLedger("request_payout", { amount: Number(amount), method_note: method, message: msg }); toast("Payout requested!"); onDone(); }
    catch { toast("Request failed", "error"); }
    setBusy(false);
  };
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 shadow-2xl p-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Request payout</h3>
        <p className="text-sm text-slate-500 mt-1">Available: {max} credits</p>
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-4 block mb-1">Amount</label>
        <input type="number" max={max} min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white" />
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-3 block mb-1">Preferred method (note)</label>
        <input value={method} onChange={(e) => setMethod(e.target.value)} placeholder="e.g. PayPal, bank transfer" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white" />
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-3 block mb-1">Message (optional)</label>
        <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={2} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white" />
        <div className="mt-4 flex gap-2"><button onClick={onClose} className="flex-1 rounded-lg bg-slate-100 dark:bg-slate-800 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">Cancel</button><button disabled={busy} onClick={submit} className="flex-1 rounded-lg bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 flex items-center justify-center gap-1.5">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Submit request</button></div>
      </div>
    </div>
  );
}
