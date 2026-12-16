import {handleOrder} from '../worker/orders.mjs';
import {put,get,list} from '@vercel/blob';
import {createHmac, timingSafeEqual, randomUUID} from 'node:crypto';
const key=process.env.KALIKALI_OWNER;
const sign=s=>createHmac('sha256',key).update(s).digest('hex');
const day=t=>new Date(t+10800000).toISOString().slice(0,10);
const failed=new Map();
const file='catalog-v2.json';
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
 if(action==='place'||action==='receipt')return await handleOrder(req,send,catalog);
 if(action==='track'){
  if(!['visit','view','bag'].includes(event)||!validId(id)||id==='constructor')return send(400,{});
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
 if(action==='orders'||action==='updateOrder')return await handleOrder(req,send,catalog);
 if(action==='stats')return send(200,{days:await stats(),items:await catalog()});

 if(action==='upload'){
  const data=req.body.photo;
  if(typeof data!=='string'||!data.startsWith('data:image/jpeg;base64,/9j/')||data.length>2600000)return send(400,{});
  const path='uploads/'+randomUUID()+'.jpg';
  await put(path,Buffer.from(data.split(',')[1],'base64'),{access:'private',contentType:'image/jpeg'});
  return send(200,{image:'/api/photo?id='+path.slice(8,-4)});
 }
 if(action!=='save'||!Array.isArray(items)||!items.length||items.length>250)return send(400,{});
 const ids=new Set(),clean=[];
 function secureUrl(url){
  try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password&&url.length<2048&&!/["<>\s]/.test(url)}catch{return false}
 }
 for(const p of items){
  const {id,name,color,price,sizes,image,colors,category,unit,description}=p;
  if(!validId(id)||id==='constructor'||ids.has(id)||typeof name!=='string'||!name.trim()||name.length>75||
   typeof color!=='string'||!/^[a-zA-Z0-9 /&.-]{1,40}$/.test(color)||!Number.isSafeInteger(price)||price<1||price>1e9||
   !Array.isArray(sizes)||!sizes.length||sizes.length>30||sizes.some(s=>typeof s!=='string'||!/^[A-Za-z0-9 .-]{1,22}$/.test(s))||
   !Array.isArray(colors)||!colors.length||colors.some(c=>typeof c!=='string'||!/^#[0-9a-fA-F]{6}$/.test(c))||
   typeof image!=='string'||!(/^\/photos\/[a-z0-9-]+\.webp$/.test(image)||/^\/api\/photo\?id=[a-f0-9-]{36}$/.test(image)||secureUrl(image))||
   !['T-shirts','Shirts','Bottoms','Outerwear','Footwear','Accessories','Other'].includes(category)||
   !['bundle','pair','item'].includes(unit)||typeof description!=='string'||description.length>500)return send(400,{});
  ids.add(id);
  const row={id,name,color,price,sizes,image,category,unit,colors,description};
  if(Number.isSafeInteger(p.oldPrice)&&p.oldPrice>price)row.oldPrice=p.oldPrice;
  if(typeof p.tag==='string')row.tag=p.tag.slice(0,30);
  if(secureUrl(p.source)&&secureUrl(p.fallbackImage))Object.assign(row,{source:p.source,provider:String(p.provider).slice(0,60),fallbackImage:p.fallbackImage});
  clean.push(row);
 }
 await put(file,JSON.stringify(clean),{access:'private',allowOverwrite:true,contentType:'application/json'});
 return send(200,{items:clean});
 }catch(err){console.error('Store request failed',err.name);return send(503,{error:'Storage unavailable'})}
}
