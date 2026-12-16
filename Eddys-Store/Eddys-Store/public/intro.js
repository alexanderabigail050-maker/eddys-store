(()=>{
 const gate=document.querySelector('#intro'),canvas=gate.querySelector('canvas'),ctx=canvas.getContext('2d');
 let w,h,started=false,keyboard=false;
 function paint(){
  w=innerWidth;h=innerHeight;
  const scale=Math.min(2,devicePixelRatio||1);
  canvas.width=w*scale;canvas.height=h*scale;
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.fillStyle='#030303';ctx.fillRect(0,0,w,h);
  ctx.save();ctx.translate(w/2,h*.45);
  const width=Math.min(w*.82,h*1.02,760);
  ctx.scale(width/760,width/760);ctx.textAlign='center';ctx.fillStyle='white';
  ctx.font='144px "Times New Roman",serif';
  ctx.save();ctx.scale(756/ctx.measureText('KALIKALI').width,1);
  ctx.fillText('KALIKALI',-1,-24);ctx.restore();
  ctx.font='bold 25px monospace';ctx.fillStyle='#ed3145';
  const line='WHERE STYLE MEETS COMFORT';
  [...line].forEach((c,i)=>ctx.fillText(c,(i-12)*30,34));
  ctx.translate(-65,72);ctx.scale(1.3,1.3);ctx.strokeStyle='#fffaf5';ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.stroke(new Path2D('M25 41C8 46 -4 37 7 25Q23 2 38 5Q50 3 63 6Q74 7 96 27Q91 40 77 42 M25 41Q8 21 5 32M26 23Q29 46 13 74Q49 56 70 53C84 51 91 64 82 72M74 23L75 41M39 5C40 21 59 23 63 6'));
  ctx.restore();
 }
 const resize=()=>{if(!started)paint()};
 function finish(){removeEventListener('resize',resize);gate.remove();document.body.classList.remove('entering');if(keyboard)document.querySelector('.logo')?.focus({preventScroll:true})}
 if(location.hash){finish();return}
 document.body.classList.add('entering');gate.focus();addEventListener('resize',resize);
 gate.onclick=e=>{
  if(started)return;started=true;keyboard=!e.detail;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){finish();return}
  setTimeout(()=>{if(gate.isConnected)finish()},1450);
  const x=e.detail?e.clientX:w/2,y=e.detail?e.clientY:h*.45;
  const sites=Array.from({length:86},(_,i)=>i<30?[x+(Math.random()-.5)*w*.36,y+(Math.random()-.5)*h*.38]:[Math.random()*w,Math.random()*h]);
  const pieces=[];
  for(const [a,b] of sites){
   let poly=[[0,0],[w,0],[w,h],[0,h]];
   for(const [c,d] of sites){
    if(a===c&&b===d)continue;
    const side=([u,v])=>(u-(a+c)/2)*(c-a)+(v-(b+d)/2)*(d-b);
    const next=[];
    poly.forEach((p,i)=>{
     const q=poly[(i+1)%poly.length],m=side(p),n=side(q);
     if(m<=0)next.push(p);
     if((m<=0)!==(n<=0))next.push([p[0]+(q[0]-p[0])*m/(m-n),p[1]+(q[1]-p[1])*m/(m-n)]);
    });poly=next;
   }
   if(poly.length<3)continue;
   const left=Math.floor(Math.min(...poly.map(p=>p[0]))),top=Math.floor(Math.min(...poly.map(p=>p[1])));
   const cw=Math.ceil(Math.max(...poly.map(p=>p[0]))-left),ch=Math.ceil(Math.max(...poly.map(p=>p[1]))-top);
   if(!cw||!ch)continue;
   const part=document.createElement('canvas'),g=part.getContext('2d');
   part.width=cw*2;part.height=ch*2;part.style.cssText='position:absolute;left:'+left+'px;top:'+top+'px;width:'+cw+'px;height:'+ch+'px';
   g.scale(2,2);g.beginPath();poly.forEach(([u,v])=>g.lineTo(u-left,v-top));g.closePath();g.clip();g.drawImage(canvas,-left,-top,w,h);g.strokeStyle='#aaa';g.stroke();
   const dx=(a-x)*1.7,dy=(b-y)*.85,spin=Math.random()*180-90;
   gate.append(part);
   const frame=t=>({transform:'translate3d('+dx*t+'px,'+((dy-h*.34)*t+h*1.9*t*t)+'px,0) rotate('+spin*t+'deg) rotateY('+spin*2*t+'deg)',opacity:Math.min(1,(1-t)*3),offset:t});
   pieces.push(part.animate(Array.from({length:13},(_,i)=>frame(i/12)),{duration:770+Math.random()*280,delay:Math.hypot(a-x,b-y)*.11,fill:'both'}).finished);
  }
  canvas.remove();gate.querySelector('span').remove();gate.style.background='transparent';
  Promise.all(pieces).then(finish);
 };
 paint();
})();
