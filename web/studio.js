// Estúdio: jogos, tipos de controle, temas e imersão, com busca e prévia
Object.assign(ICON,{brake:'M12 5a7 7 0 100 14 7 7 0 000-14zM12 9v4M12 16h.1M4 6a10 10 0 000 12M20 6a10 10 0 010 12',handbrake:'M5 19L17 7M15 5l4 4M4 20h10',gas:'M12 4l7 8h-4v8H9v-8H5z',horn:'M3 10v4h4l7 5V5L7 10zM18 9v6M21 7v10',nitro:'M13 2L4 14h7l-1 8 9-12h-7z',light:'M9 18h6M10 21h4M12 3a6 6 0 00-3 11v2h6v-2a6 6 0 00-3-11z',
 game:'M7 8h10a5 5 0 010 10l-3-3h-4l-3 3A5 5 0 017 8zM7 11v3M5.500 12.500h3',theme:'M12 3a9 9 0 100 18c2 0 1-3 3-3h3c2 0 3-2 3-4 0-6-4-11-9-11zM7 11h.1M10 7h.1M15 7h.1',shake:'M8 4h8v16H8zM3 8v8M21 8v8'});
NAMED.unshift([/freio de m|^mão/i,'handbrake'],[/freio/i,'brake'],[/aceler/i,'gas'],[/buzina/i,'horn'],[/nitro|correr/i,'nitro'],[/farol|faróis/i,'light']);
const short=k=>({space:'Espaço',mouse_left:'M1',mouse_right:'M2',escape:'Esc',esc:'Esc'})[k]||k.toUpperCase();
const ALT=(l,k,k2,x,y,s=80)=>({type:'alt',l,k,k2,x,y,s}),SWIPE=(l,keys,x,y,s=90)=>({type:'swipe',l,keys:keys.split(' '),x,y,s}),HOLD=(l,keys,x,y,s=80)=>({type:'hold',l,keys:keys.split(' '),x,y,s});
const face=(c,e,i=0)=>{const main=c.type=='alt'?short(i?c.k2:c.k):c.type=='swipe'?'‹ '+short(c.keys[i])+' ›':short(c.keys[0])+' ⋯';
 e.textContent='';e.append(el('b',main),el('small',c.type=='alt'?c.l+' ⇄ '+short(i?c.k:c.k2):c.l))};

const bindS=bind;bind=(e,c)=>{
 if(!['alt','swipe','hold'].includes(c.type))return bindS(e,c);
 let id=null,i=0,x,y,used,wait,ring,pickd,held;
 const end=()=>{clearTimeout(wait);ring?.remove();ring=null;if(held)key(held,false);held=null;id=null;e.classList.remove('on')};e.release=end;
 e.onpointerdown=ev=>{ev.stopPropagation();e.setPointerCapture(ev.pointerId);if(editing)return editDown(ev,c,e);if(id!==null)return;
  id=ev.pointerId;x=ev.clientX;y=ev.clientY;used=false;pickd=null;e.classList.add('on');navigator.vibrate?.(8);
  if(c.type=='alt')key(held=i?c.k2:c.k,true);
  if(c.type=='hold')wait=setTimeout(()=>{ring=makeDiv('ring');const m=130,cx=clamp(x,m,innerWidth-m),cy=clamp(y,m,innerHeight-m);
   c.keys.forEach((k,n)=>{const a=n/c.keys.length*2*Math.PI-Math.PI/2,s=makeDiv('slot',short(k));s.style.left=cx+Math.cos(a)*90+'px';s.style.top=cy+Math.sin(a)*90+'px';ring.append(s)});document.body.append(ring);navigator.vibrate?.(25)},250)};
 e.onpointermove=ev=>{if(ev.pointerId!=id)return;const dx=ev.clientX-x,dy=ev.clientY-y;
  if(c.type=='swipe'&&Math.abs(dx)>34){const n=c.keys.length;i=(i+Math.sign(dx)+n)%n;x=ev.clientX;used=true;face(c,e,i);tap(c.keys[i]);navigator.vibrate?.(10)}
  if(ring){const n=c.keys.length;pickd=Math.hypot(dx,dy)>30?(Math.round((Math.atan2(dy,dx)+Math.PI/2)/(2*Math.PI)*n)+n)%n:null;[...ring.children].forEach((s,j)=>s.classList.toggle('on',j===pickd))}};
 e.onpointerup=ev=>{if(ev.pointerId!=id)return;
  if(c.type=='swipe'&&!used)tap(c.keys[i]);
  if(c.type=='hold'){if(!ring)tap(c.keys[0]);else if(pickd!=null)tap(c.keys[pickd])}
  const flip=c.type=='alt';end();if(flip){i^=1;face(c,e,i)}};
 e.onpointercancel=e.onlostpointercapture=ev=>{if(ev.pointerId==id)end()};
};
const renderS=render;render=()=>{renderS();layout().forEach((c,n)=>{const e=$('#pad').children[n];
 if(['alt','swipe','hold'].includes(c.type)){const g=e.querySelector('.grip');face(c,e);if(g)e.append(g)}
 else if(c.ic&&c.type=='btn'){const g=e.querySelector('.grip');e.innerHTML=svg(c.ic)+'<small></small>';e.lastChild.textContent=c.l;if(g)e.append(g)}})};
