import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { callLedger } from "@/lib/api";
import { useToast } from "@/lib/toast";
import { StatCard, StatusBadge, EmptyState, Skeleton } from "@/components/dashboard/widgets";
import { Users, Building2, Coins, Lock, CheckCircle2, ShieldAlert, Loader2, Plus, Download } from "lucide-react";

function csvExport(name: string, rows: any[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `${name}.csv`; a.click();
}

export default function Admin({ view }: { view: string }) {
  if (view === "admin-users") return <AdminUsers />;
  if (view === "admin-meetings") return <AdminMeetings />;
  if (view === "admin-disputes") return <AdminDisputes />;
  if (view === "admin-payouts") return <AdminPayouts />;
  return <AdminOverview />;
}

function AdminOverview() {
  const [s, setS] = useState<any>(null);
  useEffect(() => {
    (async () => {
      const [{ data: profs }, { data: wallets }, { data: meetings }, { data: payouts }] = await Promise.all([
        supabase.from("profiles").select("role"), supabase.from("wallets").select("*"),
        supabase.from("meetings").select("status"), supabase.from("payout_requests").select("amount,status"),
      ]);
      setS({
        users: profs?.length || 0,
        biz: profs?.filter((p) => p.role === "business").length || 0,
        ind: profs?.filter((p) => p.role === "individual").length || 0,
        circ: wallets?.reduce((a, w) => a + w.available_balance + w.escrow_balance + w.earned_balance + w.pending_escrow + w.pending_payout, 0) || 0,
        escrow: wallets?.reduce((a, w) => a + w.escrow_balance, 0) || 0,
        completed: meetings?.filter((m) => m.status === "completed").length || 0,
        disputed: meetings?.filter((m) => m.status === "disputed").length || 0,
        pendingPayout: payouts?.filter((p) => p.status !== "paid" && p.status !== "rejected").reduce((a, p) => a + p.amount, 0) || 0,
      });
    })();
  }, []);
  if (!s) return <div className="grid sm:grid-cols-4 gap-4">{[...Array(8)].map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="Total Users" value={s.users} icon={Users} accent="blue" />
      <StatCard label="Businesses" value={s.biz} icon={Building2} accent="teal" />
      <StatCard label="Individuals" value={s.ind} icon={Users} accent="slate" />
      <StatCard label="Credits in Circulation" value={`${s.circ}`} icon={Coins} accent="blue" />
      <StatCard label="Credits in Escrow" value={`${s.escrow}`} icon={Lock} accent="amber" />
      <StatCard label="Completed Meetings" value={s.completed} icon={CheckCircle2} accent="teal" />
      <StatCard label="Open Disputes" value={s.disputed} icon={ShieldAlert} accent="red" />
      <StatCard label="Pending Payouts" value={`${s.pendingPayout} cr`} icon={Coins} accent="amber" />
    </div>
  );
}

function AdminUsers() {
  const { toast } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [adjust, setAdjust] = useState<any | null>(null);
  const load = async () => {
    const { data: profs } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    const ids = (profs || []).map((p) => p.id);
    const { data: wallets } = await supabase.from("wallets").select("*").in("user_id", ids.length ? ids : ["x"]);
    const map = Object.fromEntries((wallets || []).map((w) => [w.user_id, w]));
    setUsers((profs || []).map((p) => ({ ...p, wallet: map[p.id] })));
  };
  useEffect(() => { load(); }, []);
  const suspend = async (u: any) => { await supabase.from("profiles").update({ status: u.status === "suspended" ? "active" : "suspended" }).eq("id", u.id); toast("User status updated"); load(); };

  return (
    <div>
      <div className="flex justify-end mb-3"><button onClick={() => csvExport("users", users.map((u) => ({ name: u.full_name, role: u.role, status: u.status, email: u.email })))} className="flex items-center gap-1.5 text-sm font-medium text-blue-600"><Download className="h-4 w-4" /> Export CSV</button></div>
      <div className="rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
        {users.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">{u.avatar_url ? <img src={u.avatar_url} className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center text-xs font-semibold text-slate-500">{u.full_name?.[0] || "?"}</div>}</div>
              <div className="min-w-0"><div className="text-sm font-medium text-slate-900 dark:text-white truncate">{u.full_name || u.email}</div><div className="text-xs text-slate-400 capitalize">{u.role} · {u.wallet ? `${u.wallet.role === "individual" ? u.wallet.earned_balance : u.wallet.available_balance}` : 0} cr</div></div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={u.status} />
              {u.role !== "admin" && <>
                <button onClick={() => setAdjust(u)} className="rounded-lg bg-blue-50 dark:bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-600 flex items-center gap-1"><Plus className="h-3.5 w-3.5" /> Adjust</button>
                <button onClick={() => suspend(u)} className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">{u.status === "suspended" ? "Activate" : "Suspend"}</button>
              </>}
            </div>
          </div>
        ))}
      </div>
      {adjust && <AdjustModal user={adjust} onClose={() => setAdjust(null)} onDone={() => { setAdjust(null); load(); }} />}
    </div>
  );
}

