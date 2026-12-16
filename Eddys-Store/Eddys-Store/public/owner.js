'use strict';
const $=id=>document.getElementById(id);
let items=[],days=[],editing;
function signed(ok){$('board').hidden=$('out').hidden=!ok;$('login').hidden=ok}
async function api(action,data={}){
 const r=await fetch('/api/store',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data})});
 if(r.status===401){signed(false);$('modal').close();throw Error(action==='login'?'Check your password.':'Please sign in.')}
 if(!r.ok){const fault=await r.json().catch(()=>({}));if(fault.error)throw Error(fault.error);throw Error(r.status===429?'Try again in five minutes.':r.status===400?'Check the fields and photo size.':'Could not connect to the store. Please retry.');}
 return r.json();
}
function element(parent,tag,text,cls){
 const node=document.createElement(tag);if(cls)node.className=cls;node.textContent=text;parent.append(node);return node;
}
function draw(){
 const range=days.slice(-Number($('period').value));
 $('metrics').replaceChildren();
 for(const [key,label] of Object.entries({visit:'Visits',view:'Product views',bag:'Adds to bag',orders:'Orders · all time'})){
  const box=element($('metrics'),'div',label,'metric');
  element(box,'b',key==='orders'?orderCount:range.reduce((n,d)=>n+d[key],0));
 }
 $('bars').replaceChildren();$('axis').replaceChildren();
 const max=Math.max(1,...range.map(d=>d.visit));
 for(const day of range){
  const bar=element($('bars'),'div','','bar');bar.style.height=day.visit/max*80+'%';bar.title=day.date+' · '+day.visit;
  if(range.length===7||day.visit)element(bar,'span',day.visit);
 }
 for(const day of [range[0],range.at(-1)])element($('axis'),'small',day.date);
 $('rows').replaceChildren();
 const count=(id,key)=>range.reduce((n,d)=>n+(d.products[id]?.[key]||0),0);
 for(const item of [...items].sort((a,b)=>count(b.id,'view')-count(a.id,'view'))){
  const row=element($('rows'),'article','');element(row,'img','').src=item.image;
  const info=element(row,'div',item.name+' · '+item.color);
  element(info,'div','TSh '+item.price.toLocaleString('en-US')+' / '+item.unit+' · '+item.category);
  element(info,'small',count(item.id,'view')+' views · '+count(item.id,'bag')+' adds to bag');
  element(row,'button','Edit').onclick=()=>edit(item);
 }
}
let orders=[],orderCount=0,offset=0;
async function loadOrders(start=offset){
 $('feedback').textContent='Loading orders…';
 try{
  const data=await api('orders',{offset:start});
  orders=data.orders;orderCount=data.count;offset=data.offset;
  $('feedback').textContent='';renderOrders();draw();
 }catch(e){$('feedback').textContent=e.message}
}
function renderOrders(){
 const state=$('state').value,query=$('query').value.trim().toLowerCase();
 const shown=orders.filter(o=>(state==='All orders'||[o.status,o.payment].includes(state)||state==='Active'&&!['Completed','Cancelled'].includes(o.status))&&[o.ref,o.name,o.phone].join(' ').toLowerCase().includes(query));
 const root=$('orders');root.replaceChildren();
 $('prev').disabled=!offset;$('next').disabled=offset+orders.length>=orderCount;
 $('page').textContent=orderCount?(offset+1)+'–'+(offset+orders.length)+' of '+orderCount:'';
 if(!shown.length)element(root,'p',orderCount?'No matching orders on this page.':'New orders will appear here.');
 for(const o of shown){
  const box=element(root,'details',''),head=element(box,'summary','');
  element(head,'b',o.ref+' · '+o.status);
  element(head,'div',o.name+' · '+KF.cash(o.total)+' · '+o.payment);
  element(head,'small',KF.date(o.createdAt)+' · '+o.fulfilment+' · '+(o.channel==='whatsapp'?'WhatsApp requested':'Website'));
  const contact=element(box,'div','','row');
  element(contact,'a',o.phone).href='tel:'+o.phone;
  const phone=o.phone.replace(/^0/,'255').replace(/^\+/,'');
  const wa=element(contact,'a','WhatsApp customer');wa.href='https://wa.me/'+phone+'?text='+encodeURIComponent('Hello '+o.name+', this is Kalikali Fits about order '+o.ref+'.');wa.target='_blank';wa.rel='noreferrer';
  const receipt=element(contact,'a','Open receipt');receipt.href=KF.link(o);receipt.target='_blank';receipt.rel='noreferrer';
  element(box,'p',o.address?'Deliver to '+o.address:'Kariakoo pickup');
  for(const i of o.items)element(box,'div',i.qty+' × '+i.name+' · '+i.color+' · '+i.size+' · '+KF.cash(i.qty*i.price),'line');
  element(box,'p','Items '+KF.cash(o.subtotal)+' + delivery '+KF.cash(o.fee)+' = '+KF.cash(o.total));
  const controls=element(box,'div','','row');
  function select(label,options,current){
   const field=element(element(controls,'label',label),'select','');
   for(const option of options)element(field,'option',option);
   field.value=current;return field;
  }
  const status=select('Fulfilment',['New','Confirmed','Preparing',o.address?'Out for delivery':'Ready for pickup','Completed','Cancelled'],o.status);
  const payment=select('Payment',['Unpaid','Paid','Refunded'],o.payment);
  const save=element(controls,'button','Save changes','primary');
  const msg=element(box,'p','');msg.role='status';
  save.onclick=async()=>{
   if(o.payment!==payment.value&&!confirm('Record '+payment.value+' for '+o.ref+'? This updates the receipt.'))return;
   save.disabled=true;msg.textContent='Saving…';
   try{
    const r=await api('updateOrder',{token:o.token,status:status.value,payment:payment.value,version:o.version});
    Object.assign(o,r.order);
    renderOrders();$('feedback').textContent=o.ref+' updated · '+o.status+' · '+o.payment;
   }catch(e){msg.textContent=e.message}finally{save.disabled=false}
  };
 }
}
$('query').oninput=renderOrders;$('state').onchange=renderOrders;
$('reload-orders').onclick=()=>loadOrders(0);$('next').onclick=()=>loadOrders(offset+30);$('prev').onclick=()=>loadOrders(Math.max(0,offset-30));

