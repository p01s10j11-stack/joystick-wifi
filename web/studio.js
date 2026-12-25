// Estúdio: jogos, tipos de controle, temas e imersão, com busca e prévia
Object.assign(ICON,{brake:'M12 5a7 7 0 100 14 7 7 0 000-14zM12 9v4M12 16h.1M4 6a10 10 0 000 12M20 6a10 10 0 010 12',handbrake:'M5 19L17 7M15 5l4 4M4 20h10',gas:'M12 4l7 8h-4v8H9v-8H5z',horn:'M3 10v4h4l7 5V5L7 10zM18 9v6M21 7v10',nitro:'M13 2L4 14h7l-1 8 9-12h-7z',light:'M9 18h6M10 21h4M12 3a6 6 0 00-3 11v2h6v-2a6 6 0 00-3-11z',
 game:'M7 8h10a5 5 0 010 10l-3-3h-4l-3 3A5 5 0 017 8zM7 11v3M5.500 12.500h3',theme:'M12 3a9 9 0 100 18c2 0 1-3 3-3h3c2 0 3-2 3-4 0-6-4-11-9-11zM7 11h.1M10 7h.1M15 7h.1',shake:'M8 4h8v16H8zM3 8v8M21 8v8'});
NAMED.unshift([/freio de m|^mão/i,'handbrake'],[/freio/i,'brake'],[/aceler/i,'gas'],[/buzina/i,'horn'],[/nitro|correr/i,'nitro'],[/farol|faróis/i,'light']);
const short=k=>({space:'Espaço',mouse_left:'M1',mouse_right:'M2',escape:'Esc',esc:'Esc'})[k]||k.toUpperCase();
const ALT=(l,k,k2,x,y,s=80)=>({type:'alt',l,k,k2,x,y,s}),SWIPE=(l,keys,x,y,s=90)=>({type:'swipe',l,keys:keys.split(' '),x,y,s}),HOLD=(l,keys,x,y,s=80)=>({type:'hold',l,keys:keys.split(' '),x,y,s});
const face=(c,e,i=0)=>{const main=c.type=='alt'?short(i?c.k2:c.k):c.type=='swipe'?'‹ '+short(c.keys[i])+' ›':(c.names?.[0]||short(c.keys[0]))+' ⋯';
 e.textContent='';e.append(el('b',main),el('small',c.type=='alt'?c.l+' ⇄ '+short(i?c.k:c.k2):c.l))};

