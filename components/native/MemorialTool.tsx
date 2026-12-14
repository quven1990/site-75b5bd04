'use client';
import {track} from '../../lib/shipsite-events';
import {useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import type {memorialStrings} from '@/lib/ui-strings';
import {type Memorial,type Draft,readMemorial,setMemorial,newMemorial,requestEditFocus,takeEditFocus,listDrafts,saveDraft,removeDraft,encodePhoto,downloadMemorial} from '@/lib/memorial';
type Words=typeof memorialStrings;
function Result({record,t,edit}:{record:Memorial;t:Words;edit:()=>void}) {
 const [status,setStatus]=useState(''),[saving,setSaving]=useState(false);
 return <div className="mem-result" data-tool-output tabIndex={-1}>
 <article className="mem-page"><h2>{record.name.trim()||t.unnamed}</h2><p>{t[record.species]}</p>{record.birth&&<p>{t.birth}：{record.birth}</p>}{record.passing&&<p>{t.passing}：{record.passing}</p>}
 {record.story&&<section><h3>{t.story}</h3><p>{record.story}</p></section>}
 {!!record.photos.length&&<div className="mem-gallery">{record.photos.map(p=><figure key={p.id}><img src={p.src} alt={p.name}/><figcaption>{p.name}</figcaption></figure>)}</div>}
 {record.dedication&&<section><h3>{t.dedication}</h3><p>{record.dedication}</p></section>}</article>
 <div className="mem-delivery"><p>{t.copies}</p><div className="mem-actions">
 <button type="button" data-tool-download className="mem-primary" onClick={()=>{try{downloadMemorial(record,t,'zh-CN');track('export',{format:'html'});setStatus(t.downloaded);}catch{track('task_error',{reason:'export_error'});setStatus(t.downloadError);}}}>{t.download}</button>
 <button type="button" disabled={saving} aria-busy={saving} onClick={async()=>{setSaving(true);try{await saveDraft(record);setStatus(t.saved);}catch{track('task_error',{reason:'storage_error'});setStatus(t.saveError);}finally{setSaving(false);}}}>{t.save}</button>
 <button type="button" className="mem-quiet" onClick={edit}>{t.edit}</button></div><p role="status">{status}</p></div></div>;
}
export function MemorialEditor({t}:{t:Words}) {
 const [record,setRecord]=useState<Memorial|null>(null),[preview,setPreview]=useState(false),[busy,setBusy]=useState(false),[drag,setDrag]=useState(false);
 const [errors,setErrors]=useState<Record<string,string>>({}),[progress,setProgress]=useState({done:0,total:0});
 const name=useRef<HTMLInputElement>(null),root=useRef<HTMLDivElement>(null),active=useRef(false),focus=useRef(false);
 useEffect(()=>{setRecord(readMemorial()??newMemorial());if(takeEditFocus())name.current?.focus();},[]);
 useEffect(()=>{if(preview){track('task_complete');const out=root.current?.querySelector<HTMLElement>('[data-tool-output]');out?.focus({preventScroll:true});out?.scrollIntoView({block:'nearest'});}else if(focus.current){name.current?.focus();focus.current=false;}},[preview]);
 function revise(fn:(prev:Memorial)=>Memorial){setRecord(prev=>{if(!prev)return prev;const next=fn(prev);setMemorial(next);return next;});}
 function update(patch:Partial<Memorial>){revise(prev=>({...prev,...patch}));}
 async function files(input:File[],replace?:string){
 if(!record||active.current||!input.length)return;
 active.current=true;setBusy(true);setProgress({done:0,total:input.length});
 if(replace)setErrors(prev=>({...prev,[replace]:''}));else setErrors(prev=>Object.fromEntries(Object.entries(prev).filter(([k])=>!k.startsWith('pick:'))));
 let done=0;
 try{for(const file of input){try{const photo=await encodePhoto(file);revise(prev=>({...prev,photos:replace?prev.photos.map(p=>p.id===replace?{...photo,id:replace}:p):[...prev.photos,photo]}));}catch{track('task_error',{reason:'processing_error'});setErrors(prev=>({...prev,[replace??`pick:${done}`]:`${file.name}：${t.invalid}`}));}setProgress({done:++done,total:input.length});}}finally{active.current=false;setBusy(false);}
 }
 const ready=Boolean(record&&(record.name.trim()||record.photos.length));
 return <div ref={root} id="memorial-tool" className="mem-tool" data-tool-id="memorial-page" data-capability="memorial-page" data-operation="preview">
 {preview&&record?<Result record={record} t={t} edit={()=>{focus.current=true;setPreview(false);}}/>:
 <form onSubmit={e=>{e.preventDefault();if(busy)return;if(!ready){track('task_error',{reason:'invalid_input'});name.current?.focus();return;}track('task_start');if(record)setMemorial(record);setPreview(true);}}>
 <div className="mem-fields"><label>{t.name}<input ref={name} id="pet-name" name="pet-name" data-tool-input="pet-name" value={record?.name??''} onChange={e=>update({name:e.target.value})}/></label>
 <label>{t.species}<select id="species" name="species" data-tool-input="species" value={record?.species??'cat'} onChange={e=>update({species:e.target.value as Memorial['species']})}><option value="cat">{t.cat}</option><option value="dog">{t.dog}</option><option value="other">{t.other}</option></select></label></div>
 <div className={`mem-upload${drag?' is-drag':''}`} onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);void files(Array.from(e.dataTransfer.files));}}>
 <label htmlFor="photos">{t.choose}</label><input type="file" multiple id="photos" name="photos" data-tool-input="photos" accept="image/*" disabled={busy} onChange={e=>{void files(Array.from(e.target.files??[]));e.target.value='';}}/><small>{t.fileHint}</small></div>
 {busy&&<div role="status">{t.processing} <progress value={progress.done} max={progress.total} aria-label={t.processing}/></div>}
 {Object.entries(errors).filter(([k,v])=>k.startsWith('pick:')&&v).map(([k,v])=><p key={k} role="alert">{v}</p>)}
 {!!record?.photos.length&&<ul className="mem-photos">{record.photos.map(photo=><li key={photo.id}><img src={photo.src} alt=""/><div><p>{photo.name}</p><label>{t.replace}<input type="file" accept="image/*" disabled={busy} onChange={e=>{void files(Array.from(e.target.files??[]),photo.id);e.target.value='';}}/></label> <button type="button" disabled={busy} onClick={()=>revise(prev=>({...prev,photos:prev.photos.filter(p=>p.id!==photo.id)}))}>{t.remove}</button>{errors[photo.id]&&<p role="alert">{errors[photo.id]}</p>}</div></li>)}</ul>}
 <details className="mem-details"><summary>{t.more}</summary><div className="mem-fields">
 {(['birth','passing'] as const).map(id=><label key={id}>{t[id]}{t.optional}<input id={id} name={id} data-tool-input={id} type="date" value={record?.[id]??''} onChange={e=>update({[id]:e.target.value})}/></label>)}
 {(['story','dedication'] as const).map(id=><label key={id}>{t[id]}<textarea id={id} name={id} data-tool-input={id} value={record?.[id]??''} onChange={e=>update({[id]:e.target.value})}/></label>)}
 </div></details>
 <button type="submit" data-tool-primary className="mem-primary" aria-busy={busy} aria-disabled={!ready||busy}>{busy?t.processing:ready?t.preview:t.missing}</button><p className="mem-hint">{t.local}</p>
 </form>}</div>;
}
export function MemorialReader({t}:{t:Words}) {
 const router=useRouter();const [record,setRecord]=useState<Memorial|null>(null);
 useEffect(()=>setRecord(readMemorial()),[]);
 return <section id="memorial-tool" className="mem-reader" data-tool-id="memorial-page">{record&&(record.name.trim()||record.photos.length)?<Result record={record} t={t} edit={()=>{requestEditFocus();router.push('/');}}/>:<div><p>{t.noPreview}</p><a href="/" className="mem-primary" data-tool-primary>{t.create}</a></div>}</section>;
}
export function MemorialDrafts({t}:{t:Words}) {
 const router=useRouter();const [rows,setRows]=useState<Draft[]|null>(null),[pending,setPending]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[record,setRecord]=useState<Draft|null>(null);
 useEffect(()=>{let live=true;listDrafts().then(r=>{if(live)setRows(r);},()=>{if(live)setStatus(t.loadError);});return()=>{live=false;};},[t.loadError]);
 return <section id="memorial-tool" className="mem-drafts" data-tool-id="memorial-page">
 {!rows&&!status&&<p role="status">{t.loading}</p>}
 {rows?.length===0&&<div><p>{t.empty}</p><a className="mem-primary" data-tool-primary href="/">{t.create}</a></div>}
 {!!rows?.length&&<ul>{rows.map(row=><li key={row.id} data-draft-row><div className="mem-draft-entry">{row.photos[0]&&<img src={row.photos[0].src} alt=""/>}<h2>{row.name||t.unnamed}</h2></div><div className="mem-actions"><button type="button" className="mem-primary" data-tool-primary onClick={()=>{setMemorial(row);setRecord(row);}}>{t.open}</button><button type="button" disabled={busy} onClick={()=>{setPending(row.id);setStatus('');}}>{t.delete}</button></div>
 {pending===row.id&&<div><p>{t.warning}</p><div className="mem-actions"><button type="button" disabled={busy} onClick={async()=>{setBusy(true);try{await removeDraft(row.id);setRows(old=>old?.filter(r=>r.id!==row.id)??null);if(record?.id===row.id){setRecord(null);setMemorial(newMemorial());}setPending('');setStatus(t.deleted);}catch{setStatus(t.deleteError);}finally{setBusy(false);}}}>{t.confirm}</button><button type="button" disabled={busy} onClick={()=>setPending('')}>{t.cancel}</button></div></div>}
 </li>)}</ul>}
 <p role="status">{status}</p>{record&&<Result key={record.id} record={record} t={t} edit={()=>{requestEditFocus();router.push('/');}}/>}</section>;
}
