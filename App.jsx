import React, { useEffect, useMemo, useState } from "react";
import { auth, db } from "./firebase";
import {
  RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged, signOut
} from "firebase/auth";
import {
  addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, orderBy, query,
  serverTimestamp, where
} from "firebase/firestore";

const ADMIN_PHONE = "+919096942088";
const inr = n => new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(n||0));
const cleanPhone = s => {
  const d = String(s||"").replace(/\D/g,"");
  if (d.length===10) return "+91"+d;
  if (d.length===12 && d.startsWith("91")) return "+"+d;
  return s.startsWith("+") ? s : "+"+d;
};

export default function App(){
  const [user,setUser]=useState(null), [phone,setPhone]=useState(""), [otp,setOtp]=useState("");
  const [confirmation,setConfirmation]=useState(null), [recaptchaReady,setRecaptchaReady]=useState(false);
  const [error,setError]=useState(""), [members,setMembers]=useState([]), [payments,setPayments]=useState([]);
  const [name,setName]=useState(""), [memberPhone,setMemberPhone]=useState("");
  const [selected,setSelected]=useState(""), [amount,setAmount]=useState("100"), [months,setMonths]=useState("1"), [paidOn,setPaidOn]=useState(new Date().toISOString().slice(0,10));
  const [tab,setTab]=useState("home");
  const isAdmin = user?.phoneNumber === ADMIN_PHONE;

  useEffect(()=>onAuthStateChanged(auth,setUser),[]);
  useEffect(()=>{
    if(!user) return;
    const qMembers = isAdmin
      ? query(collection(db,"members"),orderBy("name"))
      : query(collection(db,"members"),where("phone","==",user.phoneNumber));
    const unsub1=onSnapshot(qMembers,s=>setMembers(s.docs.map(d=>({id:d.id,...d.data()}))),e=>setError(e.message));
    const qPayments = isAdmin
      ? query(collection(db,"payments"),orderBy("paidOn","desc"))
      : query(collection(db,"payments"),where("memberPhone","==",user.phoneNumber),orderBy("paidOn","desc"));
    const unsub2=onSnapshot(qPayments,s=>setPayments(s.docs.map(d=>({id:d.id,...d.data()}))),e=>setError(e.message));
    return ()=>{unsub1();unsub2();};
  },[user,isAdmin]);

  const total = payments.reduce((a,p)=>a+Number(p.amount||0),0);
  const myPayments = isAdmin ? payments : payments.filter(p=>p.memberPhone===user?.phoneNumber);

  async function sendOtp(e){
    e.preventDefault(); setError("");
    try{
      if(!window.recaptchaVerifier){
        window.recaptchaVerifier=new RecaptchaVerifier(auth,"recaptcha-container",{size:"normal"});
      }
      const result=await signInWithPhoneNumber(auth,cleanPhone(phone),window.recaptchaVerifier);
      setConfirmation(result);
    }catch(err){setError(err.message); try{window.recaptchaVerifier?.clear();window.recaptchaVerifier=null;}catch{}}
  }
  async function verifyOtp(e){
    e.preventDefault(); setError("");
    try{await confirmation.confirm(otp);}catch(err){setError("OTP चुकीचा किंवा कालबाह्य आहे. पुन्हा प्रयत्न करा.");}
  }
  async function addMember(e){
    e.preventDefault(); setError("");
    try{
      await addDoc(collection(db,"members"),{name:name.trim(),phone:cleanPhone(memberPhone),createdAt:serverTimestamp()});
      setName("");setMemberPhone("");
    }catch(err){setError(err.message);}
  }
  async function removeMember(m){
    if(!confirm(`${m.name} हा सदस्य काढायचा आहे का? जुन्या हिशोबाच्या नोंदी राहतील.`)) return;
    try{await deleteDoc(doc(db,"members",m.id));}catch(err){setError(err.message);}
  }
  async function addPayment(e){
    e.preventDefault(); setError("");
    const m=members.find(x=>x.id===selected);
    if(!m){setError("सदस्य निवडा.");return;}
    try{
      await addDoc(collection(db,"payments"),{
        memberId:m.id, memberName:m.name, memberPhone:m.phone,
        amount:Number(amount)*Number(months), monthlyAmount:Number(amount),
        months:Number(months), paidOn, createdAt:serverTimestamp(), createdBy:user.phoneNumber
      });
      setSelected("");
    }catch(err){setError(err.message);}
  }

  if(!user) return <main className="auth"><section className="panel"><div className="mark">नि</div><h1>निरंजन संस्थान एकनाथवाडी</h1><h2>संचित निधी</h2><p>मोबाईल OTP द्वारे सुरक्षित प्रवेश</p>
    {!confirmation ? <form onSubmit={sendOtp}><label>मोबाईल नंबर</label><input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="10 अंकी मोबाईल नंबर" required/><div id="recaptcha-container"></div><button>OTP पाठवा</button></form>
    : <form onSubmit={verifyOtp}><label>SMS मधील OTP</label><input value={otp} onChange={e=>setOtp(e.target.value)} inputMode="numeric" maxLength="6" placeholder="6 अंकी OTP" required/><button>प्रवेश करा</button></form>}
    {error&&<p className="error">{error}</p>}<small>प्रवेशासाठी तुमचा नोंदणीकृत मोबाईल नंबर वापरा.</small>
  </section></main>;

  return <main className="wrap"><header><div><h1>निरंजन संस्थान एकनाथवाडी</h1><p>संचित निधी व्यवस्थापन</p></div><button className="secondary" onClick={()=>signOut(auth)}>बाहेर पडा</button></header>
    <section className="welcome"><div><span>{isAdmin?"प्रशासक":"सदस्य"}</span><h2>{user.phoneNumber}</h2></div><div className="total"><small>{isAdmin?"एकूण जमा":"तुमची एकूण बचत"}</small><strong>{inr(total)}</strong></div></section>
    <nav>{["home",...(isAdmin?["members","entry","report"]:[])].map(t=><button className={tab===t?"active":""} onClick={()=>setTab(t)} key={t}>{({home:"माझा हिशोब",members:"सदस्य",entry:"जमा नोंद",report:"अहवाल"})[t]}</button>)}</nav>
    {error&&<p className="error">{error}</p>}
    {tab==="home"&&<section className="panel"><h2>{isAdmin?"अलीकडील जमा नोंदी":"तुमच्या जमा नोंदी"}</h2>{myPayments.length===0?<p className="muted">अजून जमा नोंद उपलब्ध नाही.</p>:<div className="table">{myPayments.map(p=><article className="record" key={p.id}><div><b>{p.memberName}</b><small>{p.paidOn} · {p.months} महिना/महिने</small></div><strong>{inr(p.amount)}</strong></article>)}</div>}</section>}
    {tab==="members"&&isAdmin&&<><section className="panel"><h2>नवीन सदस्य जोडा</h2><form onSubmit={addMember} className="formgrid"><input value={name} onChange={e=>setName(e.target.value)} placeholder="सदस्याचे पूर्ण नाव" required/><input value={memberPhone} onChange={e=>setMemberPhone(e.target.value)} placeholder="मोबाईल नंबर" required/><button>सदस्य जोडा</button></form></section><section className="panel"><h2>सदस्य यादी ({members.length})</h2>{members.map(m=><article className="record" key={m.id}><div><b>{m.name}</b><small>{m.phone}</small></div><button className="danger" onClick={()=>removeMember(m)}>काढा</button></article>)}</section></>}
    {tab==="entry"&&isAdmin&&<section className="panel"><h2>मासिक जमा नोंद</h2><form onSubmit={addPayment} className="formgrid"><label>सदस्य<select value={selected} onChange={e=>setSelected(e.target.value)} required><option value="">सदस्य निवडा</option>{members.map(m=><option value={m.id} key={m.id}>{m.name} – {m.phone}</option>)}</select></label><label>दरमहा रक्कम (₹)<input type="number" value={amount} onChange={e=>setAmount(e.target.value)} min="1" required/></label><label>किती महिन्यांची जमा?<input type="number" value={months} onChange={e=>setMonths(e.target.value)} min="1" max="120" required/></label><label>पैसे मिळाल्याची तारीख<input type="date" value={paidOn} onChange={e=>setPaidOn(e.target.value)} required/></label><p className="calc">एकूण जमा: <b>{inr(Number(amount)*Number(months))}</b></p><button>जमा नोंद सेव्ह करा</button></form></section>}
    {tab==="report"&&isAdmin&&<section className="panel"><h2>जमा अहवाल</h2><p>एकूण सदस्य: <b>{members.length}</b></p><p>एकूण जमा: <b>{inr(total)}</b></p><button onClick={()=>window.print()}>प्रिंट / PDF</button><button className="secondary" onClick={()=>{const rows=[["सदस्य","मोबाईल","तारीख","महिने","रक्कम"],...payments.map(p=>[p.memberName,p.memberPhone,p.paidOn,p.months,p.amount])];const csv="\uFEFF"+rows.map(r=>r.map(x=>`"${String(x??"").replaceAll('"','""')}"`).join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download="sanchit-nidhi-report.csv";a.click();URL.revokeObjectURL(a.href);}}>Excel साठी CSV डाउनलोड</button></section>}
    <footer>सदस्यांना फक्त स्वतःचा हिशोब दिसेल. प्रशासकाला सर्व नोंदी दिसतील.</footer>
  </main>;
}