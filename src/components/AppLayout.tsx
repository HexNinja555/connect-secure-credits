import React, { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { Loader2, Layers } from "lucide-react";
import PublicNav from "@/components/public/PublicNav";
import Footer from "@/components/public/Footer";
import Landing from "@/components/public/Landing";
import { About, Pricing, Contact } from "@/components/public/SimplePages";
import AuthPage from "@/components/auth/AuthPage";
import Onboarding from "@/components/onboarding/Onboarding";
import Shell from "@/components/dashboard/Shell";
import DashboardHome from "@/components/dashboard/DashboardHome";
import Directory from "@/components/dashboard/Directory";
import Meetings from "@/components/dashboard/Meetings";
import WalletView from "@/components/dashboard/WalletView";
import ProfileSettings from "@/components/dashboard/ProfileSettings";
import Admin from "@/components/dashboard/Admin";
import ProfileDetail from "@/components/dashboard/ProfileDetail";

export default function AppLayout() {
  const { session, profile, loading } = useAuth();
  const [page, setPage] = useState("home");
  const [view, setView] = useState("dashboard");
  const [profileId, setProfileId] = useState<string | null>(null);

  const openProfile = (id: string) => { setProfileId(id); setView("profile-detail"); };

  const go = (v: string) => {
    if (v.includes("#")) { setPage(v.split("#")[0]); setTimeout(() => document.getElementById(v.split("#")[1])?.scrollIntoView({ behavior: "smooth" }), 50); }
    else { setPage(v); window.scrollTo(0, 0); }
  };

  useEffect(() => {
    if (profile?.role === "admin") setView("admin");
    else setView("dashboard");
  }, [profile?.role]);

  if (loading) return (
    <div className="min-h-screen grid place-items-center bg-slate-50 dark:bg-slate-950">
      <div className="flex flex-col items-center gap-3 text-slate-500">
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-white"><Layers className="h-6 w-6" /></span>
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    </div>
  );

  // Authenticated
  if (session && profile) {
    if (profile.status === "pending_onboarding") return <Onboarding />;
    return (
      <Shell view={view} setView={setView}>
        {profile.role === "admin" ? <Admin view={view} /> :
          view === "profile-detail" && profileId ? <ProfileDetail id={profileId} onBack={() => setView("directory")} /> :
          view === "dashboard" ? <DashboardHome go={setView} /> :
          view === "directory" ? <Directory onViewProfile={openProfile} /> :
          view === "meetings" ? <Meetings /> :
          view === "wallet" ? <WalletView /> :
          view === "settings" ? <ProfileSettings /> :
          <DashboardHome go={setView} />}
      </Shell>
    );
  }

  // Public / auth
  if (page === "login" || page === "signup") return <AuthPage mode={page as any} go={go} />;

  return (
    <div className="bg-white dark:bg-slate-950 min-h-screen flex flex-col">
      <PublicNav go={go} />
      <div className="flex-1">
        {page === "about" ? <About go={go} /> : page === "pricing" ? <Pricing go={go} /> : page === "contact" ? <Contact /> : <Landing go={go} />}
      </div>
      <Footer go={go} />
    </div>
  );
}
