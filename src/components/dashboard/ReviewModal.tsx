import React, { useState } from "react";
import { submitReview } from "@/lib/api";
import { useToast } from "@/lib/toast";
import { Star, Loader2, X } from "lucide-react";

export default function ReviewModal({ meeting, onClose, onDone }: { meeting: any; onClose: () => void; onDone: () => void }) {
  const { toast } = useToast();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const other = meeting.individual;

  const submit = async () => {
    setBusy(true);
    try { await submitReview(meeting.id, rating, comment); toast("Review submitted. Thank you!"); onDone(); }
    catch (e: any) { toast(e.message?.includes("completed") ? "Meeting must be completed" : "Failed to submit review", "error"); }
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 shadow-2xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Rate your meeting</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X /></button>
        </div>
        <p className="text-sm text-slate-500 mt-1">How was your session with {other?.full_name || "this professional"}?</p>

        <div className="mt-5 flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} onClick={() => setRating(n)}>
              <Star className={`h-9 w-9 transition ${(hover || rating) >= n ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-600"}`} />
            </button>
          ))}
        </div>
        <div className="text-center text-sm font-medium text-slate-600 dark:text-slate-300 mt-1">{rating} of 5 stars</div>

        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-4 block mb-1">Your review</label>
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={4} placeholder="Share details about your experience..." className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white" />

        <div className="mt-4 flex gap-2">
          <button onClick={onClose} className="flex-1 rounded-lg bg-slate-100 dark:bg-slate-800 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">Cancel</button>
          <button disabled={busy} onClick={submit} className="flex-1 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 flex items-center justify-center gap-1.5">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Submit review</button>
        </div>
      </div>
    </div>
  );
}
