window.KF={
 cash:n=>'TSh '+n.toLocaleString('en-US'),
 date:s=>new Date(s).toLocaleString('en-GB',{timeZone:'Africa/Dar_es_Salaam',dateStyle:'medium',timeStyle:'short'})+' EAT',
 link:o=>'/receipt.html#'+o.token,
 chat(o){
  const lines=o.items.map(i=>i.qty+' × '+i.name+' · '+i.color+' · '+i.size+' · '+KF.cash(i.qty*i.price));
  const text=['Hello Kalikali Fits, please confirm my order '+o.ref+'.',o.name+' · '+o.phone,...lines,o.address?'Dar delivery · '+o.address:'Kariakoo pickup','Total '+KF.cash(o.total)+' · '+o.payment].join('\n');
  return 'https://wa.me/255744141456?text='+encodeURIComponent(text.length>1500?'Please confirm my Kalikali Fits order '+o.ref+' for '+KF.cash(o.total)+'.':text);
 },
 async request(action,data){
  const r=await fetch('/api/store',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data}),signal:AbortSignal.timeout(30000)});
  const d=await r.json();
  if(!r.ok)throw Error(d.error||'Could not reach the store.');
  return d.order;
 }
};
