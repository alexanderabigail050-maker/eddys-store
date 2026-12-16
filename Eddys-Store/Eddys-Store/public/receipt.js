const el=id=>document.getElementById(id);
const write=(id,value)=>el(id).textContent=value;
async function receipt(){
 try{
  const o=await KF.request('receipt',{token:location.hash.slice(1)});
  const paid=o.payment==='Paid',cancel=o.status==='Cancelled',due=!cancel&&o.payment==='Unpaid';
  document.title='Kalikali Fits '+o.ref;
  write('ref',o.ref);write('heading',paid?'Payment receipt':cancel?'Cancelled order':o.payment==='Refunded'?'Refund receipt':'Order confirmation');
  write('date',KF.date(o.createdAt));write('flags',o.status+' · '+o.payment);
  write('customer',o.name+' · '+o.phone);write('address',o.address?'Dar delivery · '+o.address:'Kariakoo pickup');
  el('lines').replaceChildren();
  for(const i of o.items){
   const row=document.createElement('div');row.className='item';
   row.innerHTML='<div class="line"><b></b><b></b></div><small></small>';
   row.querySelector('b').textContent=i.name;
   row.querySelector('b:last-child').textContent=KF.cash(i.qty*i.price);
   row.querySelector('small').textContent=i.color+' · '+i.size+' · '+i.qty+' × '+KF.cash(i.price)+' per '+i.unit;
   el('lines').append(row);
  }
  for(const [id,n] of Object.entries({subtotal:o.subtotal,fee:o.fee,amount:o.total,due:due?o.total:0}))write(id,KF.cash(n));
  write('note',due?'Payment is due on '+o.fulfilment+'. This confirms your order only.':paid?'Paid in full · '+KF.date(o.paidAt):o.payment==='Refunded'?'Refunded · '+KF.date(o.refundedAt):'No payment due.');
  el('wa').href=KF.chat(o);el('wa').hidden=cancel;
  el('print').hidden=el('paper').hidden=false;
  el('message').hidden=true;el('print').onclick=()=>window.print();
 }catch{write('message','This receipt could not be loaded. Check the private link or call +255 744 141 456.')}
}
receipt();
