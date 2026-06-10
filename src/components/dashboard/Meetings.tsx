import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useMeetings } from "@/lib/hooks";
import { useAuth } from "@/lib/auth";
import { callLedger } from "@/lib/api";
import { useToast } from "@/lib/toast";
import { StatusBadge, EmptyState, Skeleton } from "@/components/dashboard/widgets";
import ReviewModal from "@/components/dashboard/ReviewModal";
import { Calendar, Clock, Coins, Check, X, ShieldAlert, CheckCircle2, Loader2, Star } from "lucide-react";

export default function Meetings() {
  const { profile } = useAuth();
  const { meetings, loading, reload } = useMeetings();
  const { toast } = useToast();
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState<string | null>(null);
  const [disputeFor, setDisputeFor] = useState<any | null>(null);
  const [reviewFor, setReviewFor] = useState<any | null>(null);
  const [reviewedIds, setReviewedIds] = useState<Set<string>>(new Set());

  const isInd = profile?.role === "individual";

  useEffect(() => {
    (async () => {
      const ids = meetings.map((m) => m.id);
      if (!ids.length) return;
      const { data } = await supabase.from("reviews").select("meeting_id").in("meeting_id", ids);
      setReviewedIds(new Set((data || []).map((r: any) => r.meeting_id)));
    })();
  }, [meetings]);


  const act = async (action: string, meeting_id: string, ok: string) => {
    setBusy(meeting_id + action);
    try { await callLedger(action, { meeting_id }); toast(ok); reload(); }
    catch { toast("Action failed", "error"); }
    setBusy(null);
  };

  const tabs = ["all", "pending_acceptance", "scheduled", "awaiting_confirmation", "completed", "disputed"];
  const shown = meetings.filter((m) => filter === "all" || m.status === filter);

  return (
    <div>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => <button key={t} onClick={() => setFilter(t)} className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium capitalize ${filter === t ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 ring-1 ring-slate-200 dark:ring-slate-700"}`}>{t.replace(/_/g, " ")}</button>)}
      </div>

      {loading ? <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28" />)}</div> :
        shown.length === 0 ? <EmptyState title="No meetings here" desc="Meetings matching this filter will appear here." /> :
        <div className="space-y-3">
          {shown.map((m) => {
            const other = isInd ? m.business : m.individual;
            return (
              <div key={m.id} className="rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-11 w-11 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden shrink-0">{other?.avatar_url ? <img src={other.avatar_url} className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center text-slate-500 font-semibold">{other?.full_name?.[0] || "?"}</div>}</div>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-white truncate">{other?.full_name || "User"}</div>
                      <div className="text-xs text-slate-500 truncate">{m.topic || "Meeting"}</div>
                    </div>
                  </div>
                  <StatusBadge status={m.status} />
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {m.scheduled_at ? new Date(m.scheduled_at).toLocaleString() : "TBD"}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {m.duration_min} min</span>
                  <span className="flex items-center gap-1"><Coins className="h-3.5 w-3.5 text-amber-500" /> {m.fee_credits} credits · <StatusBadge status={m.escrow_status} /></span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {isInd && m.status === "pending_acceptance" && (
                    <>
                      <button disabled={!!busy} onClick={() => act("accept_booking", m.id, "Meeting accepted")} className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">{busy === m.id + "accept_booking" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Accept</button>
                      <button disabled={!!busy} onClick={() => act("decline_booking", m.id, "Meeting declined")} className="flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200"><X className="h-4 w-4" /> Decline</button>
                    </>
                  )}
                  {(m.status === "scheduled" || m.status === "awaiting_confirmation") && (
                    <>
                      {((isInd && !m.individual_confirmed) || (!isInd && !m.business_confirmed)) && (
                        <button disabled={!!busy} onClick={() => act("confirm_attendance", m.id, "Attendance confirmed")} className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">{busy === m.id + "confirm_attendance" ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Confirm attendance</button>
                      )}
                      {((isInd && m.individual_confirmed) || (!isInd && m.business_confirmed)) && <span className="rounded-lg bg-teal-50 dark:bg-teal-500/10 px-4 py-2 text-sm text-teal-700 dark:text-teal-400">You confirmed — awaiting other party</span>}
                      <button disabled={!!busy} onClick={() => setDisputeFor(m)} className="flex items-center gap-1.5 rounded-lg bg-red-50 dark:bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-600"><ShieldAlert className="h-4 w-4" /> Report issue</button>
                    </>
                  )}
                  {!isInd && m.status === "completed" && (
                    reviewedIds.has(m.id)
                      ? <span className="flex items-center gap-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-600"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /> Reviewed</span>
                      : <button onClick={() => setReviewFor(m)} className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600"><Star className="h-4 w-4" /> Leave a review</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>}

      {disputeFor && <DisputeModal meeting={disputeFor} onClose={() => setDisputeFor(null)} onDone={() => { setDisputeFor(null); reload(); }} />}
      {reviewFor && <ReviewModal meeting={reviewFor} onClose={() => setReviewFor(null)} onDone={() => { setReviewedIds(new Set([...reviewedIds, reviewFor.id])); setReviewFor(null); }} />}
    </div>
  );
}

function DisputeModal({ meeting, onClose, onDone }: { meeting: any; onClose: () => void; onDone: () => void }) {
  const { toast } = useToast();
  const [reason, setReason] = useState("Meeting did not take place");
  const [desc, setDesc] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try { await callLedger("open_dispute", { meeting_id: meeting.id, reason, description: desc }); toast("Dispute opened. Admin notified."); onDone(); }
    catch { toast("Failed to open dispute", "error"); }
    setBusy(false);
  };
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 shadow-2xl p-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"><ShieldAlert className="h-5 w-5 text-red-500" /> Report an issue</h3>
        <p className="text-sm text-slate-500 mt-1">Credits will stay locked in escrow until an admin reviews.</p>
        <select value={reason} onChange={(e) => setReason(e.target.value)} className="mt-4 w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white"><option>Meeting did not take place</option><option>No-show</option><option>Quality concern</option><option>Other</option></select>
        <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} placeholder="Describe what happened..." className="mt-3 w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white" />
        <div className="mt-4 flex gap-2"><button onClick={onClose} className="flex-1 rounded-lg bg-slate-100 dark:bg-slate-800 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">Cancel</button><button disabled={busy} onClick={submit} className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 flex items-center justify-center gap-1.5">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Open dispute</button></div>
      </div>
    </div>
  );
}