const inspS=inspector;inspector=()=>{inspS();if(!editing||!sel)return;const c=sel,names={'':'Ícone automático'};Object.keys(ICON).forEach(n=>names[n]=n);
 if(c.type=='btn')panel.prepend(pick(names,c.ic||'',v=>c.ic=v));
 if(c.type=='alt')panel.prepend(pick(KEYS,c.k,v=>c.k=v),pick(KEYS,c.k2,v=>c.k2=v));
 if(c.keys){const t=document.createElement('input');t.value=c.keys.join(' ');t.ariaLabel='Teclas separadas por espaço';t.onchange=()=>{const k=t.value.toLowerCase().split(/\s+/).filter(Boolean).slice(0,9);if(k.length){snap();c.keys=k;save();render()}};panel.prepend(t)}
 panel.prepend(el('button','Trazer p/ frente',()=>{snap();const l=layout();l.push(...l.splice(l.indexOf(c),1));save();render()}))};
const fitS=fit;fit=s=>{if(!store.overlap)fitS(s)};

GAMES['Completo']=['Tudo à mão: tiro, itens, menus',()=>[{type:'stick',m:'wasd',x:14,y:68,s:200,sprint:'shift'},ZONE('mouse_left','mouse_left','Toque ou segure'),P('Atirar','mouse_left',91,55,100),P('Mirar','mouse_right',92,28,74,'lock'),P('Pular','space',91,82,90),P('Agachar','c',79,86,66),P('Recarga','r',78,66,62),P('Usar','e',31,40,62),P('Correr','shift',7,35,60,'lock'),SWIPE('Itens','1 2 3 4 5 6 7 8 9',52,87,100),ALT('Arma','q','f',34,86),HOLD('Menu','esc tab m t',50,12)]];
GAMES['Corrida completa']=['Freio, marcha, nitro e buzina',()=>[AXIS('Volante','h','a','d',19,68,270),P('Acelerar','w',90,68,130),P('Freio','s',74,80,100),P('Freio de mão','space',75,45,76),P('Nitro','shift',92,32,76),P('Buzina','h',33,35,64),ALT('Marcha','e','q',59,80),HOLD('Visão','c v m r',44,14),P('Esc','esc',58,14,56)]];

// prévia desenhada a partir do próprio layout
function preview(list,skin){const d=makeDiv('pv');d.dataset.skin=skin;
 d.innerHTML='<svg viewBox="0 0 200 100">'+list.map(c=>{const x=(+c.x||50)*2,y=+c.y||50,r=clamp((c.s||70)/11,5,22);
  if(c.zone||c.type=='track')return `<rect class="z" x="${x-40}" y="${y-30}" width="80" height="60" rx="8"/>`;
  const n=c.ic||(c.type=='btn'&&NAMED.find(a=>a[0].test(c.l))?.[1]);
  const inside=c.type=='stick'?`<circle class="h" cx="${x}" cy="${y}" r="${r*.45}"/>`:n?`<path transform="translate(${x-r*.6} ${y-r*.6}) scale(${r*.05})" d="${ICON[n]}"/>`:`<text x="${x}" y="${y+2.500}">${String(c.l||'').replace(/[<&]/g,'').slice(0,5)}</text>`;
  return `<circle class="b" cx="${x}" cy="${y}" r="${r}"/>`+inside}).join('')+'</svg>';return d}

