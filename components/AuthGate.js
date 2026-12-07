 "use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export default function AuthGate({ children, adminOnly=false }) {
  const [state,setState] = useState({loading:true,user:null,profile:null});
  const router = useRouter();
  useEffect(() => {
    let alive = true;
    const sb = supabase();
    async function load() {
      const {data:{user}} = await sb.auth.getUser();
      if (!user) { router.replace("/login"); return; }
      const {data:profile,error} = await sb.from("profiles").select("id,username,role,is_approved").eq("id",user.id).single();
      if (error || !profile) { setState({loading:false,user,profile:null}); return; }
      if (profile.role !== "admin" && !profile.is_approved) {
        setState({loading:false,user,profile});
        return;
      }
      if (adminOnly && profile.role !== "admin") { router.replace("/dashboard"); return; }
      if (alive) setState({loading:false,user,profile});
    }
    load();
    const {data:{subscription}} = sb.auth.onAuthStateChange(() => load());
    return () => { alive=false; subscription.unsubscribe(); };
  },[router,adminOnly]);
  if (state.loading) return <main className="center"><div className="panel">Checking your account…</div></main>;
  if (!state.user) return null;
  if (!state.profile) return <main className="center"><div className="panel"><h2>Profile not found</h2><p>Contact the administrator. Your account profile could not be loaded.</p></div></main>;
  if (state.profile.role !== "admin" && !state.profile.is_approved) return <main className="center"><div className="panel"><h2>Approval pending</h2><p>Your registration is complete, but an administrator must approve your account before you can access the cases.</p><button onClick={async()=>{await supabase().auth.signOut();router.replace("/login")}}>Sign out</button></div></main>;
  return <>{children(state.user,state.profile)}</>;
}