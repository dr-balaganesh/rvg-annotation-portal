 "use client";
import {useEffect,useState} from "react";
import AuthGate from "../../components/AuthGate";
import Topbar from "../../components/Topbar";
import {supabase} from "../../lib/supabase";
function DashboardBody({user,profile}){
 const [cases,setCases]=useState([]),[annotations,setAnnotations]=useState([]),[loading,setLoading]=useState(true),[err,setErr]=useState("");
 useEffect(()=>{(async()=>{const sb=supabase();const [{data:c,error:ce},{data:a,error:ae}]=await Promise.all([sb.from("cases").select("id,case_code").order("case_code"),sb.from("annotations").select("case_id,status,updated_at").eq("operator_id",user.id)]);if(ce||ae)setErr(ce?.message||ae?.message);setCases(c||[]);setAnnotations(a||[]);setLoading(false);})();},[user.id]);
 const byCase=new Map(annotations.map(a=>[a.case_id,a]));
 const done=annotations.filter(a=>a.status==="submitted").length;
 return <><Topbar profile={profile}/><main className="container"><div className="page-head"><div><div className="eyebrow">OPERATOR WORKSPACE</div><h1>Your assigned cases</h1><p className="muted">Each operator's annotations are private to that operator and the research administrator.</p></div><div className="stat"><strong>{done}/{cases.length}</strong><span>Submitted</span></div></div>{err&&<div className="notice error">{err}</div>}{loading?<p>Loading cases…</p>:<div className="case-list">{cases.map((c,i)=>{const a=byCase.get(c.id);return <article className="case-row" key={c.id}><div><div className="case-code">{c.case_code}</div><div className="muted small-text">{a?.status==="submitted"?"Submitted":a?.status==="draft"?"Draft saved":"Not started"}</div></div><span className={`status ${a?.status||"new"}`}>{a?.status||"new"}</span><a className="button primary" href={`/case/${c.id}`}>{a?.status==="submitted"?"Review":"Annotate"}</a></article>})}{cases.length===0&&<div className="panel">No cases have been uploaded yet. Contact the administrator.</div>}</div>}</main></>;
}
export default function Dashboard(){return <AuthGate>{(user,profile)=><DashboardBody user={user} profile={profile}/>}</AuthGate>}
