// Área de toque (toque / segurar / arrastar) e galeria de controles
const bind2=bind;
bind=(e,c)=>{
 if(c.type!='track'||!c.tapk)return bind2(e,c);
 let id=null,p,start,t0,moved,wait,held;
 const down=k=>{if(k&&!held){held=k;key(k,true)}};
 const end=()=>{clearTimeout(wait);if(held)key(held,false);held=null;id=null;e.classList.remove('on','holding')};
 e.release=end;
 e.onpointerdown=ev=>{ev.stopPropagation();if(editing){e.setPointerCapture(ev.pointerId);return editDown(ev,c,e)}
  if(id!==null)return;e.setPointerCapture(ev.pointerId);id=ev.pointerId;p=start=[ev.clientX,ev.clientY];t0=ev.timeStamp;moved=false;e.classList.add('on');
  wait=setTimeout(()=>{if(!moved){down(c.holdk);e.classList.add('holding');navigator.vibrate?.([30,40,30])}},280)};
 e.onpointermove=ev=>{if(ev.pointerId!=id)return;if(!moved&&Math.hypot(ev.clientX-start[0],ev.clientY-start[1])>12){moved=true;if(!held){clearTimeout(wait);down(c.btn)}}
  if(moved||held)send({t:'m',x:Math.round((ev.clientX-p[0])*2),y:Math.round((ev.clientY-p[1])*2)});p=[ev.clientX,ev.clientY]};
 e.onpointerup=e.onpointercancel=e.onlostpointercapture=ev=>{if(ev.pointerId!=id)return;if(ev.type=='pointerup'&&!moved&&!held&&ev.timeStamp-t0<280){navigator.vibrate?.(15);tap(c.tapk)}end()};
};
const size3=sizeOf;sizeOf=(c,e)=>{if(!c.zone)return size3(c,e);e.style.width='56%';e.style.height='78%'};
const render3=render;render=()=>{render3();layout().forEach((c,i)=>{if(!c.zone)return;const e=$('#pad').children[i];e.classList.add('zone');e.textContent=c.hint})};
const inspector3=inspector;inspector=()=>{inspector3();if(editing&&sel?.type=='track'){const c=sel;panel.prepend('Toque',pick({'':'Nada',...KEYS},c.tapk||'',v=>c.tapk=v),'Segurar',pick({'':'Nada',...KEYS},c.holdk||'',v=>c.holdk=v))}};
// galeria: cada controle com uma miniatura do seu desenho
const gal=makeDiv('sheet');gal.id='gal';document.body.append(gal);
const thumb=l=>'<svg class="thumb" viewBox="0 0 100 52">'+l.map(c=>c.zone?'<rect x="46" y="6" width="52" height="42" rx="6" opacity=".35"/>':`<circle cx="${+c.x||0}" cy="${(+c.y||0)*.52}" r="${clamp((+c.s||60)/18,3,12)}"/>`).join('')+'</svg>';
function galCard(grid,name,info,list,make){const b=el('button','',()=>{$$('.c').forEach(e=>e.release?.());if(editing)$('#edit').click();store.p[name]=store.p[name]||make();store.cur=name;sel=null;save();close();go(0);render()});
 b.className='game';b.innerHTML=thumb(list);b.append(el('b',name),el('small',name==store.cur?'✓ Em uso':info));if(name==store.cur)b.setAttribute('aria-current','true');grid.append(b)}
function gallery(){
 close();gal.textContent='';const x=el('button','Fechar',close);x.className='x';gal.append(x,el('h2','Escolha o controle'));
 const mine=makeDiv('games');Object.entries(store.p).forEach(([n,l])=>galCard(mine,n,GAMES[n]?.[0]||'Feito por você',l));gal.append(mine);
 const rest=Object.entries(GAMES).filter(([n])=>!store.p[n]);if(rest.length){const g=makeDiv('games');rest.forEach(([n,[info,make]])=>galCard(g,n,info,make(),make));gal.append(el('h3','Mais jogos'),g)}
 gal.classList.add('open');
}
const open_=el('button','🎮 Trocar de controle',gallery);open_.className='bigbtn on';$('#menu nav').after(open_);
$('#profiles').hidden=true;shop.hidden=true;
$('#title').onclick=()=>{if(document.body.dataset.page=='0')gallery()};
render();
