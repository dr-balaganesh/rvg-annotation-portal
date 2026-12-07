"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {supabase} from "../../lib/supabase";

// Operator usernames are mapped to dedicated, non-deliverable internal Auth emails.
// These addresses are only identifiers for Supabase Auth; operators enter op1/op2.
const OPERATOR_LOGIN_EMAILS = {
  op1: "op1@rvg-annotation.local",
  op2: "op2@rvg-annotation.local",
};

export default function Login(){
 const [mode,setMode]=useState("login"),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[username,setUsername]=useState(""),[busy,setBusy]=useState(false),[msg,setMsg]=useState("");
 const router=useRouter();
 async function submit(e){
  e.preventDefault();setBusy(true);setMsg("");
  const sb=supabase();let result;
  if(mode==="login"){
   const entered=email.trim();
   const normalized=entered.toLowerCase();
   const authEmail=OPERATOR_LOGIN_EMAILS[normalized]||entered;
   result=await sb.auth.signInWithPassword({email:authEmail,password});
  } else {
   result=await sb.auth.signUp({email:email.trim(),password,options:{data:{username:username.trim()||email.trim()}}});
  }
  setBusy(false);
  if(result.error){setMsg(result.error.message);return;}
  if(mode==="login") router.replace("/dashboard");
  else setMsg("Registration submitted. Check your email if confirmation is enabled. Your account will remain pending until an administrator approves it.");
 }
 return <main className="auth-shell"><section className="auth-card"><div className="eyebrow">RESEARCH ANNOTATION WORKSPACE</div><h1>RVG Annotation Portal</h1><p className="muted">Paired PRE-OP / POST-OP radiographic annotation</p><div className="tabs"><button className={mode==="login"?"active":""} onClick={()=>{setMode("login");setMsg("")}}>Sign in</button><button className={mode==="signup"?"active":""} onClick={()=>{setMode("signup");setMsg("")}}>Register</button></div><form onSubmit={submit}>{mode==="signup"&&<label>Display name<input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Your name"/></label>}<label>{mode==="login"?"Username or admin email":"Email"}<input type={mode==="login"?"text":"email"} required value={email} onChange={e=>setEmail(e.target.value)} placeholder={mode==="login"?"op1, op2, or admin email":"name@example.com"} autoComplete={mode==="login"?"username":"email"}/></label><label>Password<input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==="login"?"current-password":"new-password"}/></label><button className="primary full" disabled={busy}>{busy?"Please wait…":mode==="login"?"Sign in":"Create operator account"}</button></form>{mode==="login"&&<p className="forgot-link"><Link href="/forgot-password">Forgot password?</Link></p>}{msg&&<div className="notice">{msg}</div>}<p className="tiny">Operator access requires administrator approval. Do not use identifiable patient information.</p></section></main>
}
