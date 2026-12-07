 "use client";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
export default function Topbar({profile}) {
  const router=useRouter();
  return <header className="topbar"><a className="brand" href="/dashboard">RVG <span>Annotation Portal</span></a><div className="top-actions"><span>{profile?.username || "User"} · {profile?.role}</span>{profile?.role==="admin" && <a href="/admin">Admin</a>}<button className="secondary small" onClick={async()=>{await supabase().auth.signOut();router.replace("/login")}}>Sign out</button></div></header>;
}