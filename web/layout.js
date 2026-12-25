// Nada um em cima do outro: afasta pelos formatos reais, encolhe se faltar espaço e põe a mira na área livre
const GAP=6;
fit=save=>{
 const P=$('#pad'),W=P.clientWidth,H=P.clientHeight;if(!W||!H)return;
 const all=layout().map((c,i)=>({c,e:P.children[i]})),it=all.filter(o=>o.c.type!='track');
 const fixed=o=>o.c.type=='stick'||o.c.type=='axis'||(save&&o.c==sel);
 const hit=(a,b)=>{const dx=b.x-a.x||.5,dy=b.y-a.y||.5;
  if(a.round&&b.round){const d=Math.hypot(dx,dy),o=(a.w+b.w)/2+GAP-d;return o>.5&&[dx/d*o,dy/d*o]}
  const ox=(a.w+b.w)/2+GAP-Math.abs(dx),oy=(a.h+b.h)/2+GAP-Math.abs(dy);if(ox<=.5||oy<=.5)return false;return ox<oy?[Math.sign(dx)*ox,0]:[0,Math.sign(dy)*oy]};
 const inside=o=>{o.x=clamp(o.x,o.w/2,W-o.w/2);o.y=clamp(o.y,o.h/2,H-o.h/2)};
 for(let f=1;f>.5;f*=.92){
  it.forEach(o=>{sizeOf({...o.c,s:o.c.s*f},o.e);o.w=o.e.offsetWidth;o.h=o.e.offsetHeight;o.round=Math.abs(o.w-o.h)<2;o.x=o.c[X()]*W/100;o.y=o.c[Y()]*H/100;inside(o)});
  let bad=true;
  for(let n=0;n<60&&bad;n++){bad=false;it.forEach((a,i)=>it.slice(i+1).forEach(b=>{const v=hit(a,b);if(!v)return;bad=true;
   let wa=fixed(a)?0:fixed(b)?1:.5,wb=1-wa;a.x-=v[0]*wa;a.y-=v[1]*wa;b.x+=v[0]*wb;b.y+=v[1]*wb;inside(a);inside(b)}))}
  if(!bad)break;
 }
 it.forEach(o=>{o.e.style.left=o.x/W*100+'%';o.e.style.top=o.y/H*100+'%';if(save){o.c[X()]=Math.round(o.x/W*100);o.c[Y()]=Math.round(o.y/H*100)}});
 // mira: o maior retângulo livre do lado direito
 all.filter(o=>o.c.type=='track').forEach(t=>{
  const box=it.map(o=>[o.x-o.w/2-GAP,o.y-o.h/2-GAP,o.x+o.w/2+GAP,o.y+o.h/2+GAP]),min=W*.38;
  const xs=[...new Set([min,W-GAP,...box.flatMap(b=>[b[0],b[2]])].filter(v=>v>=min&&v<=W).map(Math.round))];
  let best,score=0;
  for(const l of xs)for(const r of xs){if(r-l<=90)continue;let u=GAP;
   const col=box.filter(b=>b[0]<r-1&&b[2]>l+1).sort((a,b)=>a[1]-b[1]);col.push([0,H-GAP,0,H]);
   for(const b of col){const d=Math.min(b[1],H-GAP),s=(r-l)*(d-u);if(d-u>90&&s>score){score=s;best=[l,u,r,d]}u=Math.max(u,b[3])}}
  if(!best)return;const[l,u,r,d]=best;Object.assign(t.e.style,{left:(l+r)/2/W*100+'%',top:(u+d)/2/H*100+'%',width:r-l+'px',height:d-u+'px'});
 });
};
render();