const studio=makeDiv('sheet');studio.id='studio';document.body.append(studio);
let sect='jogos',query='';
const TYPES=[['Botão','Aperta enquanto segura.',B('A','space',50,50,150)],['Turbo','Repete sozinho enquanto segura.',{...B('Turbo','mouse_left',50,50,150),mode:'turbo'}],['Trava','Um toque prende, outro solta.',{...B('Agachar','shift',50,50,150),mode:'lock'}],['Alternar','Cada toque troca entre duas teclas, como X e B.',ALT('Trocar','x','b',50,50,150)],['Deslizar','Arraste o dedo para passar entre números ou teclas.',SWIPE('Itens','1 2 3 4 5',50,50,150)],['Segurar e escolher','Toque usa a primeira; segurando, abre as opções.',HOLD('Mais','e q f r',50,50,150)],['Toque / segurar','Uma tecla no toque, outra ao segurar.',{type:'dual',l:'Ação',k:'e',k2:'f',x:50,y:50,s:150}],['Analógico','Movimento WASD.',S('wasd',50,50,190)],['Freio','Pedal de freio dedicado.',B('Freio','s',50,50,150)],['Freio de mão','Para derrapar.',B('Freio de mão','space',50,50,150)],['Pedal','Deslize: acelera ou freia.',AXIS('Pedal','v','s','w',50,50,190)]];
const tile=(name,info,pv,fn)=>{const b=el('button','',fn);b.className='tile';b.append(pv,el('b',name),el('small',info));return b};
const done=()=>{sel=null;save();studio.classList.remove('open');go(0);render()};
function list_(){const g=studio.querySelector('.res');g.textContent='';const hit=(...t)=>t.join(' ').toLowerCase().includes(query);
 if(sect=='jogos'){const all={...GAMES};Object.keys(store.p).forEach(n=>all[n]??=['Feito por você']);
  Object.entries(all).forEach(([n,[info,make]])=>{if(!hit(n,info))return;const t=tile(n,n==store.cur?'Em uso':info,preview(store.p[n]||make(),skinOf(n)),()=>{releaseAll();store.p[n]??=make();store.cur=n;done()});if(n==store.cur)t.classList.add('cur_');g.append(t)})}
 if(sect=='tipos')TYPES.forEach(([n,info,c])=>{if(hit(n,info))g.append(tile(n,info,preview([c],skinOf(store.cur)),()=>{snap();layout().push({...JSON.parse(JSON.stringify(c)),s:c.type=='stick'||c.type=='axis'?190:80});save();done();if(!editing)$('#edit').click()}))});
 if(sect=='temas')Object.entries(SKINS).forEach(([id,n])=>{if(hit(n))g.append(tile(n,skinOf(store.cur)==id?'Em uso':'Só muda as cores',preview(layout(),id),()=>{store.skin[store.cur]=id;save();dress();list_()}))});
 if(sect=='imersao'){const row=(t,f)=>{const b=el('button',t,f);b.className='bigbtn';g.append(b);return b};
  row('Vibrar com o som do PC: '+(store.rum?'ligado':'desligado'),()=>{store.rum=!store.rum;save();arm();list_()});
  [['rsens','Sensibilidade ao som',1,10,5],['rpow','Força da vibração',1,10,6]].forEach(([k,t,a,b,def])=>{const r=document.createElement('input');r.type='range';r.min=a;r.max=b;r.value=store[k]||def;r.onchange=()=>{store[k]=+r.value;save();arm()};g.append(el('small',t),r)});
  row('Testar grave',()=>feel('grave',1));row('Testar som alto',()=>feel('alto',1));
  if(!navigator.vibrate)g.append(el('p','Este navegador não vibra (comum no iPhone). O brilho na borda continua funcionando.'));
  row('Controles um sobre o outro: '+(store.overlap?'permitido':'não'),()=>{store.overlap=!store.overlap;save();render();list_()});
  const BG={'':'desligado',mira:'mira (lado direito)',tela:'toque direto na tela do PC'};
  row('Fundo como touch: '+BG[store.bg||''],()=>{store.bg={'':'mira',mira:'tela',tela:''}[store.bg||''];save();list_()})}
 if(!g.children.length)g.append(el('p','Nada encontrado. Tente outro nome.'))}
