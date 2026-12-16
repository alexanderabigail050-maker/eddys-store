import {get,put,list} from '@vercel/blob';
import {createHash} from 'node:crypto';
import '../public/catalog.js';

const hash=x=>createHash('sha256').update(x).digest('hex');
const valid=t=>typeof t==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(t);
const path=t=>'orders/'+hash(t)+'.json';
const json={access:'private',contentType:'application/json',addRandomSuffix:false};
const statuses=['New','Confirmed','Preparing','Ready for pickup','Out for delivery','Completed','Cancelled'];
const payments=['Unpaid','Paid','Refunded'];
const clean=(x,max)=>typeof x==='string'&&x.length<=max?x.replace(/[\u0000-\u001f\u007f]/g,' ').trim():'';
const limits=new Map();
function throttle(ip){
 const now=Date.now();
 if(limits.size>1000)for(const [k,v] of limits)if(v.end<now)limits.delete(k);
 let v=limits.get(ip);
 if(!v||now>v.end){v={end:now+60000,n:0};limits.set(ip,v)}
 return ++v.n>12;
}
async function read(file){
 const result=await get(file,{access:'private',useCache:false});
 if(!result)return null;
 return {order:await new Response(result.stream).json(),etag:result.blob.etag};
}
function customer(order){
 const {fingerprint,...view}=order;
 return view;
}
export async function handleOrder(req,send,catalog){
 const {action,token,lines,fulfilment,channel}=req.body;
 const bad=(error,status=400)=>send(status,{error});
 if(action==='orders'){
  const orders=[];
  let cursor;
  do{
   const page=await list({prefix:'orders/',cursor,limit:1000});
   orders.push(...page.blobs);
   cursor=page.cursor;
  }while(cursor);
  orders.sort((a,b)=>b.uploadedAt-a.uploadedAt);
  const offset=Math.max(0,Number.isSafeInteger(req.body.offset)?req.body.offset:0);
  const batch=orders.slice(offset,offset+30),rows=[];
  for(let i=0;i<batch.length;i+=8){
   const data=await Promise.all(batch.slice(i,i+8).map(b=>read(b.pathname)));
   for(const r of data)if(r)rows.push(customer(r.order));
  }
  return send(200,{orders:rows,count:orders.length,offset});
 }
 if(!valid(token))return bad('Invalid receipt link.');
 const file=path(token);
 if(action==='place'&&throttle(req.headers['x-real-ip']||req.headers['x-forwarded-for']||'unknown'))return bad('Please wait a minute before trying again.',429);
 const current=await read(file);
 if(action==='receipt'||action==='updateOrder'){
  if(!current)return bad('Order not found.',404);
  const o=current.order;
  if(action==='receipt')return send(200,{order:customer(o)});
  const {status,payment,version}=req.body;
  if(version!==o.version||!current.etag)return bad('Refresh to see the latest order.',409);
  if(!statuses.includes(status)||!payments.includes(payment))return bad('Invalid order status.');
  if((status==='Ready for pickup'&&o.fulfilment!=='pickup')||(status==='Out for delivery'&&o.fulfilment!=='delivery'))return bad('Check the delivery option.');
  if(status==='Completed'&&payment!=='Paid')return bad('Record payment before completing the order.');
  if(status==='Cancelled'&&payment==='Paid')return bad('Refund the payment before cancelling.');
  if(payment==='Refunded'&&!o.paidAt)return bad('No payment recorded.');
  const now=new Date().toISOString();
  if(payment!==o.payment&&payment==='Paid')o.paidAt=now;
  if(payment!==o.payment&&payment==='Refunded')o.refundedAt=now;
  Object.assign(o,{status,payment,updatedAt:now,version:o.version+1});
  try{await put(file,JSON.stringify(o),{...json,allowOverwrite:true,ifMatch:current.etag})}
  catch(e){if(e.name.includes('Precondition'))return bad('Refresh before saving again.',409);throw e}
  return send(200,{order:customer(o)});
 }
 const name=clean(req.body.name,90),phone=clean(req.body.phone,30).replace(/[ ()-]/g,''),address=fulfilment==='delivery'?clean(req.body.address,350):'';
 if(!name||!/^([+]?[1-9]\d{7,14}|0\d{9})$/.test(phone))return bad('Enter a name and valid phone number.');
 if(!['pickup','delivery'].includes(fulfilment)||!['website','whatsapp'].includes(channel)||fulfilment==='delivery'&&address.length<5)return bad('Check the delivery details.');
 if(!Array.isArray(lines)||!lines.length||lines.length>100)return bad('Check the items in your bag.');
 const fingerprint=hash(JSON.stringify([name,phone,address,fulfilment,channel,lines]));
 if(current)return current.order.fingerprint===fingerprint?send(200,{order:customer(current.order)}):bad('This order was already submitted. Check your receipt.',409);
 const products=(await catalog())??globalThis.KALIKALI_PRODUCTS;
 const items=[],seen=new Set();
 let subtotal=0;
 for(const line of lines){
  const p=products.find(x=>x.id===line?.id);
  if(!p||!p.sizes.includes(line.size)||p.price!==line.price||p.color!==line.color||p.name!==line.name||p.unit!==line.unit)return bad('The catalogue has changed. Refresh and review your bag.',409);
  const k=p.id+'|'+line.size;
  if(seen.has(k)||!Number.isInteger(line.qty)||line.qty<1||line.qty>99)return bad('Check item quantities.');
  seen.add(k);
  const {id,name,color,unit,price}=p;
  items.push({id,name,color,unit,price,size:line.size,qty:line.qty});
  subtotal+=price*line.qty;
 }
 const fee=fulfilment==='delivery'?5000:0;
 const order={token,ref:'KF-'+hash(token).slice(0,12).toUpperCase(),createdAt:new Date().toISOString(),name,phone,address,fulfilment,channel,items,subtotal,fee,total:subtotal+fee,status:'New',payment:'Unpaid',version:1,fingerprint};
 try{await put(file,JSON.stringify(order),{...json,allowOverwrite:false})}
 catch(e){
  const saved=await read(file);
  if(saved?.order.fingerprint===fingerprint)return send(200,{order:customer(saved.order)});
  throw e;
 }
 return send(201,{order:customer(order)});
}
