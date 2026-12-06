const reply = (status, body, headers={}) => Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
const error = (status, name, headers) => reply(status,{error:name},headers);
export async function contact(req, env) {
 const url=new URL(req.url);
 if(req.method!=='POST') return error(405,'method_not_allowed',{Allow:'POST'});
 if(req.headers.get('Origin')!==url.origin) return error(403,'origin_not_allowed');
 if(url.search) return error(400,'invalid_submission');
 if(req.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json') return error(415,'unsupported_media_type');
 let data;
 try {
  const reader=req.body.getReader(), decoder=new TextDecoder('utf-8',{fatal:true});
  let text='', bytes=0;
  for(;;){
   const {done,value}=await reader.read(); if(done)break;
   bytes+=value.byteLength;
   if(bytes>8192){await reader.cancel();return error(413,'body_too_large');}
   text+=decoder.decode(value,{stream:true});
  }
  data=JSON.parse(text+decoder.decode());
 } catch {return error(400,'invalid_submission');}
 if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).some(k=>!['message','email','consent'].includes(k))||data.consent!==true||typeof data.message!=='string'||('email' in data&&typeof data.email!=='string'))return error(400,'invalid_submission');
 const message=data.message.trim(), email=data.email?.trim()??null;
 if(!message||[...message].length>2000||(email!==null&&(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))))return error(400,'invalid_submission');
 const ip=req.headers.get('CF-Connecting-IP')?.trim().toLowerCase();
 if(!ip||!env.DB)return error(503,'contact_unavailable');
 try {
  const now=Math.floor(Date.now()/1000), window=Math.floor(now/900)*900, expiry=window+900;
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([env.SHIPSITE_ENVIRONMENT,window,ip])));
  const key=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
  await env.DB.prepare('DELETE FROM shipsite_contact_rate_limits WHERE bucket_key IN (SELECT bucket_key FROM shipsite_contact_rate_limits WHERE expires_at <= ? LIMIT 100)').bind(now).run();
  const slot=await env.DB.prepare('INSERT INTO shipsite_contact_rate_limits (bucket_key,count,expires_at) VALUES (?,1,?) ON CONFLICT(bucket_key) DO UPDATE SET count=count+1 WHERE count<5 RETURNING count').bind(key,expiry).first();
  if(!slot)return error(429,'rate_limited',{'Retry-After':String(expiry-now)});
  const id=crypto.randomUUID();
  const result=await env.DB.prepare('INSERT INTO shipsite_contact_messages (id,message,email,created_at) VALUES (?,?,?,?)').bind(id,message,email,now).run();
  if(!result.success||result.meta.changes!==1)return error(503,'contact_unavailable');
  return reply(201,{id});
 } catch {return error(503,'contact_unavailable');}
}