async function refresh(){
 try{const r=await api('stats');items=r.items||window.KALIKALI_PRODUCTS;days=r.days;draw();signed(true);await loadOrders(0);$('notice').textContent=''}
 catch(e){$('notice').textContent=e.message}
}
$('login').onsubmit=async e=>{e.preventDefault();try{await api('login',{password:$('pw').value});$('pw').value='';await refresh()}catch(e){$('notice').textContent=e.message}};
$('out').onclick=async()=>{await api('logout');location.reload()};
$('period').onchange=draw;$('refresh').onclick=refresh;$('add').onclick=()=>edit(null);
function edit(item){
 editing=item;const base=item||{name:'',price:'',colors:['#222222'],sizes:['One size'],category:'T-shirts',unit:'item',description:''};
 $('editor').querySelector('h2').textContent=item?'Edit product':'Add product';
 $('link').value='';$('category').value=base.category;$('unit').value=base.unit;$('desc').value=base.description;
 $('title').value=base.name;$('colour').value=item?.color||'';$('price').value=base.price;
 $('sizes').value=base.sizes.join(', ');$('hex').value=base.colors[0];$('photo').value='';
 $('error').textContent='';$('remove').hidden=!item||items.length===1;
 $('modal').showModal();
}
$('cancel').onclick=()=>$('modal').close();
async function save(next){
 const data=await api('save',{items:next});items=data.items;draw();$('modal').close();$('notice').textContent='Catalogue updated.';
}
$('remove').onclick=()=>{if(confirm('Remove '+editing.color+' from the storefront?'))save(items.filter(p=>p!==editing)).catch(e=>$('error').textContent=e.message)};
$('editor').onsubmit=async e=>{
 e.preventDefault();const btn=e.submitter;btn.disabled=true;
 try{
  let image=editing?.image;
  if($('photo').files.length){
   const source=await createImageBitmap($('photo').files[0]);
   const c=document.createElement('canvas'),ratio=Math.min(1,900/Math.max(source.width,source.height));
   c.width=source.width*ratio;c.height=source.height*ratio;c.getContext('2d').drawImage(source,0,0,c.width,c.height);image=c.toDataURL('image/jpeg',.82);
  }
  if($('photo').files.length)image=(await api('upload',{photo:image})).image;
  else if($('link').value){
   image=$('link').value.trim();
   if(!image.startsWith('https://'))throw Error('Use an HTTPS link.');
   const test=new Image();test.src=image;await test.decode().catch(()=>{throw Error('Photo could not load. Try a direct link or upload.')});
  }
  if(!image)throw Error('Choose a product photo.');
  const item={...editing,category:$('category').value,unit:$('unit').value,description:$('desc').value.trim(),id:editing?.id||crypto.randomUUID(),name:$('title').value.trim(),price:Number($('price').value),sizes:$('sizes').value.split(',').map(s=>s.trim()),color:$('colour').value.trim(),colors:[$('hex').value],image};
  if(item.image!==editing?.image){delete item.source;delete item.fallbackImage;delete item.provider}
  if(editing&&editing.colors[0]===item.colors[0])item.colors=editing.colors;
  await save(editing?items.map(p=>p===editing?item:p):[...items,item]);
 }catch(err){$('error').textContent=err.message}finally{btn.disabled=false}
};
refresh();
