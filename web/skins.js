// Visuais por jogo, touchpad e teclado melhores, frases rápidas e som de clique
const SKINS={padrao:'Padrão',blocos:'Blocos',limpo:'Brinquedo',tatico:'Tático',neon:'Neon',solar:'Pôr do sol',cidade:'Cidade',arcade:'Arcade'};
const AUTO={'Minecraft':'blocos','Roblox':'limpo','Tiro (FPS)':'tatico','Corrida':'neon','Caminhão':'solar','GTA V':'cidade','GTA San Andreas':'solar','Retrô':'arcade'};
store.skin=store.skin||{};const skinOf=()=>store.theme||'padrao';
function dress(){document.documentElement.dataset.skin=skinOf();const on=document.body.dataset.page=='0';$('#play').dataset.skin=skinOf(store.cur);$('.top').dataset.skin=on?skinOf(store.cur):''}
const render4=render;render=()=>{render4();dress()};
const go4=go;go=n=>{go4(n);dress()};
const galCard4=galCard;galCard=(g,n,...a)=>{galCard4(g,n,...a);g.lastChild.dataset.skin=skinOf(n)};
const chips=makeDiv('card'),row=makeDiv('chips');chips.append(el('h3','Visual deste controle'),row);
function paintChips(){row.textContent='';Object.entries(SKINS).forEach(([id,n])=>{const b=el('button',n,()=>{store.skin[store.cur]=id;save();dress();paintChips()});b.dataset.skin=id;b.setAttribute('aria-pressed',skinOf(store.cur)==id);row.append(b)})}
const menu4=menu;menu=()=>{menu4();paintChips()};
// som de clique opcional
let ac;const snd=el('button','',()=>{store.sound=!store.sound;save();sndName()}),sndName=()=>snd.textContent='Som ao tocar: '+(store.sound?'sim':'não');snd.className='bigbtn';sndName();chips.append(snd);
addEventListener('pointerdown',e=>{if(!store.sound||!e.target.closest('.c,.keys button'))return;ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=320;g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.05);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.05)},true);
$('#profiles').before(chips);
// touchpad: aceleração, rolagem, toques com 1/2/3 dedos, toque duplo arrasta, 3 dedos deslizam
function trackpad(A){const pts=new Map();let t0,most,moved,sx,sy,lastTap=0,wheel=0;
 A.onpointerdown=e=>{A.setPointerCapture(e.pointerId);if(!pts.size){most=moved=sx=sy=0;t0=e.timeStamp;if(e.timeStamp-lastTap<250)hold(true)}pts.set(e.pointerId,[e.clientX,e.clientY]);most=Math.max(most,pts.size)};
 A.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;const x=e.clientX-p[0],y=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(x)+Math.abs(y);sx+=x/most;sy+=y/most;
  if(most==1){const f=1+Math.min(2,Math.hypot(x,y)/12);send({t:'m',x:x*f,y:y*f})}
  else if(most==2){wheel+=y/2;const n=Math.trunc(wheel/14);if(n){wheel-=n*14;send({t:'s',y:n})}}};
 A.onpointerup=A.onpointercancel=e=>{if(!pts.delete(e.pointerId)||pts.size)return;if(holding)hold(false);
  if(e.type!='pointerup')return;
  if(most>=3&&Math.hypot(sx,sy)>50)return tap(Math.abs(sx)>Math.abs(sy)?'alt+tab':sy<0?'cmd+tab':'cmd+d');
  if(moved<12&&e.timeStamp-t0<300){tap(most>2?'mouse_middle':most>1?'mouse_right':'mouse_left');lastTap=most==1?e.timeStamp:0}};
}
trackpad($('#area'));trackpad($('#mini'));
$('#area').textContent='1 dedo move, 2 rolam, 3 trocam de janela. Toque duas vezes e arraste para selecionar.';
// teclado: espaço move o cursor, camadas F1–F12 e atalhos, frases
LAYERS.fn=['esc f1 f2 f3 f4','f5 f6 f7 f8','f9 f10 f11 f12','home end page_up page_down delete'];
LAYERS.atalho=['ctrl+s ctrl+f ctrl+p','ctrl+t ctrl+w ctrl+shift+t','alt+tab cmd+d cmd+e','cmd+shift+s cmd+v cmd+.'];
Object.assign(LABEL,{'ctrl+s':'Salvar','ctrl+f':'Buscar','ctrl+p':'Imprimir','ctrl+t':'Nova aba','ctrl+w':'Fechar aba','ctrl+shift+t':'Reabrir aba','alt+tab':'Trocar janela','cmd+d':'Área de trabalho','cmd+e':'Arquivos','cmd+shift+s':'Capturar tela','cmd+v':'Histórico copiado','cmd+.':'Emojis'});
for(let i=1;i<=12;i++)LABEL['f'+i]='F'+i;
const draw4=draw;draw=()=>{draw4();const s=board.querySelector('[data-key=space]');if(!s)return;let x,used;
 s.onpointerdown=e=>{e.preventDefault();s.setPointerCapture(e.pointerId);x=e.clientX;used=false};
 s.onpointermove=e=>{if(x==null||Math.abs(e.clientX-x)<18)return;const k=e.clientX>x?'right':'left';x=e.clientX;used=true;tap(k)};
 s.onpointerup=()=>{if(x!=null&&!used)hit('space');x=null};s.onpointercancel=()=>x=null;s.textContent='◀ Espaço ▶'};
[['fn','F1–F12'],['atalho','Atalhos']].forEach(([l,n])=>tabButton(n,()=>{layer=l;K.classList.remove('native');draw()}).dataset.layer=l);
tabButton('Frases',()=>{K.classList.remove('native');layer='';paint();board.textContent='';const list=makeDiv('phrases');board.append(list);
 store.say=store.say||['Oi!','Bora jogar?','Já volto','GG'];
 const show_=()=>{list.textContent='';store.say.forEach(t=>list.append(el('button',t,()=>send({t:'text',v:t}))));
  list.append(el('button','+ Nova',()=>{const t=prompt('Frase');if(t){store.say.push(t);save();show_()}}),el('button','Tirar última',()=>{store.say.pop();save();show_()}))};show_()});
draw();render();
