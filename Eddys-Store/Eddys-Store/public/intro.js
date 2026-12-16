(()=>{
 let pending;
 function waitForShop(e){
  const control=e.target.closest('button:not(#intro),a[data-category]');
  if(!control)return;
  pending=control;control.setAttribute('aria-busy','true');e.preventDefault();e.stopImmediatePropagation();
 }
 document.addEventListener('click',waitForShop,true);
 document.addEventListener('shopready',()=>{
  document.removeEventListener('click',waitForShop,true);
  pending?.removeAttribute('aria-busy');pending?.click();
 },{once:true});
 const gate=document.querySelector('#intro'),canvas=gate.querySelector('canvas'),ctx=canvas.getContext('2d');
 let w,h,started=false,keyboard=false;
 const motion=matchMedia('(prefers-reduced-motion:reduce)');
 const silk=document.createElement('canvas'),g=silk.getContext('2d');
 const W=silk.width=1080,H=silk.height=870,frame=g.createImageData(W,H);
 // A static woven surface. Panning the light and material only needs compositing.
 for(let j=0;j<H;j++){
  const y=j/H-.5;
  for(let i=0;i<W;i++){
   const x=i/W-.5,k=(j*W+i)*4;
   const u=x+.58*y+.095*Math.sin(6*y+2*x)+.04*Math.cos(11*x-3*y);
   const v=u*19+1.7*Math.sin(u*9+1)+.5*Math.cos(y*6+x*4);
   const fold=(1+Math.sin(v))*.5;
   const sheen=Math.pow(fold,5)*.6+Math.pow(fold,28)*.42+.25*Math.pow(.5+.5*Math.cos(32*u+3*y),6);
   const edge=Math.min(1,6*x*x+5*y*y);
   const light=4+edge*(9+sheen*49)+Math.random()*3;
   const red=(18+sheen*49)*Math.exp(-16*((x+.36)**2+(y-.37)**2))+(10+sheen*30)*Math.exp(-20*((x-.44)**2+(y+.36)**2));
   frame.data[k]=light+red;frame.data[k+1]=light*.94;frame.data[k+2]=light*1.04+red*.14;frame.data[k+3]=255;
  }
 }
 g.putImageData(frame,0,0);
 function mount(){
  const hero=document.querySelector('.hero');if(!hero)return;
  silk.className='satin';silk.setAttribute('aria-hidden','true');hero.prepend(silk);
  hero.addEventListener('pointermove',e=>{
   if(motion.matches)return;
   const r=hero.getBoundingClientRect();
   hero.style.setProperty('--glow-x',e.clientX-r.left+'px');
   hero.style.setProperty('--glow-y',e.clientY-r.top+'px');
  },{passive:true});
 }
 document.addEventListener('DOMContentLoaded',mount,{once:true});
 let px=.5,py=.5,tx=.5,ty=.5,last=-100;
 gate.addEventListener('pointermove',e=>{tx=e.clientX/w;ty=e.clientY/h},{passive:true});
 function light(t){
  if(started||!gate.isConnected)return;
  if(t-last>40||motion.matches){
   last=t;px+=(tx-px)*.13;py+=(ty-py)*.13;
   const dx=motion.matches?0:Math.sin(t*.00038)*.054,dy=motion.matches?0:Math.cos(t*.00027)*.04;
   ctx.drawImage(silk,(-.1+dx)*w,(-.1+dy)*h,w*1.2,h*1.2);
   if(!motion.matches){
    const glow=ctx.createRadialGradient(w*px,h*py,0,w*px,h*py,Math.min(w*.58,h*.46));
    glow.addColorStop(0,'rgba(153,12,35,.145)');glow.addColorStop(1,'rgba(90,0,15,0)');
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
   }
   ctx.drawImage(mark,0,0,w,h);
  }
  if(!motion.matches)requestAnimationFrame(light);
 }
 const mark=document.createElement('canvas');
 function paint(){
  w=innerWidth;h=innerHeight;
  const scale=Math.min(2,devicePixelRatio||1);
  canvas.width=w*scale;canvas.height=h*scale;
  ctx.setTransform(scale,0,0,scale,0,0);
  mark.width=canvas.width;mark.height=canvas.height;
  const ink=mark.getContext('2d');ink.setTransform(scale,0,0,scale,0,0);
  ink.save();ink.translate(w/2,h*.45);
  const width=Math.min(w*.82,h*1.02,760);
  ink.scale(width/760,width/760);ink.textAlign='center';ink.fillStyle='white';
  ink.font='144px "Times New Roman",serif';
  ink.save();ink.scale(756/ink.measureText('KALIKALI').width,1);
  ink.fillText('KALIKALI',-1,-24);ink.restore();
  ink.font='bold 25px monospace';ink.fillStyle='#ed3145';
  const line='WHERE STYLE MEETS COMFORT';
  [...line].forEach((c,i)=>ink.fillText(c,(i-12)*30,34));
  ink.translate(-65,72);ink.scale(1.3,1.3);ink.strokeStyle='#fffaf5';ink.lineWidth=3;ink.lineCap='round';ink.lineJoin='round';
  ink.stroke(new Path2D('M25 41C8 46 -4 37 7 25Q23 2 38 5Q50 3 63 6Q74 7 96 27Q91 40 77 42 M25 41Q8 21 5 32M26 23Q29 46 13 74Q49 56 70 53C84 51 91 64 82 72M74 23L75 41M39 5C40 21 59 23 63 6'));
  ink.restore();
 }
 const resize=()=>{if(!started){paint();if(motion.matches)light(0)}};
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
 paint();light(0);
})();
