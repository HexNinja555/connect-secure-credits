import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import { Skeleton } from "@/components/dashboard/widgets";
import { Loader2, Circle } from "lucide-react";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function ProfileSettings() {
  const { session, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [f, setF] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [days, setDays] = useState<string[]>(["Mon", "Tue", "Wed", "Thu", "Fri"]);
  const uid = session?.user?.id;

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("individual_profiles").select("*").eq("id", uid).single();
      const { data: p } = await supabase.from("profiles").select("full_name, avatar_url").eq("id", uid).single();
      setF({ ...data, full_name: p?.full_name, skills: (data?.skills || []).join(", ") });
    })();
  }, [uid]);

  if (!f) return <div className="space-y-4"><Skeleton className="h-32" /><Skeleton className="h-48" /></div>;

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      await supabase.from("profiles").update({ full_name: f.full_name }).eq("id", uid);
      await supabase.from("individual_profiles").update({ title: f.title, location: f.location, bio: f.bio, rate_credits: Number(f.rate_credits), skills: String(f.skills).split(",").map((s: string) => s.trim()).filter(Boolean), availability_status: f.availability_status }).eq("id", uid);
      toast("Profile saved"); refreshProfile();
    } catch { toast("Failed to save", "error"); }
    setBusy(false);
  };

  const inputCls = "w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white";

  return (
    <form onSubmit={save} className="max-w-2xl space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 p-6 space-y-4">
        <h3 className="font-semibold text-slate-900 dark:text-white">Profile details</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">Full name</label><input className={inputCls} value={f.full_name || ""} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></div>
          <div><label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">Title</label><input className={inputCls} value={f.title || ""} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
          <div><label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">Location</label><input className={inputCls} value={f.location || ""} onChange={(e) => setF({ ...f, location: e.target.value })} /></div>
          <div><label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">Rate (credits)</label><input type="number" className={inputCls} value={f.rate_credits || 0} onChange={(e) => setF({ ...f, rate_credits: e.target.value })} /></div>
        </div>
        <div><label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">Skills (comma separated)</label><input className={inputCls} value={f.skills} onChange={(e) => setF({ ...f, skills: e.target.value })} /></div>
        <div><label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">Bio</label><textarea rows={3} className={inputCls} value={f.bio || ""} onChange={(e) => setF({ ...f, bio: e.target.value })} /></div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 p-6 space-y-4">
        <h3 className="font-semibold text-slate-900 dark:text-white">Availability</h3>
        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">Status</label>
          <div className="flex gap-2">{["available", "busy", "vacation"].map((s) => <button type="button" key={s} onClick={() => setF({ ...f, availability_status: s })} className={`rounded-lg px-4 py-2 text-sm font-medium capitalize flex items-center gap-1.5 ${f.availability_status === s ? "bg-blue-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}`}><Circle className={`h-2 w-2 ${s === "available" ? "fill-teal-400 text-teal-400" : s === "busy" ? "fill-amber-400 text-amber-400" : "fill-slate-400 text-slate-400"}`} /> {s}</button>)}</div>
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">Weekly available days</label>
          <div className="flex flex-wrap gap-2">{DAYS.map((d) => <button type="button" key={d} onClick={() => setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d])} className={`rounded-lg px-3.5 py-2 text-sm font-medium ${days.includes(d) ? "bg-teal-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}`}>{d}</button>)}</div>
        </div>
      </div>

      <button disabled={busy} className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 flex items-center gap-2 disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save changes</button>
    </form>
  );
}
