import React, { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import { Layers, Loader2 } from "lucide-react";

const INDUSTRIES = ["Technology", "Marketing", "Finance", "Design", "Sales", "Consulting", "Legal", "Healthcare"];
const LEVELS = ["Junior", "Mid", "Senior", "Expert"];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">{label}</label>{children}</div>;
}
const inputCls = "w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none";

export default function Onboarding() {
  const { session, profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const uid = session?.user?.id;
  const role = profile?.role;

  // individual
  const [f, setF] = useState<any>({ full_name: "", title: "", location: "", industry: "Technology", skills: "", experience_level: "Senior", bio: "", rate_credits: 60, timezone: "UTC", website: "" });
  // business
  const [b, setB] = useState<any>({ company_name: "", company_size: "1-10", industry: "Technology", location: "", website: "", description: "", contact_name: "", contact_email: session?.user?.email || "" });

  const finishInd = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      await supabase.from("profiles").update({ full_name: f.full_name, status: "active" }).eq("id", uid);
      await supabase.from("individual_profiles").upsert({ id: uid, title: f.title, location: f.location, industry: f.industry, skills: f.skills.split(",").map((s: string) => s.trim()).filter(Boolean), experience_level: f.experience_level, bio: f.bio, rate_credits: Number(f.rate_credits), timezone: f.timezone, website: f.website, availability_status: "available" });
      toast("Profile created! Welcome to LedgerMatch.");
      await refreshProfile();
    } catch (err: any) { toast(err.message, "error"); }
    setBusy(false);
  };
  const finishBiz = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      await supabase.from("profiles").update({ full_name: b.company_name, status: "active" }).eq("id", uid);
      await supabase.from("business_profiles").upsert({ id: uid, company_name: b.company_name, company_size: b.company_size, industry: b.industry, location: b.location, website: b.website, description: b.description, contact_name: b.contact_name, contact_email: b.contact_email });
      toast("Company profile created! 500 welcome credits added.");
      await refreshProfile();
    } catch (err: any) { toast(err.message, "error"); }
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xl justify-center">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-white"><Layers className="h-5 w-5" /></span>
          LedgerMatch
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 shadow-xl ring-1 ring-slate-200 dark:ring-slate-800 p-7">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{role === "business" ? "Set up your company" : "Complete your profile"}</h1>
          <p className="text-sm text-slate-500 mt-1">{role === "business" ? "Tell us about your business to start booking." : "This is what businesses will see in the directory."}</p>

          {role === "individual" ? (
            <form onSubmit={finishInd} className="mt-6 grid sm:grid-cols-2 gap-4">
              <Field label="Full name"><input required className={inputCls} value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></Field>
              <Field label="Title / headline"><input required className={inputCls} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Senior Product Strategist" /></Field>
              <Field label="Location"><input className={inputCls} value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} placeholder="San Francisco, CA" /></Field>
              <Field label="Industry"><select className={inputCls} value={f.industry} onChange={(e) => setF({ ...f, industry: e.target.value })}>{INDUSTRIES.map((i) => <option key={i}>{i}</option>)}</select></Field>
              <Field label="Experience level"><select className={inputCls} value={f.experience_level} onChange={(e) => setF({ ...f, experience_level: e.target.value })}>{LEVELS.map((i) => <option key={i}>{i}</option>)}</select></Field>
              <Field label="Meeting rate (credits)"><input type="number" min={10} className={inputCls} value={f.rate_credits} onChange={(e) => setF({ ...f, rate_credits: e.target.value })} /></Field>
              <div className="sm:col-span-2"><Field label="Skills (comma separated)"><input className={inputCls} value={f.skills} onChange={(e) => setF({ ...f, skills: e.target.value })} placeholder="Product Strategy, Roadmapping, UX" /></Field></div>
              <div className="sm:col-span-2"><Field label="Bio"><textarea rows={3} className={inputCls} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></Field></div>
              <Field label="Timezone"><input className={inputCls} value={f.timezone} onChange={(e) => setF({ ...f, timezone: e.target.value })} /></Field>
              <Field label="Website (optional)"><input className={inputCls} value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} /></Field>
              <div className="sm:col-span-2"><button disabled={busy} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 flex items-center justify-center gap-2 disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Finish setup</button></div>
            </form>
          ) : (
            <form onSubmit={finishBiz} className="mt-6 grid sm:grid-cols-2 gap-4">
              <Field label="Company name"><input required className={inputCls} value={b.company_name} onChange={(e) => setB({ ...b, company_name: e.target.value })} /></Field>
              <Field label="Company size"><select className={inputCls} value={b.company_size} onChange={(e) => setB({ ...b, company_size: e.target.value })}>{["1-10", "11-50", "51-200", "200+"].map((i) => <option key={i}>{i}</option>)}</select></Field>
              <Field label="Industry"><select className={inputCls} value={b.industry} onChange={(e) => setB({ ...b, industry: e.target.value })}>{INDUSTRIES.map((i) => <option key={i}>{i}</option>)}</select></Field>
              <Field label="Location"><input className={inputCls} value={b.location} onChange={(e) => setB({ ...b, location: e.target.value })} /></Field>
              <Field label="Website"><input className={inputCls} value={b.website} onChange={(e) => setB({ ...b, website: e.target.value })} /></Field>
              <Field label="Contact person"><input className={inputCls} value={b.contact_name} onChange={(e) => setB({ ...b, contact_name: e.target.value })} /></Field>
              <Field label="Contact email"><input type="email" className={inputCls} value={b.contact_email} onChange={(e) => setB({ ...b, contact_email: e.target.value })} /></Field>
              <div className="sm:col-span-2"><Field label="Description"><textarea rows={3} className={inputCls} value={b.description} onChange={(e) => setB({ ...b, description: e.target.value })} /></Field></div>
              <div className="sm:col-span-2"><button disabled={busy} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 flex items-center justify-center gap-2 disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Finish setup</button></div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