function AdjustModal({ user, onClose, onDone }: { user: any; onClose: () => void; onDone: () => void }) {
  const { toast } = useToast();
  const [amount, setAmount] = useState(100);
  const [type, setType] = useState<"add" | "remove">("add");
  const [reason, setReason] = useState("External payment received");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try { await callLedger("admin_adjust_balance", { target_id: user.id, amount: Number(amount), adjustment_type: type, reason }); toast("Balance adjusted"); onDone(); }
    catch { toast("Failed", "error"); }
    setBusy(false);
  };
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 shadow-2xl p-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Adjust balance</h3>
        <p className="text-sm text-slate-500 mt-1">{user.full_name} · {user.role}</p>
        <div className="mt-4 flex gap-2">{(["add", "remove"] as const).map((t) => <button key={t} onClick={() => setType(t)} className={`flex-1 rounded-lg py-2 text-sm font-semibold capitalize ${type === t ? (t === "add" ? "bg-teal-600 text-white" : "bg-red-600 text-white") : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}`}>{t} credits</button>)}</div>
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-3 block mb-1">Amount</label>
        <input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white" />
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-3 block mb-1">Reason / note</label>
        <input value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white" />
        <div className="mt-4 flex gap-2"><button onClick={onClose} className="flex-1 rounded-lg bg-slate-100 dark:bg-slate-800 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">Cancel</button><button disabled={busy} onClick={submit} className="flex-1 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white flex items-center justify-center gap-1.5">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Apply</button></div>
      </div>
    </div>
  );
}

function AdminMeetings() {
  const [meetings, setMeetings] = useState<any[]>([]);
  useEffect(() => { (async () => { const { data } = await supabase.from("meetings").select("*").order("created_at", { ascending: false }); setMeetings(data || []); })(); }, []);
  if (!meetings.length) return <EmptyState title="No meetings yet" />;
  return (
    <div className="space-y-3">
      <div className="flex justify-end"><button onClick={() => csvExport("meetings", meetings)} className="flex items-center gap-1.5 text-sm font-medium text-blue-600"><Download className="h-4 w-4" /> Export CSV</button></div>
      {meetings.map((m) => (
        <div key={m.id} className="rounded-xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 p-4 flex items-center justify-between text-sm">
          <div><div className="font-medium text-slate-900 dark:text-white">{m.topic || "Meeting"} · {m.fee_credits} cr</div><div className="text-xs text-slate-400">{m.scheduled_at ? new Date(m.scheduled_at).toLocaleString() : "TBD"}</div></div>
          <div className="flex gap-2"><StatusBadge status={m.status} /><StatusBadge status={m.escrow_status} /></div>
        </div>
      ))}
    </div>
  );
}