function openStudio(){close();studio.textContent='';const head=makeDiv('head'),q=document.createElement('input'),tabs_=makeDiv('tabs'),x=el('button','✕',close);
 q.type='search';q.placeholder='Buscar jogo, controle ou tema';q.value=query='';q.oninput=()=>{query=q.value.toLowerCase();if(sect=='imersao'){sect='jogos';mark()}list_()};
 const mark=()=>[...tabs_.children].forEach(b=>b.setAttribute('aria-selected',b.dataset.s==sect));
 [['jogos','game','Jogos'],['tipos','more','Controles'],['temas','theme','Temas'],['imersao','shake','Imersão']].forEach(([s,i,t])=>{const b=el('button','',()=>{sect=s;mark();list_()});b.innerHTML=svg(i)+t;b.dataset.s=s;tabs_.append(b)});
 const top=makeDiv('row');top.append(q,x);head.append(top,tabs_);studio.append(head,makeDiv('res'));mark();list_();studio.classList.add('open')}
open_.textContent='Jogos, controles e temas';open_.onclick=openStudio;$('#title').onclick=()=>{if(document.body.dataset.page=='0')openStudio()};chips.hidden=false;

// imersão
let lastBuzz=0;
function feel(kind,p){const f=(store.rpow||6)/6,now=Date.now();if(now-lastBuzz<90)return;lastBuzz=now;
 navigator.vibrate?.(kind=='grave'?Math.round((40+80*p)*f):[Math.round(18*f),25,Math.round(18*f)]);
 $('#glow').animate([{opacity:Math.min(1,.3+p*f*.7)},{opacity:0}],kind=='grave'?260:140)}
const glow=makeDiv('');glow.id='glow';document.body.append(glow);
const arm=()=>send({t:'rumble',on:!!store.rum&&!document.hidden,s:store.rsens||5});
const msgS=window.onmsg;window.onmsg=d=>{if(d.t=='rumble'){if(d.error){const t=makeDiv('toast','Imersão indisponível: '+d.error);document.body.append(t);setTimeout(()=>t.remove(),5000)}else feel(d.kind,d.p);return}if(d.t=='auth'&&d.ok)arm();msgS?.(d)};
document.addEventListener('visibilitychange',arm);

// fundo como touch
(()=>{const P=$('#pad');let id=null,p,moved,t0,held=false;
 const abs=e=>send({t:'abs',x:e.clientX/innerWidth,y:e.clientY/innerHeight});
 P.addEventListener('pointerdown',e=>{if(!store.bg||editing||e.target!=P||id!==null||(store.bg=='mira'&&e.clientX<innerWidth/2))return;id=e.pointerId;P.setPointerCapture(id);p=[e.clientX,e.clientY];moved=0;t0=e.timeStamp;if(store.bg=='tela'){abs(e);held=true;key('mouse_left',true)}});
 P.addEventListener('pointermove',e=>{if(e.pointerId!=id)return;if(store.bg=='tela')return abs(e);const x=e.clientX-p[0],y=e.clientY-p[1];moved+=Math.abs(x)+Math.abs(y);p=[e.clientX,e.clientY];send({t:'m',x:x*2,y:y*2})});
 const up=e=>{if(e.pointerId!=id)return;id=null;if(held){held=false;key('mouse_left',false)}else if(e.type=='pointerup'&&moved<10&&e.timeStamp-t0<250)tap('mouse_left')};
 P.addEventListener('pointerup',up);P.addEventListener('pointercancel',up)})();
render();
