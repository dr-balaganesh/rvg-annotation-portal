 "use client";
import {useEffect,useState} from "react";
import {useParams,useRouter} from "next/navigation";
import AuthGate from "../../../components/AuthGate";
import Topbar from "../../../components/Topbar";
import {supabase} from "../../../lib/supabase";
const fields=[
 ["pre_pai","PRE-OP PAI score",["0","1","2","3","4","5"]],
 ["post_pai","POST-OP PAI score",["0","1","2","3","4","5"]],
 ["pre_lesion","PRE-OP periapical lesion",["Absent","Present","Uncertain"]],
 ["post_lesion","POST-OP periapical lesion",["Absent","Present","Uncertain"]],
 ["root_filling_length","Root filling length",["Adequate","Short","Overextended","Not assessable"]],
 ["homogeneity","Homogeneity",["Homogeneous","Inhomogeneous","Not assessable"]],
 ["extent","Extent of root filling",["All canals filled","Incomplete","Not assessable"]],
 ["overall_quality","Overall technical quality",["Adequate","Inadequate","Not assessable"]],
 ["followup_interval","Follow-up interval",["Immediate","< 6 months","6–12 months","> 12 months","Unknown"]]
];
function CaseBody({user,profile}){
 const {id}=useParams(),router=useRouter();const [record,setRecord]=useState(null),[form,setForm]=useState({}),[urls,setUrls]=useState({}),[busy,setBusy]=useState(true),[saving,setSaving]=useState(false),[msg,setMsg]=useState("");
 useEffect(()=>{(async()=>{const sb=supabase();const {data:c,error}=await sb.from("cases").select("*").eq("id",id).single();if(error){setMsg(error.message);setBusy(false);return;}setRecord(c);const {data:a}=await sb.from("annotations").select("*").eq("case_id",id).eq("operator_id",user.id).maybeSingle();setForm(a||{});const [pre,post]=await Promise.all([sb.storage.from("rvg-images").createSignedUrl(c.pre_image_path,3600),sb.storage.from("rvg-images").createSignedUrl(c.post_image_path,3600)]);setUrls({pre:pre.data?.signedUrl,post:post.data?.signedUrl});setBusy(false);})();},[id,user.id]);
 function change(k,v){setForm(f=>({...f,[k]:v}));}
 async function save(status){setSaving(true);setMsg("");const payload={operator_id:user.id,case_id:id,status,updated_at:new Date().toISOString(),pre_pai:form.pre_pai||null,post_pai:form.post_pai||null,pre_lesion:form.pre_lesion||null,post_lesion:form.post_lesion||null,root_filling_length:form.root_filling_length||null,homogeneity:form.homogeneity||null,extent:form.extent||null,overall_quality:form.overall_quality||null,followup_interval:form.followup_interval||"Unknown",comments:form.comments||""};const {error}=await supabase().from("annotations").upsert(payload,{onConflict:"operator_id,case_id"});setSaving(false);if(error){setMsg(error.message);return;}setMsg(status==="submitted"?"Annotation submitted.":"Draft saved.");if(status==="submitted")router.push("/dashboard");}
 if(busy)return <main className="center">Loading case…</main>;
 if(!record)return <main className="container"><div className="notice error">{msg||"Case not found"}</div></main>;
 return <><Topbar profile={profile}/><main className="container"><div className="page-head"><div><div className="eyebrow">CASE ANNOTATION</div><h1>{record.case_code}</h1><p className="muted">Compare the paired radiographs and complete the approved study rubric.</p></div><a href="/dashboard" className="button secondary">Back to cases</a></div><div className="image-grid"><section className="image-panel"><h3>PRE-OP</h3>{urls.pre?<a href={urls.pre} target="_blank" rel="noreferrer"><img src={urls.pre} alt="Pre-operative radiograph"/></a>:<p>Image unavailable</p>}</section><section className="image-panel"><h3>POST-OP</h3>{urls.post?<a href={urls.post} target="_blank" rel="noreferrer"><img src={urls.post} alt="Post-operative radiograph"/></a>:<p>Image unavailable</p>}</section></div><section className="panel"><h2>Annotation form</h2><div className="form-grid">{fields.map(([key,label,opts])=><label key={key}>{label}<select value={form[key]||""} onChange={e=>change(key,e.target.value)}><option value="">Select…</option>{opts.map(o=><option key={o}>{o}</option>)}</select></label>)}</div><label>Comments<textarea rows="4" value={form.comments||""} onChange={e=>change("comments",e.target.value)} placeholder="Optional observations or uncertainty"/></label><div className="form-actions"><button className="secondary" disabled={saving} onClick={()=>save("draft")}>Save draft</button><button className="primary" disabled={saving} onClick={()=>save("submitted")}>{saving?"Saving…":"Submit annotation"}</button></div>{msg&&<div className="notice">{msg}</div>}<p className="tiny">Submitting records your assessment; it does not establish radiographic healing or clinical treatment success. Interpret follow-up timing according to the study protocol.</p></section></main></>;
}
export default function CasePage(){return <AuthGate>{(user,profile)=><CaseBody user={user} profile={profile}/>}</AuthGate>}