function AdminDisputes() {
  const { toast } = useToast();
  const [disputes, setDisputes] = useState<any[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const load = async () => {
    const { data } = await supabase.from("disputes").select("*").order("created_at", { ascending: false });
    const mids = (data || []).map((d) => d.meeting_id);
    const { data: ms } = await supabase.from("meetings").select("*").in("id", mids.length ? mids : ["x"]);
    const map = Object.fromEntries((ms || []).map((m) => [m.id, m]));
    setDisputes((data || []).map((d) => ({ ...d, meeting: map[d.meeting_id] })));
  };
  useEffect(() => { load(); }, []);
  const resolve = async (d: any, resolution: string) => {
    setBusy(d.id);
    try { await callLedger("resolve_dispute", { dispute_id: d.id, resolution, admin_note: `Resolved via ${resolution}` }); toast("Dispute resolved"); load(); }
    catch { toast("Failed", "error"); }
    setBusy(null);
  };
  if (!disputes.length) return <EmptyState title="No disputes" desc="Open disputes will appear here for review." />;
  return (
    <div className="space-y-4">
      {disputes.map((d) => (
        <div key={d.id} className="rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 p-5">
          <div className="flex items-center justify-between"><div className="flex items-center gap-2"><ShieldAlert className="h-5 w-5 text-red-500" /><span className="font-semibold text-slate-900 dark:text-white">{d.reason}</span></div><StatusBadge status={d.status} /></div>
          <p className="text-sm text-slate-500 mt-2">{d.description || "No description."}</p>
          <div className="mt-2 text-xs text-slate-400">Escrow held: {d.meeting?.fee_credits} credits · Meeting status: {d.meeting?.status}</div>
          {d.status === "open" && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button disabled={busy === d.id} onClick={() => resolve(d, "release")} className="rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white">Release to Individual</button>
              <button disabled={busy === d.id} onClick={() => resolve(d, "refund")} className="rounded-lg bg-slate-700 px-3 py-2 text-xs font-semibold text-white">Refund Business</button>
              <button disabled={busy === d.id} onClick={() => resolve(d, "split")} className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white">Split 50/50</button>
              {busy === d.id && <Loader2 className="h-5 w-5 animate-spin text-slate-400" />}
            </div>
          )}
          {d.admin_note && <div className="mt-3 text-xs text-slate-500 bg-slate-50 dark:bg-slate-800 rounded-lg p-2">Admin: {d.admin_note}</div>}
        </div>
      ))}
    </div>
  );
}

function AdminPayouts() {
  const { toast } = useToast();
  const [payouts, setPayouts] = useState<any[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const load = async () => {
    const { data } = await supabase.from("payout_requests").select("*").order("created_at", { ascending: false });
    const ids = (data || []).map((p) => p.user_id);
    const { data: profs } = await supabase.from("profiles").select("id, full_name").in("id", ids.length ? ids : ["x"]);
    const map = Object.fromEntries((profs || []).map((p) => [p.id, p]));
    setPayouts((data || []).map((p) => ({ ...p, user: map[p.user_id] })));
  };
  useEffect(() => { load(); }, []);
  const decide = async (p: any, decision: string) => {
    setBusy(p.id + decision);
    try { await callLedger("resolve_payout", { payout_id: p.id, decision, admin_note: `${decision} by admin` }); toast("Payout updated"); load(); }
    catch { toast("Failed", "error"); }
    setBusy(null);
  };
  if (!payouts.length) return <EmptyState title="No payout requests" />;
  return (
    <div className="space-y-3">
      {payouts.map((p) => (
        <div key={p.id} className="rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 p-5">
          <div className="flex items-center justify-between"><div><div className="font-semibold text-slate-900 dark:text-white">{p.user?.full_name} · {p.amount} credits</div><div className="text-xs text-slate-400">{p.method_note} · {p.message}</div></div><StatusBadge status={p.status} /></div>
          {(p.status === "pending" || p.status === "approved") && (
            <div className="mt-4 flex flex-wrap gap-2">
              {p.status === "pending" && <button disabled={!!busy} onClick={() => decide(p, "approve")} className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white">Approve</button>}
              <button disabled={!!busy} onClick={() => decide(p, "paid")} className="rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white">Mark as paid</button>
              <button disabled={!!busy} onClick={() => decide(p, "reject")} className="rounded-lg bg-red-50 dark:bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-600">Reject</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
