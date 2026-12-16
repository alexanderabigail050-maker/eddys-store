import {put,get,list} from '@vercel/blob';
import {createHmac, timingSafeEqual, randomUUID} from 'node:crypto';
const key=process.env.KALIKALI_OWNER;
const sign=s=>createHmac('sha256',key).update(s).digest('hex');
const day=t=>new Date(t+10800000).toISOString().slice(0,10);
const failed=new Map();
const file='catalog-v1.json';
const validId=id=>typeof id==='string'&&/^[a-z0-9-]{1,45}$/.test(id);
async function catalog(){
 const r=await get(file,{access:'private',useCache:false});
 return r?await new Response(r.stream).json():null;
}
async function stats(){
 const days=Array.from({length:30},(_,i)=>day(Date.now()-(29-i)*86400000));
 const result=days.map(date=>({date,visit:0,view:0,bag:0,checkout:0,products:{}}));
 let cursor;
 do{
  const page=await list({prefix:'activity/',cursor,limit:1000});
  for(const blob of page.blobs){
   const [,date,event,id]=blob.pathname.split('/');
   const row=result[days.indexOf(date)];
   if(!row)continue;
   row[event]++;
   if(event==='view'||event==='bag'){
    const p=row.products[id]??={view:0,bag:0};p[event]++;
   }
  }
  cursor=page.cursor;
 }while(cursor);
 return result;
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 const send=(status,data)=>res.status(status).json(data);
 try{
 if(req.method==='GET')return send(200,{items:await catalog()});
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')||(req.headers.origin&&req.headers.origin!=='https://'+req.headers.host))return send(403,{});
 const {action,password,event,id,items}=req.body||{};
 if(action==='track'){
  if(!['visit','view','bag','checkout'].includes(event)||!validId(id)||id==='constructor')return send(400,{});
  await put('activity/'+day(Date.now())+'/'+event+'/'+id+'/'+randomUUID()+'.txt','1',{access:'private',ttlDays:31});
  return send(200,{ok:true});
 }
 if(!key)return send(503,{});
 const cookie=token=>res.setHeader('Set-Cookie','__Host-kf='+token+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age='+(token?28800:0));
 if(action==='logout'){cookie('');return send(200,{ok:true})}
 if(action==='login'){
  const ip=req.headers['x-real-ip']||req.headers['x-forwarded-for']||'unknown';
  const f=failed.get(ip);
  if(f&&f.until>Date.now()&&f.count>=5)return send(429,{});
  if(typeof password!=='string'||!timingSafeEqual(Buffer.from(sign(password)),Buffer.from(sign(key)))){
   failed.set(ip,f&&f.until>Date.now()?{...f,count:f.count+1}:{count:1,until:Date.now()+300000});
   return send(401,{});
  }
  failed.delete(ip);
  const exp=String(Date.now()+28800000);
  cookie(exp+'.'+sign(exp));
  return send(200,{ok:true});
 }
 const [,exp,mac]=req.headers.cookie?.match(/(?:^|; )__Host-kf=(\d+)\.([a-f0-9]{64})/)||[];
 if(!(Number(exp)>Date.now())||!timingSafeEqual(Buffer.from(mac),Buffer.from(sign(exp))))return send(401,{});
 if(action==='stats')return send(200,{days:await stats(),items:await catalog()});
 if(action!=='save'||!Array.isArray(items)||!items.length||items.length>30||JSON.stringify(items).length>3000000)return send(400,{});
 const ids=new Set(),clean=[];
 for(const p of items){
  const {id,name,color,price,sizes,image,colors}=p;
  if(!validId(id)||id==='constructor'||ids.has(id)||typeof name!=='string'||!name.trim()||name.length>75||!/^[a-zA-Z -]{1,32}$/.test(color)||!Number.isSafeInteger(price)||price<1||price>1e9||!Array.isArray(sizes)||!sizes.length||sizes.length>12||sizes.some(s=>typeof s!=='string'||!/^[A-Za-z0-9-]{1,8}$/.test(s))||!Array.isArray(colors)||!/^#[0-9a-fA-F]{6}$/.test(colors[0])||typeof image!=='string'||!(/^(?:\/assets\/body-[a-z]+\.svg|data:image\/jpeg;base64,[a-zA-Z0-9+/=]+)$/.test(image)))return send(400,{});
  ids.add(id);
  clean.push({id,name,color,price,sizes,image,category:'T-shirts',colors:[colors[0]],description:color+' '+name+'. TSh '+price.toLocaleString('en-US')+' per bundle. Sizes '+sizes.join(', ')+'.'});
 }
 await put(file,JSON.stringify(clean),{access:'private',allowOverwrite:true,contentType:'application/json'});
 return send(200,{items:clean});
 }catch(err){console.error('Store request failed',err.name,err.message?.slice(0,120));return send(503,{error:'Storage unavailable'})}
}