const bindS=bind;bind=(e,c)=>{
 if(!['alt','swipe','hold'].includes(c.type))return bindS(e,c);
 let id=null,i=0,x,y,used,wait,ring,pickd,held;
 const end=()=>{clearTimeout(wait);ring?.remove();ring=null;if(held)key(held,false);held=null;id=null;e.classList.remove('on')};e.release=end;
 e.onpointerdown=ev=>{ev.stopPropagation();e.setPointerCapture(ev.pointerId);if(editing)return editDown(ev,c,e);if(id!==null)return;
  id=ev.pointerId;x=ev.clientX;y=ev.clientY;used=false;pickd=null;e.classList.add('on');navigator.vibrate?.(8);
  if(c.type=='alt')key(held=i?c.k2:c.k,true);
  if(c.type=='hold')wait=setTimeout(()=>{ring=makeDiv('ring');const m=130,cx=clamp(x,m,innerWidth-m),cy=clamp(y,m,innerHeight-m);
   c.keys.forEach((k,n)=>{const a=n/c.keys.length*2*Math.PI-Math.PI/2,s=makeDiv('slot',c.names?.[n]||short(k));s.style.left=cx+Math.cos(a)*90+'px';s.style.top=cy+Math.sin(a)*90+'px';ring.append(s)});document.body.append(ring);navigator.vibrate?.(25)},250)};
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
const inspS=inspector;inspector=()=>{inspS();if(!editing||!sel)return;const c=sel,names={'':'Ícone automático'};const PT={jump:'Pular',down:'Agachar',aim:'Mirar',fire:'Atirar',reload:'Recarga',hand:'Mão',car:'Veículo',map:'Mapa',more:'Mais',brake:'Freio',handbrake:'Freio de mão',gas:'Acelerar',horn:'Buzina',nitro:'Nitro',light:'Farol',game:'Jogo',theme:'Tema',shake:'Vibração',home:'Início',play:'Play',sync:'Atualizar'};Object.keys(ICON).forEach(n=>names[n]=PT[n]||n);
 if(c.type=='btn')panel.prepend(pick(names,c.ic||'',v=>c.ic=v));
 if(c.type=='alt')panel.prepend(pick(KEYS,c.k,v=>c.k=v),pick(KEYS,c.k2,v=>c.k2=v));
 if(c.keys){const t=document.createElement('input');t.value=c.keys.join(' ');t.ariaLabel='Teclas separadas por espaço';t.onchange=()=>{const k=t.value.toLowerCase().split(/\s+/).filter(Boolean).slice(0,9);if(k.length){snap();c.keys=k;delete c.names;save();render()}};panel.prepend(t)}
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
let game=null;
const Bt=(l,k,x,y,z=110,m)=>P(l,k,x,y,z,m),walk=()=>({type:'stick',m:'wasd',x:16,y:66,s:240}),cam=(a,b)=>ZONE(a,b,'Arraste para olhar');
const LV_EASY={'Minecraft':()=>[walk(),cam('mouse_right','mouse_left'),Bt('Pular','space',89,76,150),Bt('Quebrar','mouse_left',89,38,130)],
 'Roblox':()=>[walk(),cam('mouse_left','e'),Bt('Pular','space',89,70,170)],
 'Tiro (FPS)':()=>[walk(),cam('mouse_left','mouse_left'),Bt('Atirar','mouse_left',89,50,150),Bt('Pular','space',84,84,100)],
 'GTA V':()=>[walk(),cam('mouse_left','mouse_left'),Bt('Atirar','mouse_left',89,48,140),Bt('Veículo','f',85,82,110)],
 'GTA San Andreas':()=>[walk(),cam('mouse_left','mouse_left'),Bt('Atacar','mouse_left',89,48,140),Bt('Veículo','f',85,82,110)],
 'Corrida':()=>[AXIS('Volante','h','a','d',21,66,300),Bt('Acelerar','w',89,56,170),Bt('Freio','s',70,76,130)],
 'Caminhão':()=>[AXIS('Volante','h','a','d',21,66,300),Bt('Acelerar','w',89,56,170),Bt('Freio','s',70,76,130),Bt('Buzina','h',72,34,80)],
 'Retrô':()=>[{type:'stick',m:'arrows',dpad:1,x:20,y:60,s:260},Bt('A','z',88,56,150),Bt('B','x',72,78,130)]};
const LV_EXTRA={'Minecraft':'1:1 2:2 3:3 4:4 5:5 6:6 Inventário:e Soltar:q Chat:t',
 'Roblox':'1:1 2:2 3:3 4:4 Usar:e Recarga:r Correr:shift Chat:/',
 'GTA V':'Recarga:r Agir:e Armas:tab Furtivo:ctrl Celular:up Mapa:p Câmera:v',
 'GTA San Andreas':'Arma+:e Arma-:q Buzina:h Agachar:c Câmera:v Sim:y Não:n',
 'Caminhão':'Motor:e Faróis:l Alerta:f Limpador:p Cruzeiro:c Reboque:t Mapa:m',
 'Retrô':'X:a Y:s L:q R:w Select:backspace'};
let hard=n=>n=='Tiro (FPS)'?GAMES['Completo'][1]():n=='Corrida'?GAMES['Corrida completa'][1]():
 [...GAMES[n][1](),...LV_EXTRA[n].split(' ').map((t,i)=>{const[l,k]=t.split(':');return P(l,k,30+(i%5)*10,10+Math.floor(i/5)*17,56)})];
const variants=n=>[['Fácil','Poucos botões, bem grandes',n+' (Fácil)',LV_EASY[n]],['Normal','O essencial do jogo',n,GAMES[n][1]],['Difícil','Todos os comandos à mão',n+' (Difícil)',()=>hard(n)],
 ...(n=='Minecraft'?[['Bed Wars','Ataque, ponte e itens rápidos','Bed Wars',GAMES['Bed Wars'][1]]]:[])];
Object.keys(LV_EASY).forEach(n=>{AUTO[n+' (Fácil)']=AUTO[n+' (Difícil)']=AUTO[n]});
const HIDE=['Bed Wars','Completo','Corrida completa'];
const playLevel=(n,make)=>{releaseAll();store.p[n]??=make();store.cur=n;done()};
function games(g,hit){
 if(game){const back=el('button','‹ '+game+': escolha o nível',()=>{game=null;list_()});back.className='bigbtn full';g.append(back);
  variants(game).forEach(([v,info,n,make])=>{const l=store.p[n]||make();g.append(tile(v,info+'. '+l.length+' controles',preview(l,skinOf(n)),()=>playLevel(n,make)))});return}
 const mine=Object.keys(store.p).filter(n=>!GAMES[n]&&!/ \((Fácil|Difícil)\)$/.test(n));
 [...Object.keys(GAMES).filter(n=>!HIDE.includes(n)),...mine].forEach(n=>{const info=GAMES[n]?.[0]||'Feito por você';if(!hit(n,info))return;
  const on=store.cur==n||store.cur.startsWith(n+' (')||(n=='Minecraft'&&store.cur=='Bed Wars');
  const t=tile(n,LV_EASY[n]?'Toque para escolher o nível':info,preview(store.p[n]||GAMES[n][1](),skinOf(n)),()=>{if(LV_EASY[n]){game=n;list_();studio.scrollTop=0}else playLevel(n,GAMES[n]?.[1])});
  if(on)t.classList.add('cur_');g.append(t)})}
function fxBox(g,title){const c=makeDiv('card full');c.append(el('h3',title));g.append(c);return c}
const toggle=(c,t,on,fn)=>{const b=el('button','',()=>{fn();save();list_()});b.className='sw';b.setAttribute('aria-pressed',!!on);b.append(el('span',t),el('b',on?'Ligado':'Desligado'));c.append(b)};
function immersion(g){
 const a=fxBox(g,'Vibração pelo som do jogo');toggle(a,'Ouvir o PC',store.rum,()=>{store.rum=!store.rum;arm()});
 [['rsens','Sensibilidade ao som',5],['rpow','Força da vibração',6]].forEach(([k,t,d])=>{const r=document.createElement('input'),lb=el('small',t+': '+(store[k]||d));r.type='range';r.min=1;r.max=10;r.value=store[k]||d;r.oninput=()=>{store[k]=+r.value;lb.textContent=t+': '+r.value};r.onchange=()=>{save();arm()};a.append(lb,r)});
 const e=fxBox(g,'Efeitos');[['fxV','Vibrar',true],['fxG','Brilho na borda',true],['fxS','Tremer a tela',true],['fxA','Grave no alto-falante do celular',false]].forEach(([k,t,d])=>toggle(e,t,store[k]??d,()=>store[k]=!(store[k]??d)));
 if(!navigator.vibrate)e.append(el('p','Este navegador não vibra (comum no iPhone). Use o grave no alto-falante.'));
 const t=el('button','▶ Testar no controle',testBar);t.className='bigbtn on full';g.append(t)}
function settings(g){const c=fxBox(g,'Tela do controle');toggle(c,'Controles um sobre o outro',store.overlap,()=>{store.overlap=!store.overlap;render()});
 const BG={'':'Desligado',mira:'Mira (lado direito)',tela:'Toque direto no PC'},b=el('button','Fundo como touch: '+BG[store.bg||''],()=>{store.bg={'':'mira',mira:'tela',tela:''}[store.bg||''];save();list_()});b.className='bigbtn';c.append(b)}
function list_(){const g=studio.querySelector('.res');g.textContent='';const hit=(...t)=>t.join(' ').toLowerCase().includes(query);
 if(sect=='jogos')games(g,hit);
 if(sect=='tipos')TYPES.forEach(([n,info,c])=>{if(hit(n,info))g.append(tile(n,info,preview([c],skinOf(store.cur)),()=>{snap();layout().push({...JSON.parse(JSON.stringify(c)),s:c.type=='stick'||c.type=='axis'?190:80});save();done();if(!editing)$('#edit').click()}))});
 if(sect=='temas')Object.entries(SKINS).forEach(([id,n])=>{if(hit(n))g.append(tile(n,skinOf(store.cur)==id?'Em uso':'Vale para o app todo',preview(layout(),id),()=>{store.theme=id;save();dress();list_()}))});
 if(sect=='imersao')immersion(g);
 if(sect=='ajustes')settings(g);
 if(!g.children.length)g.append(el('p','Nada encontrado. Tente outro nome.'))}
function openStudio(){close();studio.textContent='';const head=makeDiv('head'),q=document.createElement('input'),tabs_=makeDiv('tabs'),x=el('button','✕',close);
 q.type='search';q.placeholder='Buscar jogo, controle ou tema';q.value=query='';q.oninput=()=>{query=q.value.toLowerCase();game=null;if(sect=='imersao'||sect=='ajustes'){sect='jogos';mark()}list_()};
 const mark=()=>[...tabs_.children].forEach(b=>b.setAttribute('aria-selected',b.dataset.s==sect));
 [['jogos','game','Jogos'],['tipos','more','Controles'],['temas','theme','Temas'],['imersao','shake','Imersão'],['ajustes','hand','Ajustes']].forEach(([s,i,t])=>{const b=el('button','',()=>{sect=s;game=null;mark();list_()});b.innerHTML=svg(i)+t;b.dataset.s=s;tabs_.append(b)});
 const top=makeDiv('row');top.append(q,x);head.append(top,tabs_);studio.append(head,makeDiv('res'));mark();list_();studio.classList.add('open')}
open_.textContent='Jogos, controles e temas';open_.onclick=openStudio;$('#title').onclick=()=>{if(document.body.dataset.page=='0')openStudio()};chips.hidden=false;

// imersão: cada evento tem vibração, cor, tremor e grave próprios
const FX={explosao:{n:'Explosão',pr:4,v:[220,30,140,40,90,60,50],c:'#ff6a00',ms:700,sh:14,hz:45},
 batida:{n:'Batida',pr:3,v:[110,30,45],c:'#ff2d3d',ms:300,sh:8,hz:70},
 tiro:{n:'Tiro',pr:2,v:[28],c:'#ffd400',ms:100,sh:3,hz:130},
 motor:{n:'Motor',pr:1,v:[18,40,18],c:'#3d8bff',ms:220,sh:1,hz:55}};
let busy=0,level=0,ac2;
function feel(kind,p=1){const fx=FX[kind],now=performance.now();if(!fx||(now<busy&&fx.pr<=level))return;busy=now+fx.ms*.7;level=fx.pr;
 const f=(store.rpow||6)/6,k=(.5+p/2)*f;
 if(store.fxV??true)navigator.vibrate?.(fx.v.map((t,i)=>i%2?t:Math.max(10,Math.round(t*k))));
 if(store.fxG??true){glow.style.color=fx.c;glow.animate([{opacity:Math.min(1,.4+p*f*.6)},{opacity:0}],fx.ms)}
 if(store.fxS??true){const d=fx.sh*k;$('#pad').animate([0,1,-.8,.6,-.4,0].map(m=>({translate:`${m*d}px ${-m*d*.6}px`})),Math.min(fx.ms,450))}
 if(store.fxA){ac2??=new AudioContext();ac2.resume();const o=ac2.createOscillator(),g=ac2.createGain(),t=ac2.currentTime,len=fx.ms/1000;o.frequency.setValueAtTime(fx.hz*2,t);o.frequency.exponentialRampToValueAtTime(fx.hz,t+len);g.gain.setValueAtTime(Math.min(.8,.5*k),t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac2.destination);o.start(t);o.stop(t+len)}
 const h=$('#heard');if(h)h.textContent='Último: '+fx.n}
const glow=makeDiv('');glow.id='glow';document.body.append(glow);
let demo=0;
function testBar(){close();go(0);$('#testbar')?.remove();const bar=makeDiv('');bar.id='testbar';
 const add=(t,fn)=>{const b=el('button',t);b.onpointerdown=ev=>{ev.stopPropagation();fn(b)};bar.append(b);return b};
 Object.entries(FX).forEach(([k,fx])=>add(fx.n,()=>{busy=0;feel(k)}));
 const stop=()=>{clearInterval(demo);demo=0};
 add('Jogo simulado',b=>{if(demo){stop();b.classList.remove('on');return}b.classList.add('on');demo=setInterval(()=>{const r=Math.random();if(!document.hidden)feel(r<.1?'explosao':r<.25?'batida':r<.6?'tiro':'motor')},450)});
 add('✕',()=>{stop();bar.remove()});const h=el('small','Jogue enquanto testa');h.id='heard';bar.append(h);document.body.append(bar)}
const arm=()=>send({t:'rumble',on:!!store.rum&&!document.hidden,s:store.rsens||5});
const msgS=window.onmsg;window.onmsg=d=>{
 if(d.t=='rumble'){if(d.error){const t=makeDiv('toast','Imersão indisponível: '+d.error);document.body.append(t);setTimeout(()=>t.remove(),5000)}else feel(d.kind,d.p);return}
 if(d.t=='auth'&&d.ok)arm();
 if(d.t=='win'){const r=RULES.find(r=>r[0].test(d.title));if(r&&(store.cur.startsWith(r[1]+' (')||(store.cur=='Bed Wars'&&r[1]=='Minecraft')))return}
 msgS?.(d)};
document.addEventListener('visibilitychange',arm);

// fundo como touch
(()=>{const P=$('#pad');let id=null,p,moved,t0,held=false;
 const abs=e=>send({t:'abs',x:e.clientX/innerWidth,y:e.clientY/innerHeight});
 P.addEventListener('pointerdown',e=>{if(!store.bg||editing||e.target!=P||id!==null||(store.bg=='mira'&&e.clientX<innerWidth/2))return;id=e.pointerId;P.setPointerCapture(id);p=[e.clientX,e.clientY];moved=0;t0=e.timeStamp;if(store.bg=='tela'){abs(e);held=true;key('mouse_left',true)}});
 P.addEventListener('pointermove',e=>{if(e.pointerId!=id)return;if(store.bg=='tela')return abs(e);const x=e.clientX-p[0],y=e.clientY-p[1];moved+=Math.abs(x)+Math.abs(y);p=[e.clientX,e.clientY];send({t:'m',x:x*2,y:y*2})});
 const up=e=>{if(e.pointerId!=id)return;id=null;if(held){held=false;key('mouse_left',false)}else if(e.type=='pointerup'&&moved<10&&e.timeStamp-t0<250)tap('mouse_left')};
 P.addEventListener('pointerup',up);P.addEventListener('pointercancel',up)})();
render();
