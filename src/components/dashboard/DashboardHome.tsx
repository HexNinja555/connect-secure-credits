import React from "react";
import { useAuth } from "@/lib/auth";
import { useWallet, useMeetings, useLedger } from "@/lib/hooks";
import { StatCard, StatusBadge, EmptyState, Skeleton, LedgerTable } from "@/components/dashboard/widgets";
import { Wallet, Lock, TrendingUp, Coins, Search, Calendar, BadgeDollarSign, ArrowRight, Clock } from "lucide-react";

export default function DashboardHome({ go }: { go: (v: string) => void }) {
  const { profile } = useAuth();
  const { wallet, loading } = useWallet();
  const { meetings } = useMeetings();
  const { txs } = useLedger();
  const isInd = profile?.role === "individual";

  const upcoming = meetings.filter((m) => ["scheduled", "pending_acceptance", "awaiting_confirmation"].includes(m.status)).slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-white">
        <h2 className="text-xl font-bold">Welcome back, {profile?.full_name?.split(" ")[0] || "there"}</h2>
        <p className="text-slate-300 text-sm mt-1">{isInd ? "Here's your earnings and meeting activity." : "Find professionals and manage your bookings."}</p>
      </div>

      {loading || !wallet ? <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}</div> :
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {isInd ? (
            <>
              <StatCard label="Earned Balance" value={`${wallet.earned_balance} cr`} icon={TrendingUp} accent="teal" />
              <StatCard label="Pending Escrow" value={`${wallet.pending_escrow} cr`} icon={Lock} accent="amber" />
              <StatCard label="Completed" value={meetings.filter((m) => m.status === "completed").length} icon={Calendar} accent="blue" />
              <StatCard label="Pending Payout" value={`${wallet.pending_payout} cr`} icon={BadgeDollarSign} accent="slate" />
            </>
          ) : (
            <>
              <StatCard label="Available" value={`${wallet.available_balance} cr`} icon={Wallet} accent="blue" />
              <StatCard label="In Escrow" value={`${wallet.escrow_balance} cr`} icon={Lock} accent="amber" />
              <StatCard label="Total Spent" value={`${wallet.total_spent} cr`} icon={Coins} accent="slate" />
              <StatCard label="Active Meetings" value={upcoming.length} icon={Calendar} accent="teal" />
            </>
          )}
        </div>}

      {/* Quick actions */}
      <div className="grid sm:grid-cols-3 gap-3">
        {(isInd ? [
          { l: "View earnings", v: "wallet", i: TrendingUp }, { l: "Manage meetings", v: "meetings", i: Calendar }, { l: "Edit profile", v: "settings", i: BadgeDollarSign },
        ] : [
          { l: "Search directory", v: "directory", i: Search }, { l: "View wallet", v: "wallet", i: Wallet }, { l: "Manage meetings", v: "meetings", i: Calendar },
        ]).map((a) => (
          <button key={a.v} onClick={() => go(a.v)} className="flex items-center justify-between rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 p-4 hover:ring-blue-400 transition">
            <span className="flex items-center gap-3 font-medium text-slate-800 dark:text-slate-200"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600"><a.i className="h-5 w-5" /></span> {a.l}</span>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-3"><h3 className="font-semibold text-slate-900 dark:text-white">Upcoming meetings</h3><button onClick={() => go("meetings")} className="text-sm text-blue-600 hover:underline">View all</button></div>
          {upcoming.length === 0 ? <EmptyState title="No upcoming meetings" desc={isInd ? "Booking requests will appear here." : "Book a meeting from the directory."} action={!isInd && <button onClick={() => go("directory")} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Browse directory</button>} /> :
            <div className="space-y-3">
              {upcoming.map((m) => {
                const other = isInd ? m.business : m.individual;
                return (
                  <div key={m.id} className="rounded-xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">{other?.avatar_url ? <img src={other.avatar_url} className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center text-xs font-semibold text-slate-500">{other?.full_name?.[0] || "?"}</div>}</div>
                      <div className="min-w-0"><div className="text-sm font-medium text-slate-900 dark:text-white truncate">{other?.full_name}</div><div className="text-xs text-slate-400 flex items-center gap-1"><Clock className="h-3 w-3" /> {m.scheduled_at ? new Date(m.scheduled_at).toLocaleDateString() : "TBD"}</div></div>
                    </div>
                    <StatusBadge status={m.status} />
                  </div>
                );
              })}
            </div>}
        </div>
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Recent transactions</h3>
          <LedgerTable txs={txs.slice(0, 6)} />
        </div>
      </div>
    </div>
  );
}
