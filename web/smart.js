// Ajuste inteligente: tamanho geral, sem sobreposição, analógico flutuante, mãos e canhoto
const size2=sizeOf;sizeOf=(c,e)=>size2({...c,s:c.s*(store.zoom||1)},e);
// afasta controles sobrepostos; save=true grava a nova posição (o item movido pelo dedo fica parado)
function fit(save){
 const P=$('#pad'),W=P.clientWidth,H=P.clientHeight;if(!W||!H)return;
 const list=layout(),it=list.map((c,i)=>({c,e:P.children[i],x:c[X()]*W/100,y:c[Y()]*H/100})).filter(o=>o.c.type!='track');
 it.forEach(o=>o.r=Math.max(o.e.offsetWidth,o.e.offsetHeight)/2);
 for(let n=0;n<12;n++)it.forEach((a,i)=>it.slice(i+1).forEach(b=>{
  if(a.c.dpad||b.c.dpad)return;
  const dx=b.x-a.x||1,dy=b.y-a.y,d=Math.hypot(dx,dy),over=a.r+b.r+4-d;if(over<=0)return;
  const wa=a.c==sel?0:b.c==sel?1:.5;a.x-=dx/d*over*wa;a.y-=dy/d*over*wa;b.x+=dx/d*over*(1-wa);b.y+=dy/d*over*(1-wa);
  [a,b].forEach(o=>{o.x=clamp(o.x,o.r,W-o.r);o.y=clamp(o.y,o.r,H-o.r)})}));
 it.forEach(o=>{const x=o.x/W*100,y=o.y/H*100;o.e.style.left=x+'%';o.e.style.top=y+'%';if(save){o.c[X()]=Math.round(x);o.c[Y()]=Math.round(y)}});
}
const render2=render;render=()=>{render2();if(!editing)fit()};
addEventListener('pointerup',()=>setTimeout(()=>{if(editing&&sel){fit(true);save()}}));
addEventListener('resize',()=>{if(!editing)render()});
new ResizeObserver(()=>{if(!editing&&$('#pad').clientWidth&&!$('#pad .on'))render()}).observe($('#pad'));
// o analógico vai até onde o polegar tocar, do lado dele
$('#pad').addEventListener('pointerdown',ev=>{
 if(editing||store.float===false||store.bg=='tela'||(store.bg&&ev.clientX>innerWidth/2)||ev.target!=$('#pad'))return;
 const r=$('#pad').getBoundingClientRect(),x=(ev.clientX-r.x)/r.width*100,i=layout().findIndex(c=>c.type=='stick'&&!c.dpad&&(c[X()]<50)==(x<50));
 if(i<0)return;const e=$('#pad').children[i],l=e.style.left,t=e.style.top;
 e.style.left=x+'%';e.style.top=(ev.clientY-r.y)/r.height*100+'%';const q=e.getBoundingClientRect();if([...$('#pad').children].some(o=>{if(o==e||o.matches('.track'))return false;const b=o.getBoundingClientRect();return q.left<b.right&&q.right>b.left&&q.top<b.bottom&&q.bottom>b.top})){e.style.left=l;e.style.top=t}
 e.onpointerdown(ev);
 e.addEventListener('lostpointercapture',()=>{e.style.left=l;e.style.top=t},{once:true});
});
// move cada lado para onde os polegares encostarem
function moveHands(points){
 const r=$('#pad').getBoundingClientRect(),[L,R]=points.sort((a,b)=>a[0]-b[0]).map(([x,y])=>[(x-r.x)/r.width*100,(y-r.y)/r.height*100]);
 snap();[[L,c=>c[X()]<50],[R,c=>c[X()]>=50]].forEach(([p,side])=>{
  const g=layout().filter(c=>side(c)&&c[Y()]>30),main=g.find(c=>c.type=='stick'||c.type=='axis')||g.filter(c=>c.type!='track').sort((a,b)=>b.s-a.s)[0];
  if(!main)return;const dx=p[0]-main[X()],dy=p[1]-main[Y()];
  g.forEach(c=>{c[X()]=Math.round(clamp(c[X()]+dx,6,94));c[Y()]=Math.round(clamp(c[Y()]+dy,10,90))})});
 save();render();
}
function hands(){
 close();go(0);const o=makeDiv('hands','Encoste os dois polegares onde for confortável'),pts=new Map();
 const cancel=el('button','Cancelar',()=>o.remove());o.append(cancel);document.body.append(o);
 o.onpointerdown=e=>{e.stopPropagation();if(e.target==cancel)return;pts.set(e.pointerId,[e.clientX,e.clientY]);o.append(Object.assign(makeDiv('dot'),{style:`left:${e.clientX}px;top:${e.clientY}px`}));
  if(pts.size==2){o.remove();moveHands([...pts.values()])}};
}
const smart=makeDiv('card'),opt=(t,f)=>{const b=el('button',t,f);b.className='bigbtn';smart.append(b);return b};
smart.append(el('h3','Ajuste inteligente'));opt('✋ Adaptar às minhas mãos',hands);
const fl=opt('',()=>{store.float=store.float===false;save();name()}),name=()=>fl.textContent='Analógico segue o dedo: '+(store.float===false?'não':'sim');name();
opt('⇄ Inverter lados (canhoto)',()=>{snap();layout().forEach(c=>{c.x=100-c.x;if(c.px!=null)c.px=100-c.px});save();render();close();go(0)});
opt('↶ Desfazer ajuste',()=>{const h=history_.pop();if(!h)return;store.cur=h[0];store.p[h[0]]=JSON.parse(h[1]);sel=null;save();render();close()});
const z=document.createElement('input');z.type='range';z.min=.7;z.max=1.4;z.step=.05;z.value=store.zoom||1;z.style.width='100%';z.oninput=()=>{store.zoom=+z.value;save();render()};
smart.append(el('small','Tamanho de todos os botões'),z);$('#profiles').before(smart);
render();
