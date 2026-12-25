// Toque e arraste nos botões inteligentes, passar o dedo entre botões e alinhamento
(()=>{
const prev=bind;
const plain=c=>c?.type=='btn'&&!c.mode&&!c.look;
bind=(e,c)=>{
 if(c.type=='swipe'){let id=null,i=0,x,used;
  const go_=d=>{const n=c.keys.length;i=(i+d+n)%n;face(c,e,i);tap(c.keys[i]);navigator.vibrate?.(10)};
  const end=()=>{id=null;e.classList.remove('on')};e.release=end;
  e.onpointerdown=ev=>{ev.stopPropagation();e.setPointerCapture(ev.pointerId);if(editing)return editDown(ev,c,e);if(id!==null)return;id=ev.pointerId;x=ev.clientX;used=false;e.classList.add('on')};
  e.onpointermove=ev=>{if(ev.pointerId!=id||editing)return;const d=ev.clientX-x;if(Math.abs(d)>26){go_(Math.sign(d));x=ev.clientX;used=true}};
  // toque: esquerda volta, direita avança, meio usa o atual
  e.onpointerup=ev=>{if(ev.pointerId!=id)return;if(!used){const r=e.getBoundingClientRect(),p=(ev.clientX-r.x)/r.width;go_(p<.33?-1:p>.67?1:0)}end()};
  e.onpointercancel=e.onlostpointercapture=ev=>{if(ev.pointerId==id)end()};return}
 if(c.type=='hold'||c.type=='radial'){let id=null,x,y,ring,pickd;
  const list=()=>c.items||c.keys.map((k,n)=>({k,l:c.names?.[n]||short(k)}));
  const shut=()=>{ring?.remove();ring=null;id=null;e.classList.remove('on')};e.release=shut;
  e.onpointerdown=ev=>{ev.stopPropagation();e.setPointerCapture(ev.pointerId);if(editing)return editDown(ev,c,e);if(id!==null)return;shut();
   id=ev.pointerId;x=ev.clientX;y=ev.clientY;pickd=null;e.classList.add('on');navigator.vibrate?.(10);
   const items=list(),m=145,cx=clamp(x,m,innerWidth-m),cy=clamp(y,m,innerHeight-m);ring=makeDiv('ring touch');
   items.forEach((it,n)=>{const a=n/items.length*2*Math.PI-Math.PI/2,s=makeDiv('slot',it.l);s.style.left=cx+Math.cos(a)*105+'px';s.style.top=cy+Math.sin(a)*105+'px';
    s.onpointerdown=q=>{q.stopPropagation();tap(it.k);navigator.vibrate?.(15);shut()};ring.append(s)});
   ring.onpointerdown=q=>{q.stopPropagation();shut()};document.body.append(ring)};
  e.onpointermove=ev=>{if(ev.pointerId!=id||!ring)return;const dx=ev.clientX-x,dy=ev.clientY-y,n=ring.children.length;
   pickd=Math.hypot(dx,dy)>32?(Math.round((Math.atan2(dy,dx)+Math.PI/2)/(2*Math.PI)*n)+n)%n:null;[...ring.children].forEach((s,j)=>s.classList.toggle('on',j===pickd))};
  // soltou sem arrastar: o menu fica aberto para escolher com um toque
  e.onpointerup=ev=>{if(ev.pointerId!=id)return;id=null;if(pickd!=null){tap(list()[pickd].k);shut()}else e.classList.remove('on')};
  e.onpointercancel=shut;e.onlostpointercapture=null;return}
 prev(e,c);
 if(!plain(c))return;
 // passar o dedo de um botão para outro aperta o novo
 const down=e.onpointerdown,move=e.onpointermove,up=e.onpointerup,rel=e.release;let id=null,cur=null,left=false;
 const drop=()=>{if(cur){key(cur.c.k,false);cur.e.classList.remove('on');cur=null}};
 e.release=()=>{drop();id=null;left=false;rel?.()};
 e.onpointerdown=ev=>{if(id===null&&!editing){id=ev.pointerId;left=false}down(ev)};
 e.onpointermove=ev=>{move(ev);if(ev.pointerId!=id||editing||store.glide===false)return;
  const t=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('#pad .c');if(!t)return;
  const n=layout()[[...$('#pad').children].indexOf(t)];if(!plain(n)||t===(cur?.e||(left?null:e)))return;
  if(!left){rel?.();e.classList.remove('on');left=true}drop();cur={c:n,e:t};key(n.k,true);t.classList.add('on');navigator.vibrate?.(8)};
 e.onpointerup=e.onpointercancel=e.onlostpointercapture=ev=>{if(ev.pointerId==id){drop();id=null;left=false}up(ev)};
};
// ímã: ao arrastar na edição, encaixa na linha ou coluna dos outros
addEventListener('pointermove',ev=>{if(!drag||drag.grip||!fingers.has(ev.pointerId)||fingers.size>1)return;const{c,e}=drag;
 [[X(),'left'],[Y(),'top']].forEach(([a,css])=>{const o=layout().find(o=>o!=c&&!o.zone&&Math.abs(o[a]-c[a])<=3);if(o){c[a]=o[a];e.style[css]=o[a]+'%'}})});
const align=()=>{snap();[X(),Y()].forEach(a=>{let base=-99;[...layout()].sort((p,q)=>p[a]-q[a]).forEach(c=>{if(c[a]-base<=6)c[a]=base;else base=c[a]})});save();render()};
const insp=inspector;inspector=()=>{insp();if(editing&&!sel)$('.ebar')?.prepend(el('button','Alinhar',align))};
const sets=settings;settings=g=>{sets(g);const c=fxBox(g,'Toque');toggle(c,'Passar o dedo entre botões',store.glide!==false,()=>store.glide=store.glide===false)};
render();
})();
