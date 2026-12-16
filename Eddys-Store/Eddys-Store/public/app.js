async function startShop(){
let loaded;
try {
 const response=await fetch('/api/store',{signal:AbortSignal.timeout(4500)});
 if(response.ok)loaded=(await response.json()).items;
} catch {}
function track(event,id='store'){
 fetch('/api/store',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'track',event,id}),keepalive:true}).catch(()=>{});
}
try{if(!sessionStorage.getItem('kf-visit')){track('visit');sessionStorage.setItem('kf-visit','1')}}catch{}
'use strict';
const products=(loaded||window.KALIKALI_PRODUCTS||[]).map(p=>({...p,image:p.source?.url||p.image}));
const photoAlt=p=>p.color+" "+p.name;
const photoCredit=p=>p.source?`<a class="image-credit" href="${escapeHTML(p.source)}" target="_blank" rel="noopener noreferrer">Style reference · ${escapeHTML(p.provider)}</a>`:'';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const money=n=>'TSh '+Number(n).toLocaleString('en-TZ');
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function readSaved(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
let bag=readSaved('kalikali-bag-v1',[]), saved=readSaved('kalikali-saved-v1',[]);
if(!Array.isArray(bag))bag=[];if(!Array.isArray(saved))saved=[];
bag=bag.filter(x=>x&&products.some(p=>p.id===x.id&&p.sizes.includes(x.size))&&Number.isInteger(x.qty)&&x.qty>0&&x.qty<=99);
saved=saved.filter(x=>products.some(p=>p.id===x));
let category='All',query='',onlySaved=false,activePanel=null,lastFocus=null,selectedProduct=null,selectedSize=null,selectedColor=null,toastTimer,chatBusy=false,history=[];
function persist(){try{localStorage.setItem('kalikali-bag-v1',JSON.stringify(bag));localStorage.setItem('kalikali-saved-v1',JSON.stringify(saved))}catch{}updateCount()}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3000)}
function imageFallback(img){const id=img.dataset.product;const p=products.find(p=>p.id===id);img.onerror=null;if(p?.fallbackImage)img.src=p.fallbackImage;else img.alt='Photo unavailable'}
function setImages(root=document){$$('img[data-product]',root).forEach(img=>{img.onerror=()=>imageFallback(img)})}
const hero=$('#hero-image');hero.src='/assets/eddy.jpeg';hero.style.objectPosition='center 47%';
const unit=p=>p.unit==='item'?'':' per '+p.unit;
$('#categories').innerHTML=['All',...new Set(products.map(p=>p.category))].map(c=>'<button class="tab" data-filter="'+c+'">'+c+' <span>'+products.filter(p=>c==='All'||p.category===c).length+'</span></button>').join('');
function card(p){return `<article class="product-card"><div class="product-photo" data-view="${p.id}" tabindex="0" role="button" aria-label="View ${escapeHTML(p.name)} in ${p.color}"><img src="${p.image}" alt="${escapeHTML(photoAlt(p))}" data-image-source="${escapeHTML(p.source?.sourceUrl||'')}" loading="lazy" data-product="${p.id}">${p.tag?`<span class="product-tag ${p.tag==='New'?'new':''}">${escapeHTML(p.tag)}</span>`:''}<button class="wish ${saved.includes(p.id)?'saved':''}" data-save="${p.id}" aria-label="${saved.includes(p.id)?'Unsave':'Save'} ${escapeHTML(p.name)} in ${p.color}" aria-pressed="${saved.includes(p.id)}"><svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg></button><button class="quick-add" data-view="${p.id}" aria-label="Choose size for ${escapeHTML(p.name)} in ${p.color}">+</button></div><p class="product-category">${p.category} · ${p.unit==="bundle"?"Bundle":"Unisex"}</p><button class="product-name" data-view="${p.id}">${escapeHTML(p.name)}</button><div class="product-color"><span>${escapeHTML(p.color)}</span><span class="swatches">${p.colors.map(c=>`<span class="swatch" style="background:${c}"></span>`).join('')}</span></div><div class="product-price">${money(p.price)}${unit(p)} ${p.oldPrice?`<del>${money(p.oldPrice)}</del>`:''}</div></article>`}
function renderProducts(){let found=products.filter(p=>(category==='All'||p.category===category)&&(!onlySaved||saved.includes(p.id))&&(!query||`${p.name} ${p.category} ${p.color} ${p.description}`.toLowerCase().includes(query.toLowerCase())));$('#products').innerHTML=found.map(card).join('');$('#no-results').hidden=found.length>0;$('#results-info').textContent=onlySaved?`Your saved finds · ${found.length} item${found.length===1?'':'s'}`:query?`${found.length} find${found.length===1?'':'s'} for “${query}”`:'';$$('[data-filter]').forEach(b=>{b.classList.toggle('active',b.dataset.filter===category);b.setAttribute('aria-pressed',String(b.dataset.filter===category))});$('#favorites-toggle').setAttribute('aria-pressed',String(onlySaved));setImages($('#products'))}
function filter(value){query="";$("#search").value="";category=value;onlySaved=false;renderProducts()}
function updateCount(){const n=bag.reduce((s,x)=>s+x.qty,0);$('#bag-count').textContent=n;if($('#drawer-count'))$('#drawer-count').textContent=n;$('#bag-toggle').setAttribute('aria-label',`Open bag with ${n} items`)}
function openPanel(id){if(submitting)return;if(activePanel)closePanel(false);lastFocus=document.activeElement;activePanel=$('#'+id);activePanel.hidden=false;$('#overlay').hidden=false;document.body.classList.add('locked');if(id==='cart')renderCart();setTimeout(()=>{const el=id==='chat'?$('#chat-input'):$('.icon-btn',activePanel);el?.focus()},80)}
function closePanel(restore=true){if(submitting)return;if(activePanel)activePanel.hidden=true;activePanel=null;$('#overlay').hidden=true;document.body.classList.remove('locked');if(restore)lastFocus?.focus()}
function openProduct(id){track("view",id);const p=products.find(p=>p.id===id);if(!p)return;selectedProduct=p;selectedSize=p.sizes.length===1?p.sizes[0]:null;selectedColor=p.colors[0];const d=$('#product-modal');d.innerHTML=`<button class="icon-btn modal-close" data-modal-close aria-label="Close product">×</button><div class="product-detail"><img class="detail-photo" src="${p.image}" alt="${escapeHTML(photoAlt(p))}" data-product="${p.id}"><div class="detail-content"><span class="eyebrow">${p.category} · FOR EVERY BODY</span><h2>${escapeHTML(p.name)}</h2><div class="product-price">${money(p.price)}${unit(p)}${p.oldPrice?`<del>${money(p.oldPrice)}</del>`:''}</div><p>${escapeHTML(p.description)}</p><div class="detail-label">Colour · ${p.color}</div><div>${products.filter(v=>v.name===p.name&&v.category===p.category).map(({id,colors:[c],color})=>`<button class="color-btn ${id===p.id?'selected':''}" style="background:${c}" data-color="${id}" aria-label="${color}" aria-pressed="${id===p.id}"></button>`).join('')}</div><div class="detail-label">${p.category==='Footwear'?'Size · EU':'Size'} <span id="size-prompt" style="font-weight:400">${selectedSize?'':'· choose your fit'}</span></div><div class="size-options">${p.sizes.map(s=>`<button class="size-btn ${s===selectedSize?'selected':''}" data-size="${escapeHTML(s)}" aria-pressed="${s===selectedSize}">${escapeHTML(s)}</button>`).join('')}</div><button class="btn btn-dark" id="add-to-bag">Add to bag · ${money(p.price)}</button><p class="detail-footnote">${p.source?"Online style reference.":""}<br>Dar delivery or Kariakoo pickup at checkout.</p>${photoCredit(p)}</div></div>`;setImages(d);if(!d.open)d.showModal()}
function addItem(){if(!selectedSize){$('#size-prompt').textContent='· select a size first';$('#size-prompt').style.color='#a24b22';$('.size-btn',$('#product-modal'))?.focus();return}const p=selectedProduct,key=[p.id,selectedSize,selectedColor].join('|');const item=bag.find(x=>x.key===key);if(item&&item.qty>=99){toast('Maximum quantity reached');return}if(item)item.qty++;else bag.push({id:p.id,key,size:selectedSize,color:selectedColor,qty:1});track("bag",p.id);persist();$('#product-modal').close();if(activePanel===$('#chat'))closePanel();toast(`${p.name} added to your bag`)}
function subtotal(){return bag.reduce((sum,x)=>sum+products.find(p=>p.id===x.id).price*x.qty,0)}
function renderCart(){if(!bag.length){$('#cart-content').innerHTML='<div class="cart-empty"><div class="empty-icon">✦</div><h3>Your next favourite awaits.</h3><p>Fresh finds look better in your bag.</p><button class="btn btn-dark" data-close>Explore the collection</button></div>';$('#cart-summary').innerHTML='';return}$('#cart-content').innerHTML=bag.map((x,i)=>{const p=products.find(p=>p.id===x.id);return `<div class="cart-line"><img src="${p.image}" alt="${escapeHTML(p.name)} in ${p.color}" data-product="${p.id}"><div><h3>${escapeHTML(p.name)}</h3><p>${p.color} · Size ${escapeHTML(x.size)} <span class="swatch" style="background:${p.colors[0]}"></span></p><strong>${money(p.price)}${unit(p)}</strong><div class="quantity"><button data-qty="${i}" data-change="-1" aria-label="Decrease quantity">−</button><span>${x.qty}</span><button data-qty="${i}" data-change="1" aria-label="Increase quantity">+</button></div></div><button class="remove-item" data-remove="${i}" aria-label="Remove ${escapeHTML(p.name)} in ${p.color}">×</button></div>`}).join('');$('#cart-summary').innerHTML=`<div class="cart-summary"><div class="total-row"><span>Subtotal</span><strong>${money(subtotal())}</strong></div><p>Delivery calculated at checkout.</p><button class="btn btn-dark" id="checkout-button">Continue to checkout</button><p>Pay on pickup or delivery · WhatsApp ordering available</p></div>`;setImages($('#cart-content'))}
let submitting=false;
function checkout(){
 if(!bag.length||submitting)return;
 const area=$('#cart-content');
 $('#cart-title').textContent='Checkout';
 $('#cart-summary').innerHTML='';
 area.innerHTML=`<form class="checkout-form" id="checkout-form">
 <button type="button" class="text-btn" id="back-to-bag">← Back to bag</button>
 <h3>Contact details</h3>
 <label>Full name<input name="name" autocomplete="name" required maxlength="90"></label>
 <label>Phone number<input name="phone" type="tel" autocomplete="tel" placeholder="07XX XXX XXX" required maxlength="30"></label>
 <h3>How would you like your order?</h3>
 <label class="delivery-choice"><input type="radio" name="fulfilment" value="pickup" checked> Kariakoo pickup · Free</label>
 <label class="delivery-choice"><input type="radio" name="fulfilment" value="delivery"> Dar es Salaam delivery · TSh 5,000</label>
 <label hidden id="address-row">Neighbourhood, street and landmark<input name="address" autocomplete="street-address" minlength="5" maxlength="350"></label>
 <h3>Order summary</h3>
 ${bag.map(x=>{const p=products.find(p=>p.id===x.id);return `<p class="bill-line">${x.qty} × ${escapeHTML(p.name)} · ${escapeHTML(p.color)} · ${escapeHTML(x.size)}<b>${money(p.price*x.qty)}</b></p>`}).join('')}
 <div class="total-row">Delivery <span id="fee">Free</span></div>
 <div class="total-row grand">Total <span id="checkout-total">${money(subtotal())}</span></div>
 <p id="pay-terms">Pay when you collect your order.</p>
 <small>Both options send your order and contact details to Kalikali Fits for fulfilment. For WhatsApp, tap Send in the chat after the order is saved.</small>
 <p id="order-error" role="alert"></p>
 <button class="btn btn-dark" type="submit" value="website">Place order</button>
 <button class="btn whatsapp" type="submit" value="whatsapp">Place order &amp; open WhatsApp</button>
 </form>`;
 $('#cart').scrollTop=0;
 const form=$('#checkout-form');
 form.onchange=()=>{
  const del=form.elements.fulfilment.value==='delivery';
  $('#address-row').hidden=!del;form.elements.address.required=del;
  $('#fee').textContent=del?money(5000):'Free';
  $('#checkout-total').textContent=money(subtotal()+(del?5000:0));
  $('#pay-terms').textContent=del?'Pay on delivery.':'Pay when you collect your order.';
 };
 form.onsubmit=async e=>{
  e.preventDefault();if(submitting)return;
  const channel=e.submitter?.value||'website';
  const lines=bag.map(x=>{const {id,price,color,name,unit}=products.find(p=>p.id===x.id);return {id,price,color,name,unit,size:x.size,qty:x.qty}});
  const data={...Object.fromEntries(new FormData(form)),lines,channel};
  if(!/^([+]?[1-9]\d{7,14}|0\d{9})$/.test(data.phone.replace(/[ ()-]/g,''))){
   $('#order-error').textContent='Enter a phone number such as 0712 345 678.';form.elements.phone.focus();return
  }
  submitting=true;
  const error=$('#order-error');error.textContent='Saving your order…';
  const controls=[...form.elements];controls.forEach(c=>c.disabled=true);
  const popup=channel==='whatsapp'?window.open('about:blank','_blank'):null;
  if(popup){popup.opener=null;popup.document.body.textContent='Saving your order before opening WhatsApp…'}
  try{
   const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data)));
   const fingerprint=Array.from(new Uint8Array(digest)).join('-');
   let token=crypto.randomUUID();
   try{
    const pending=JSON.parse(localStorage.getItem('kf-pending'));
    if(pending?.fingerprint===fingerprint)token=pending.token;
    localStorage.setItem('kf-pending',JSON.stringify({fingerprint,token}));
   }catch{}
   const o=await KF.request('place',{...data,token});
   try{
    const history=readSaved('kf-receipts',[]);
    localStorage.setItem('kf-receipts',JSON.stringify([{ref:o.ref,token},...history.filter(x=>x.token!==token)].slice(0,20)));
    localStorage.removeItem('kf-pending');
   }catch{}
   bag=[];persist();$('#cart-title').textContent='Order received';$('#cart-summary').innerHTML='';
   area.innerHTML=`<div class="receipt"><strong>KALIKALI FITS</strong><h2>${o.ref}</h2>
   <p>${KF.date(o.createdAt)} · Unpaid</p>
   ${o.items.map(i=>`<p class="bill-line">${i.qty} × ${escapeHTML(i.name)} · ${escapeHTML(i.color)} · ${escapeHTML(i.size)}<b>${money(i.qty*i.price)}</b></p>`).join('')}
   <div class="total-row">Delivery <span>${money(o.fee)}</span></div><div class="total-row grand">Pay on ${o.fulfilment} <b>${money(o.total)}</b></div>
   <p>We’ll contact you to arrange ${o.fulfilment}. Keep your receipt link to check the status.${channel==='whatsapp'?' Tap Send in WhatsApp to finish messaging us. Your order is already saved.':''}</p>
   <a class="btn btn-dark" href="${KF.link(o)}" target="_blank" rel="noopener">View &amp; print receipt</a>
   <a class="btn whatsapp" href="${escapeHTML(KF.chat(o))}" target="_blank" rel="noreferrer">Send order on WhatsApp</a></div>`;
   if(activePanel!==$('#cart')){if(activePanel)closePanel(false);activePanel=$('#cart');activePanel.hidden=false;$('#overlay').hidden=false;document.body.classList.add('locked')}
   $('#cart').scrollTop=0;
   if(popup&&!popup.closed)popup.location.replace(KF.chat(o));
  }catch(err){
   if(popup&&!popup.closed)popup.close();
   error.textContent=err.name==='TimeoutError'||err instanceof TypeError?'Connection interrupted. Retry with the same details and option to check this order.':err.message;
   controls.forEach(c=>c.disabled=false);
  }finally{submitting=false}
 };
}
function resetCartTitle(){$('#cart-title').innerHTML='Your bag <span id="drawer-count">'+bag.reduce((s,x)=>s+x.qty,0)+'</span>'}
function showInfo(type){
 const d=$('#info-modal');
 const receipts=readSaved('kf-receipts',[]).filter(x=>/^[a-f0-9-]{36}$/.test(x.token));
 const text=type==='setup'?'<h2>My receipts</h2><p>Private receipt links saved on this device.</p>'+(receipts.map(x=>'<p><a class="text-link" target="_blank" rel="noopener" href="'+KF.link(x)+'">'+escapeHTML(x.ref)+'</a></p>').join('')||'<p>No receipts yet.</p>'):'<h2>Delivery & returns</h2><p>Collect in Kariakoo for free or choose Dar es Salaam delivery for TSh 5,000. Pay on pickup or delivery. We’ll contact you to confirm availability and timing.</p><p>For returns, size changes or help, <a class="text-link" href="https://wa.me/255744141456">message us on WhatsApp</a> with your order number.</p>';
 d.innerHTML='<button class="icon-btn modal-close" data-modal-close aria-label="Close">×</button>'+text;
 d.showModal();
}
function bubble(content,role='assistant',ids=[]){const el=document.createElement('div');el.className='chat-bubble '+role;el.textContent=content;ids.forEach(id=>{const p=products.find(p=>p.id===id);if(!p)return;const b=document.createElement('button');b.className='chat-product-link';b.dataset.view=id;b.textContent='View '+p.name+' · '+p.color+' →';el.append(b)});$('#chat-messages').append(el);$('#chat-messages').scrollTop=ids.length?el.offsetTop-$('#chat-messages').offsetTop:$('#chat-messages').scrollHeight;return el}
function resetChat(){if(chatBusy)return;history=[];$('#chat-messages').innerHTML='';bubble('Hey, I’m Kali. Welcome to Kalikali Fits.\n\nTell me your budget or what you’re looking for. I can help with the collection in English or Kiswahili.');}
function localDemo(message){return {reply:/bei|habari|nguo|rangi|saizi/i.test(message)?'T-shirt za Loro Piana ni TSh 18,000 kwa bunda. Saizi L, XL, 2XL na 3XL. Rangi ni krimu, kahawia, nyeusi, kijani na nyeupe.':'Loro Piana Body T-shirts cost TSh 18,000 per bundle. Choose cream, coffee, black, green or white in L, XL, 2XL or 3XL.',productIds:[],mode:'demo'}}
async function sendMessage(message){if(chatBusy||!message.trim())return;chatBusy=true;$('#chat-input').value='';$('#chat-form button').disabled=true;bubble(message,'user');history.push({role:'user',content:message});const pending=bubble('Kali is thinking…');try{const response=await fetch('/api/eddy',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history.slice(-10),products:products.map(({id,name,category,price,unit,color,sizes})=>({id,name,category,price,description:color+' per '+unit+' sizes '+sizes.join(',')}))}),signal:AbortSignal.timeout(30000)});let data;if(response.ok)data=await response.json();else if(response.status===404)data=localDemo(message);else{const error=await response.json().catch(()=>({}));throw new Error(error.error||'Kali is temporarily unavailable. Please try again.')}pending.remove();bubble(data.reply,'assistant',data.productIds||[]);history.push({role:'assistant',content:data.reply});$('#chat-mode').textContent=data.mode==='live'?'Your style sidekick · OpenAI connected':'Your style sidekick · Style advice'}catch(e){pending.textContent=e.name==='TimeoutError'?'Kali took a little too long. Please try again.':e.message||'Could not connect. Please try again.';history.pop()}finally{chatBusy=false;$('#chat-form button').disabled=false;$('#chat-input').focus()}}
document.addEventListener('click',e=>{const t=e.target.closest('button,a,[data-view]');if(!t)return;if(t.hasAttribute('data-close')){closePanel();return}if(t.hasAttribute('data-modal-close')){t.closest('dialog').close();return}if(t.dataset.save){e.stopPropagation();const id=t.dataset.save;saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];persist();renderProducts();return}if(t.dataset.view){openProduct(t.dataset.view);return}if(t.dataset.category){filter(t.dataset.category);$('#mobile-nav').hidden=true;$('#menu-toggle').setAttribute('aria-expanded','false')}if(t.dataset.filter)filter(t.dataset.filter);if(t.hasAttribute('data-open-chat'))openPanel('chat');if(t.dataset.size){selectedSize=t.dataset.size;$$('.size-btn').forEach(b=>{b.classList.toggle('selected',b.dataset.size===selectedSize);b.setAttribute('aria-pressed',String(b.dataset.size===selectedSize))});$('#size-prompt').textContent='';}if(t.dataset.color){const size=selectedSize;openProduct(t.dataset.color);if(selectedProduct.sizes.includes(size))document.querySelector('[data-size="'+size+'"]').click();return}if(t.dataset.qty!==undefined){const i=Number(t.dataset.qty);bag[i].qty+=Number(t.dataset.change);if(bag[i].qty>99)bag[i].qty=99;if(bag[i].qty<1)bag.splice(i,1);persist();renderCart()}if(t.dataset.remove!==undefined){bag.splice(Number(t.dataset.remove),1);persist();renderCart()}if(t.dataset.prompt)sendMessage(t.dataset.prompt);if(t.id==='add-to-bag')addItem();if(t.id==='checkout-button')checkout();if(t.id==='back-to-bag'){resetCartTitle();renderCart()}});
$('#bag-toggle').addEventListener('click',()=>{resetCartTitle();openPanel('cart')});$('#overlay').addEventListener('click',()=>closePanel());$('#search').addEventListener('input',e=>{query=e.target.value;renderProducts()});$('#search-toggle').addEventListener('click',()=>{$('#search-row').hidden=false;document.getElementById('shop').scrollIntoView();$('#search').focus()});$('#clear-search').addEventListener('click',()=>{query='';$('#search').value='';renderProducts();$('#search').focus()});$('#favorites-toggle').addEventListener('click',()=>{onlySaved=!onlySaved;category='All';renderProducts();$('#shop').scrollIntoView()});$('#reset-filters').addEventListener('click',()=>{category='All';query='';onlySaved=false;$('#search').value='';renderProducts()});$('#menu-toggle').addEventListener('click',()=>{const n=$('#mobile-nav');n.hidden=!n.hidden;$('#menu-toggle').setAttribute('aria-expanded',String(!n.hidden))});$('#chat-form').addEventListener('submit',e=>{e.preventDefault();sendMessage($('#chat-input').value.trim())});$('#chat-reset').addEventListener('click',resetChat);$('#info-button').addEventListener('click',()=>showInfo('info'));$('#setup-button').addEventListener('click',()=>showInfo('setup'));$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&activePanel)closePanel();if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('product-photo')){e.preventDefault();openProduct(e.target.dataset.view)}if(e.key==='Tab'&&activePanel&&!$$('dialog').some(d=>d.open)){const focusable=$$('button:not(:disabled),a[href],input,select,textarea,[tabindex="0"]',activePanel).filter(el=>el.offsetParent!==null);if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
$('#year').textContent=new Date().getFullYear();renderProducts();updateCount();resetChat();fetch('/api/eddy').then(r=>r.ok?r.json():null).then(d=>{if(d?.configured)$('#chat-mode').textContent='Your style sidekick · OpenAI connected'}).catch(()=>{});

// Product metadata for image discovery; no live stock or retailer offers are claimed.
const catalogSchema=document.createElement('script');catalogSchema.type='application/ld+json';catalogSchema.textContent=JSON.stringify({'@context':'https://schema.org','@type':'ItemList',name:'Kalikali Fits unisex collection',itemListElement:products.map((p,i)=>({'@type':'ListItem',position:i+1,item:{'@type':'Product',name:p.name,sku:p.id,category:p.category,description:p.description,image:p.source?.url||p.image}}))});document.head.append(catalogSchema);

}
startShop().finally(()=>document.dispatchEvent(new Event('shopready')));
