import React, { useState } from "react";
import { callLedger } from "@/lib/api";
import { useToast } from "@/lib/toast";
import { X, Clock, Coins, Wallet, AlertTriangle, Loader2, CalendarClock } from "lucide-react";
import type { IndividualProfile, Wallet as W } from "@/lib/types";

const SLOTS = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"];

export default function BookingModal({ ind, wallet, onClose, onBooked }: { ind: IndividualProfile; wallet: W | null; onClose: () => void; onBooked: () => void }) {
  const { toast } = useToast();
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [duration, setDuration] = useState(30);
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState(false);
  const fee = ind.rate_credits || 50;
  const available = wallet?.available_balance ?? 0;
  const insufficient = available < fee;

  const book = async () => {
    if (!date || !slot) { toast("Pick a date and time", "error"); return; }
    setBusy(true);
    try {
      const scheduled_at = new Date(`${date}T${slot}:00`).toISOString();
      await callLedger("create_booking", { individual_id: ind.id, scheduled_at, duration_min: duration, topic });
      toast("Meeting requested! Credits held in escrow.");
      onBooked(); onClose();
    } catch (e: any) {
      if (String(e.message).includes("insufficient")) toast("Insufficient balance", "error");
      else toast("Booking failed", "error");
    }
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-white dark:bg-slate-900 shadow-2xl max-h-[92vh] overflow-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">{ind.avatar_url ? <img src={ind.avatar_url} className="h-full w-full object-cover" /> : (ind.full_name?.[0] || "U")}</div>
            <div><div className="font-semibold text-slate-900 dark:text-white">{ind.full_name}</div><div className="text-xs text-slate-500">{ind.title}</div></div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X /></button>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Select date</label>
            <input type="date" min={new Date().toISOString().split("T")[0]} value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Available slots ({ind.timezone || "UTC"})</label>
            <div className="grid grid-cols-4 gap-2">
              {SLOTS.map((s) => <button key={s} onClick={() => setSlot(s)} className={`rounded-lg py-2 text-sm font-medium transition ${slot === s ? "bg-blue-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"}`}>{s}</button>)}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Duration</label>
              <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white">
                <option value={30}>30 minutes</option><option value={60}>60 minutes</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Topic (optional)</label>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="What would you like to discuss?" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white" />
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-300"><span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> Duration</span><span>{duration} min</span></div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300"><span className="flex items-center gap-1.5"><Coins className="h-4 w-4" /> Booking fee</span><span className="font-semibold">{fee} credits</span></div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300"><span className="flex items-center gap-1.5"><Wallet className="h-4 w-4" /> Your balance</span><span>{available} credits</span></div>
            <div className="border-t border-slate-200 dark:border-slate-700 pt-2 flex justify-between font-semibold text-slate-900 dark:text-white"><span>Held in escrow</span><span>{fee} credits</span></div>
          </div>

          {insufficient ? (
            <div className="rounded-xl bg-red-50 dark:bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-400 flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <div>Insufficient balance. You need {fee - available} more credits. <span className="font-semibold">Contact admin to add credits.</span></div>
            </div>
          ) : (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400 flex gap-2"><AlertTriangle className="h-4 w-4 shrink-0" /> Credits will be locked in escrow until the meeting is confirmed by both parties.</div>
          )}

          <button disabled={busy || insufficient} onClick={book} className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <CalendarClock className="h-5 w-5" />}
            {insufficient ? "Insufficient balance" : "Request meeting"}
          </button>
        </div>
      </div>
    </div>
  );
}
