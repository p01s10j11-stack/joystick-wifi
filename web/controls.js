// Controles: menu radial, botão de gestos, direcional único, ícones e organização
const ICON={jump:'M12 19V5M6 11l6-6 6 6',down:'M12 5v14M6 13l6 6 6-6',aim:'M12 2v5M12 17v5M2 12h5M17 12h5M12 12h.1M19 12a7 7 0 11-14 0 7 7 0 0114 0',
 fire:'M12 3c1 5 6 6 6 11a6 6 0 01-12 0c0-3 2-4 3-6 0 2 1 3 2 3 1-2 0-5 1-8z',reload:'M20 11a8 8 0 10-2 7M20 4v7h-7',hand:'M8 12V6a1.5 1.5 0 013 0v5V4.500a1.5 1.5 0 013 0V11V6a1.5 1.5 0 013 0v9a6 6 0 01-11 3l-3-5c1-2 3-1 5 1',
 car:'M4 16V11l2-5h12l2 5v5zM6 16v3M18 16v3M4 11h16',map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',more:'M5 5h4v4H5zM15 5h4v4h-4zM5 15h4v4H5zM15 15h4v4h-4z'};
const NAMED=[[/pul|^mão|freio de/i,'jump'],[/agach|deitar/i,'down'],[/mirar/i,'aim'],[/atirar|atacar|quebrar/i,'fire'],[/recarga/i,'reload'],[/usar|ação|agir/i,'hand'],[/veículo/i,'car'],[/mapa/i,'map']];
const svg=n=>`<svg viewBox="0 0 24 24"><path d="${ICON[n]}"/></svg>`;
function slim(list){
 const arrows=['up','down','left','right'],dp=list.filter(c=>c.type=='btn'&&arrows.includes(c.k));
 if(dp.length==4){const x=dp.reduce((a,c)=>a+c.x,0)/4,y=dp.reduce((a,c)=>a+c.y,0)/4;list=[...list.filter(c=>!dp.includes(c)),{type:'stick',m:'arrows',dpad:1,x,y,s:170}]}
 const small=list.filter(c=>c.type=='btn'&&c.s<60&&!c.mode&&!arrows.includes(c.k)),digits=small.filter(c=>/^\d$/.test(c.l)),rest=small.filter(c=>!digits.includes(c));
 const menus=[],make=(items,l,x,y)=>{if(items.length<3)return;menus.push({type:'radial',l,x,y,s:72,items:items.map(c=>({l:c.l,k:c.k}))});list=list.filter(c=>!items.includes(c))};
 make(digits,'Itens',50,86);for(let i=0;i<rest.length;i+=8)make(rest.slice(i,i+8),i?'Extras':'Mais',50+i/8*14,17);
 if(dp.length==4||menus.length)list.forEach(c=>{delete c.px;delete c.py});
 return [...list,...menus];
}
const bind0=bind;
bind=(e,c)=>{
 if(c.type!='radial'&&c.type!='flick')return bind0(e,c);
 let id=null,start,pick,ring,held;
 const end=()=>{ring?.remove();ring=null;if(held)key(held,false);held=pick=null;id=null;e.classList.remove('on')};
 e.release=end;
 e.onpointerdown=ev=>{ev.stopPropagation();e.setPointerCapture(ev.pointerId);if(editing)return editDown(ev,c,e);
  id=ev.pointerId;start=[ev.clientX,ev.clientY];e.classList.add('on');navigator.vibrate?.(8);
  if(c.type=='radial'){ring=makeDiv('ring');const R=105,m=R+40,cx=clamp(ev.clientX,m,innerWidth-m),cy=clamp(ev.clientY,m,innerHeight-m);
   c.items.forEach((it,i)=>{const a=i/c.items.length*2*Math.PI-Math.PI/2,n=makeDiv('slot',it.l);n.style.left=cx+Math.cos(a)*R+'px';n.style.top=cy+Math.sin(a)*R+'px';ring.append(n)});document.body.append(ring)}};
 e.onpointermove=ev=>{if(ev.pointerId!=id)return;const x=ev.clientX-start[0],y=ev.clientY-start[1],far=Math.hypot(x,y)>32;
  if(ring){const n=c.items.length;pick=far?(Math.round((Math.atan2(y,x)+Math.PI/2)/(2*Math.PI)*n)+n)%n:null;[...ring.children].forEach((s,i)=>s.classList.toggle('on',i===pick))}
  else pick=far&&Math.abs(y)>Math.abs(x)?(y<0?c.up:c.dn):null};
 e.onpointerup=ev=>{if(ev.pointerId!=id)return;if(c.type=='radial'){if(pick!=null)tap(c.items[pick].k)}else tap(pick||c.k);end()};
 e.onpointercancel=end;
};
const render0=render;
render=()=>{render0();layout().forEach((c,i)=>{const e=$('#pad').children[i];if(c.dpad)e.classList.add('dpad');
 const n=c.type=='radial'?'more':c.type=='btn'&&NAMED.find(r=>r[0].test(c.l))?.[1];
 if(c.type=='flick')e.prepend(c.l+' ⇅');
 else if(n){const grip=e.querySelector('.grip');e.innerHTML=svg(n)+'<small></small>';e.lastChild.textContent=c.l;if(grip)e.append(grip)}})};
const inspector0=inspector;
inspector=()=>{inspector0();if(!editing)return;
 if(!sel){[['+ Menu radial',{type:'radial',l:'Mais',x:50,y:30,s:80,items:[{l:'Esc',k:'esc'},{l:'Mapa',k:'m'},{l:'Inv.',k:'e'}]}],['+ Gestos',{type:'flick',l:'Ação',k:'e',up:'space',dn:'ctrl',x:50,y:60,s:90}],['+ Cruz',{type:'stick',m:'arrows',dpad:1,x:20,y:60,s:170}]]
  .forEach(([t,c])=>panel.prepend(el('button',t,()=>add(JSON.parse(JSON.stringify(c))))))}
 else if(sel.type=='radial'){const c=sel;panel.prepend(pick({'':'Adicionar tecla…',...KEYS},'',k=>{if(k&&c.items.length<9)c.items.push({k,l:KEYS[k].replace('Tecla ','')})}),el('button','Tirar última',()=>{snap();if(c.items.length>1)c.items.pop();save();render()}))}
 else if(sel.type=='flick'){const c=sel;[['dn','Deslizar ↓'],['up','Deslizar ↑'],['k','Toque']].forEach(([p,t])=>{const s=pick(KEYS,c[p],v=>c[p]=v);s.ariaLabel=s.title=t;panel.prepend(t,s)})}
};
function makeDiv(cls,text=''){const n=document.createElement('div');n.className=cls;n.textContent=text;return n}
render();
