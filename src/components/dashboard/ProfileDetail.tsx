import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { useWallet } from "@/lib/hooks";
import { Skeleton, EmptyState } from "@/components/dashboard/widgets";
import BookingModal from "@/components/dashboard/BookingModal";
import { ArrowLeft, Star, MapPin, Coins, Circle, Briefcase, Globe, CalendarCheck, CheckCircle2 } from "lucide-react";
import type { IndividualProfile } from "@/lib/types";

function Stars({ value, size = "h-4 w-4" }: { value: number; size?: string }) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`${size} ${value >= n ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-600"}`} />)}
    </div>
  );
}

export default function ProfileDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const { profile } = useAuth();
  const { wallet, reload } = useWallet();
  const [ind, setInd] = useState<IndividualProfile | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const isBiz = profile?.role === "business";

  const load = async () => {
    const { data: ip } = await supabase.from("individual_profiles").select("*").eq("id", id).single();
    const { data: p } = await supabase.from("profiles").select("full_name, avatar_url").eq("id", id).single();
    setInd({ ...ip, full_name: p?.full_name, avatar_url: p?.avatar_url } as IndividualProfile);
    const { data: rev } = await supabase.from("reviews").select("*").eq("individual_id", id).order("created_at", { ascending: false });
    const bizIds = (rev || []).map((r: any) => r.business_id);
    const { data: bizProfs } = await supabase.from("profiles").select("id, full_name, avatar_url").in("id", bizIds.length ? bizIds : ["x"]);
    const map = Object.fromEntries((bizProfs || []).map((b) => [b.id, b]));
    setReviews((rev || []).map((r: any) => ({ ...r, business: map[r.business_id] })));
    setLoading(false);
  };
  useEffect(() => { load(); }, [id]);

  if (loading || !ind) return <div className="space-y-4"><Skeleton className="h-40" /><Skeleton className="h-64" /></div>;

  const avgRating = ind.rating || 0;

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 dark:hover:text-white"><ArrowLeft className="h-4 w-4" /> Back to directory</button>

      {/* Header */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-blue-600 to-teal-500" />
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12">
            <div className="h-24 w-24 rounded-2xl ring-4 ring-white dark:ring-slate-900 bg-slate-200 dark:bg-slate-700 overflow-hidden shrink-0">{ind.avatar_url ? <img src={ind.avatar_url} className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center text-2xl font-bold text-slate-500">{ind.full_name?.[0]}</div>}</div>
            <div className="flex-1 min-w-0 sm:pb-1">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{ind.full_name}</h1>
              <p className="text-slate-500">{ind.title}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {ind.location}</span>
                <span className="flex items-center gap-1"><Briefcase className="h-4 w-4" /> {ind.industry}</span>
                <span className="flex items-center gap-1"><Circle className="h-2 w-2 fill-teal-500 text-teal-500" /> {ind.availability_status}</span>
              </div>
            </div>
            {isBiz && (
              <button onClick={() => setBooking(true)} className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 flex items-center justify-center gap-2 whitespace-nowrap"><CalendarCheck className="h-5 w-5" /> Request meeting</button>
            )}
          </div>
          <div className="mt-5 flex flex-wrap gap-6">
            <div><div className="flex items-center gap-2"><Stars value={avgRating} /><span className="font-semibold text-slate-900 dark:text-white">{avgRating.toFixed(1)}</span></div><div className="text-xs text-slate-400 mt-0.5">{reviews.length} review{reviews.length !== 1 ? "s" : ""}</div></div>
            <div><div className="font-semibold text-slate-900 dark:text-white">{ind.completed_meetings}</div><div className="text-xs text-slate-400">Completed meetings</div></div>
            <div><div className="flex items-center gap-1 font-semibold text-slate-900 dark:text-white"><Coins className="h-4 w-4 text-amber-500" /> {ind.rate_credits}</div><div className="text-xs text-slate-400">Credits / meeting</div></div>
            <div><div className="font-semibold text-slate-900 dark:text-white">{ind.experience_level}</div><div className="text-xs text-slate-400">Experience</div></div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2">About</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{ind.bio || "No bio provided."}</p>
            {ind.website && <a href={ind.website.startsWith("http") ? ind.website : `https://${ind.website}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm text-blue-600 hover:underline"><Globe className="h-4 w-4" /> {ind.website}</a>}
            <div className="mt-4 flex flex-wrap gap-2">{(ind.skills || []).map((s) => <span key={s} className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">{s}</span>)}</div>
          </div>

          {/* Reviews */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900 dark:text-white">Reviews</h3>
              {reviews.length > 0 && <div className="flex items-center gap-2 text-sm"><Stars value={avgRating} /><span className="font-semibold text-slate-900 dark:text-white">{avgRating.toFixed(1)}</span></div>}
            </div>
            {reviews.length === 0 ? <EmptyState title="No reviews yet" desc="Reviews from businesses will appear here after completed meetings." /> :
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r.id} className="border-b border-slate-100 dark:border-slate-800 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">{r.business?.avatar_url ? <img src={r.business.avatar_url} className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center text-xs font-semibold text-slate-500">{r.business?.full_name?.[0] || "B"}</div>}</div>
                        <div><div className="text-sm font-medium text-slate-900 dark:text-white">{r.business?.full_name || "Business"}</div><div className="text-xs text-slate-400">{new Date(r.created_at).toLocaleDateString()}</div></div>
                      </div>
                      <Stars value={r.rating} />
                    </div>
                    {r.comment && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{r.comment}</p>}
                  </div>
                ))}
              </div>}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Availability</h3>
            <div className="space-y-2 text-sm">
              {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => (
                <div key={d} className="flex items-center justify-between"><span className="text-slate-600 dark:text-slate-300">{d}</span><span className="flex items-center gap-1 text-teal-600"><CheckCircle2 className="h-3.5 w-3.5" /> 9:00 – 17:00</span></div>
              ))}
              <div className="flex items-center justify-between"><span className="text-slate-400">Sat – Sun</span><span className="text-slate-400">Unavailable</span></div>
            </div>
            <div className="mt-3 text-xs text-slate-400">Timezone: {ind.timezone || "UTC"}</div>
          </div>
          {isBiz && <button onClick={() => setBooking(true)} className="w-full rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 flex items-center justify-center gap-2"><CalendarCheck className="h-5 w-5" /> Request meeting</button>}
        </div>
      </div>

      {booking && <BookingModal ind={ind} wallet={wallet} onClose={() => setBooking(false)} onBooked={reload} />}
    </div>
  );
}
