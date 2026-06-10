import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useWallet } from "@/lib/hooks";
import { Skeleton, EmptyState } from "@/components/dashboard/widgets";
import BookingModal from "@/components/dashboard/BookingModal";
import { Search, Star, MapPin, Coins, Circle, SlidersHorizontal } from "lucide-react";
import type { IndividualProfile } from "@/lib/types";

const INDUSTRIES = ["All", "Technology", "Marketing", "Finance", "Design", "Sales", "Consulting"];

export default function Directory({ onViewProfile }: { onViewProfile?: (id: string) => void }) {
  const { wallet, reload } = useWallet();
  const [list, setList] = useState<IndividualProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [industry, setIndustry] = useState("All");
  const [maxRate, setMaxRate] = useState(200);
  const [sort, setSort] = useState("relevant");
  const [selected, setSelected] = useState<IndividualProfile | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: inds } = await supabase.from("individual_profiles").select("*");
      const ids = (inds || []).map((i) => i.id);
      const { data: profs } = await supabase.from("profiles").select("id, full_name, avatar_url").in("id", ids.length ? ids : ["x"]);
      const map = Object.fromEntries((profs || []).map((p) => [p.id, p]));
      setList((inds || []).map((i: any) => ({ ...i, full_name: map[i.id]?.full_name, avatar_url: map[i.id]?.avatar_url })));
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    let r = list.filter((i) => {
      const text = `${i.full_name} ${i.title} ${i.industry} ${(i.skills || []).join(" ")} ${i.location}`.toLowerCase();
      if (q && !text.includes(q.toLowerCase())) return false;
      if (industry !== "All" && i.industry !== industry) return false;
      if ((i.rate_credits || 0) > maxRate) return false;
      return true;
    });
    if (sort === "rating") r = [...r].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (sort === "rate") r = [...r].sort((a, b) => (a.rate_credits || 0) - (b.rate_credits || 0));
    return r;
  }, [list, q, industry, maxRate, sort]);

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, skill, title..." className="w-full rounded-xl border border-slate-300 dark:border-slate-700 dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none" />
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300"><SlidersHorizontal className="h-4 w-4" /> <span className="hidden sm:inline">Filters</span></button>
        </div>
        <div className={`${showFilters ? "grid" : "hidden md:grid"} grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 p-4`}>
          <div><label className="text-xs font-medium text-slate-500 mb-1 block">Industry</label><select value={industry} onChange={(e) => setIndustry(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-2 py-2 text-sm dark:text-white">{INDUSTRIES.map((i) => <option key={i}>{i}</option>)}</select></div>
          <div><label className="text-xs font-medium text-slate-500 mb-1 block">Max rate: {maxRate} credits</label><input type="range" min={20} max={200} value={maxRate} onChange={(e) => setMaxRate(Number(e.target.value))} className="w-full accent-blue-600 mt-2" /></div>
          <div><label className="text-xs font-medium text-slate-500 mb-1 block">Sort by</label><select value={sort} onChange={(e) => setSort(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-2 py-2 text-sm dark:text-white"><option value="relevant">Most relevant</option><option value="rating">Highest rated</option><option value="rate">Lowest rate</option></select></div>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-64" />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No professionals found" desc="Try adjusting your search or filters." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((i) => (
            <div key={i.id} className="rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 p-5 shadow-sm hover:shadow-md transition">
              <div className="flex items-start gap-3">
                <div className="h-14 w-14 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden shrink-0">{i.avatar_url ? <img src={i.avatar_url} className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center font-semibold text-slate-500">{i.full_name?.[0]}</div>}</div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-slate-900 dark:text-white truncate">{i.full_name}</div>
                  <div className="text-sm text-slate-500 truncate">{i.title}</div>
                  <div className="flex items-center gap-1 mt-1 text-xs text-amber-500"><Star className="h-3.5 w-3.5 fill-amber-400" /> {i.rating} · <span className="text-slate-400">{i.completed_meetings} meetings</span></div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3 text-xs text-slate-500"><span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {i.location}</span><span className="flex items-center gap-1"><Circle className="h-2 w-2 fill-teal-500 text-teal-500" /> {i.availability_status}</span></div>
              <div className="mt-3 flex flex-wrap gap-1.5">{(i.skills || []).slice(0, 3).map((s) => <span key={s} className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs text-slate-600 dark:text-slate-300">{s}</span>)}</div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1 font-semibold text-slate-900 dark:text-white"><Coins className="h-4 w-4 text-amber-500" /> {i.rate_credits} <span className="text-xs font-normal text-slate-400">/ mtg</span></span>
                <div className="flex gap-2">
                  <button onClick={() => onViewProfile?.(i.id)} className="rounded-lg border border-slate-300 dark:border-slate-600 px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800">View</button>
                  <button onClick={() => setSelected(i)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Request</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && <BookingModal ind={selected} wallet={wallet} onClose={() => setSelected(null)} onBooked={reload} />}
    </div>
  );
}
