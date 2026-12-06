'use client';
import {useState,type FormEvent} from 'react';
import type {memorialContact} from '@/lib/ui-strings';
export function ContactForm({t}:{t:typeof memorialContact}){
 const [busy,setBusy]=useState(false), [status,setStatus]=useState('');
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault(); if(busy)return;
  const form=event.currentTarget, data=new FormData(form), email=String(data.get('email')??'').trim();
  setBusy(true);setStatus(t.sending);
  try{
   const response=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:data.get('message'),consent:data.has('consent'),...(email?{email}:{})})});
   if(response.status===201){form.reset();setStatus(t.sent);}
   else setStatus(response.status===429?t.rate:response.status===400?t.invalid:t.unavailable);
  }catch{setStatus(t.unavailable);}finally{setBusy(false);}
 }
 return <form data-shipsite-contact className="mem-contact-form" onSubmit={submit} aria-busy={busy}>
  <label>{t.email}<input type="email" name="email" autoComplete="email" maxLength={254}/></label>
  <label>{t.message}<textarea name="message" required rows={5} maxLength={2000}/></label>
  <label className="mem-consent"><input type="checkbox" name="consent" required/>{t.consent}</label>
  <button className="mem-primary" type="submit" disabled={busy}>{busy?t.sending:t.send}</button>
  <p data-shipsite-status role="status" aria-live="polite">{status}</p>
 </form>;
}
