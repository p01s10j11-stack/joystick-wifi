// Volume, saída de som, microfone, câmera, perfis automáticos e pacotes
const div=(cls,text='')=>{const n=document.createElement('div');n.className=cls;n.textContent=text;return n};
let sound=null,volTimer;
function soundCard(){
 area.querySelector('.vol')?.remove();const card=div('card vol');area.prepend(card);
 if(!sound||sound.error){card.textContent=sound?'Volume indisponível: '+sound.error:'Lendo o volume do PC…';return}
 const label=el('b','Volume '+sound.v+'%'),r=document.createElement('input');r.type='range';r.className='bar';r.min=0;r.max=100;r.value=sound.v;r.ariaLabel='Volume do PC';
 const fill=()=>r.style.setProperty('--v',r.value+'%');fill();
 r.oninput=()=>{fill();label.textContent='Volume '+r.value+'%';clearTimeout(volTimer);volTimer=setTimeout(()=>send({t:'vol',v:+r.value}),60)};
 card.append(label,r,el('h3','Saída de som'));
 sound.outs.forEach(o=>{const b=el('button',o.name,()=>send({t:'out',id:o.id}));b.className='out'+(o.on?' on':'');card.append(b)});
}
// microfone e câmera usam uma conexão separada, para não atrasar o controle
const live={};
function stopLive(kind){const l=live[kind];if(!l)return;delete live[kind];l.stream?.getTracks().forEach(t=>t.stop());clearInterval(l.timer);l.ctx?.close();l.ws.close();if(tab=='Celular')show(tab)}
async function startLive(kind,facing='environment'){
 const l=live[kind]={ws:new WebSocket(`wss://${location.host}/media?kind=${kind}`),facing};
 l.ws.onopen=()=>l.ws.send(localStorage.pin);
 l.ws.onclose=()=>{if(live[kind]==l)stopLive(kind)};
 l.ws.onmessage=async e=>{if(e.data!='ok'){alert(e.data);return stopLive(kind)}
  try{l.stream=await navigator.mediaDevices.getUserMedia(kind=='mic'?{audio:{echoCancellation:true,noiseSuppression:true}}:{video:{width:640,height:480,facingMode:facing}});
   if(live[kind]!=l)return l.stream.getTracks().forEach(t=>t.stop());
   if(kind=='mic'){l.ctx=new AudioContext({sampleRate:16000});const src=l.ctx.createMediaStreamSource(l.stream),p=l.ctx.createScriptProcessor(1024,1,1);
    p.onaudioprocess=a=>{if(l.ws.readyState==1&&l.ws.bufferedAmount<8000)l.ws.send(Int16Array.from(a.inputBuffer.getChannelData(0),x=>Math.max(-1,Math.min(1,x))*32767))};src.connect(p);p.connect(l.ctx.destination)}
   else{const v=document.createElement('video'),c=document.createElement('canvas');v.srcObject=l.stream;v.muted=true;v.playsInline=true;await v.play();c.width=640;c.height=480;
    l.timer=setInterval(()=>{if(l.ws.bufferedAmount)return;c.getContext('2d').drawImage(v,0,0,640,480);c.toBlob(b=>b&&l.ws.readyState==1&&l.ws.send(b),'image/jpeg',.6)},66)}
  }catch(err){alert('Permita o acesso no navegador: '+err.message);stopLive(kind)}};
}
const baseShow=show;
show=n=>{baseShow(n=='Celular'?'Janelas':n);
 if(n=='Som'){soundCard();send({t:'audio'})}
 if(n=='Celular'){tab=n;area.textContent='';[...tabs.children].forEach(b=>b.setAttribute('aria-selected',b.textContent==n));
  const add=(text,on,fn)=>{const b=el('button',text,fn);if(on)b.className='on';area.append(b)};
  add(live.mic?'Desligar microfone':'Usar como microfone',live.mic,()=>{live.mic?stopLive('mic'):startLive('mic');show(n)});
  add(live.cam?'Desligar câmera':'Usar como câmera',live.cam,()=>{live.cam?stopLive('cam'):startLive('cam');show(n)});
  add('Virar câmera',false,()=>{const f=live.cam?.facing=='user'?'environment':'user';stopLive('cam');startLive('cam',f);show(n)})}};
const cel=el('button','Celular',()=>show('Celular'));cel.setAttribute('role','tab');tabs.append(cel);show('Som');

const RULES=[[/minecraft/i,'Minecraft Java+'],[/roblox/i,'Roblox'],[/battlefield/i,'Battlefield 4'],[/euro truck/i,'Euro Truck 2'],[/chrome|edge|firefox/i,'Navegador']];
let lastTitle='';
window.onmsg=d=>{
 if(d.t=='audio'){sound=d;if(tab=='Som')soundCard()}
 if(d.t=='win'&&d.title!=lastTitle&&!editing){lastTitle=d.title;const hit=RULES.find(r=>r[0].test(d.title));
  if(hit&&store.p[hit[1]]&&store.cur!=hit[1]){$$('.c').forEach(e=>e.release?.());store.cur=hit[1];sel=null;save();render()}}};
setInterval(()=>{if(store.auto&&!document.hidden)send({t:'win'})},3000);

const btn=(list)=>list.map(([l,k,x,y,s=56,mode])=>({...B(l,k,x,y,s),mode,sq:s<60?1:0}));
const stick=sprint=>({...S('wasd',14,68,160),sprint}),view=b=>({type:'track',x:66,y:50,s:160,btn:b});
const NEW={
 'Minecraft Java+':['Corrida automática e barra 1 a 9',()=>[stick('ctrl'),view(),...btn([['Pular','space',91,62,80],['Agachar','shift',30,80,64,'lock'],['Atacar','mouse_left',91,36,70],['Usar','mouse_right',80,22,64],['Minerar','mouse_left',80,82,60,'lock'],['Inv.','e',66,14,48],['Soltar','q',56,14,48],['Esc','esc',6,16,48],['Chat','t',15,16,48]]),...btn([...'123456789'].map((n,i)=>[n,n,32+i*4.8,93,36]))]],
 'Roblox':['Câmera arrastando, shift lock',()=>[stick(),view('mouse_right'),...btn([['Pular','space',91,66,84],['Clique','mouse_left',91,38,68],['E','e',78,22],['Shift lock','shift',80,84],['1','1',38,90,44],['2','2',46,90,44],['3','3',54,90,44],['Menu','esc',6,16,48]])]],
 'Battlefield 4':['Mira, recarga, corrida automática',()=>[stick('shift'),view(),...btn([['Atirar','mouse_left',92,62,84],['Mirar','mouse_right',92,34,68,'lock'],['Pular','space',80,82,64],['Agachar','c',31,84],['Deitar','z',41,88,48],['Recarga','r',80,20],['Usar','e',68,14,48],['Marcar','q',57,14,48],['Granada','g',54,88,48],['Faca','f',64,88,48],['Arma 1','1',26,16,48],['Arma 2','2',36,16,48],['Placar','tab',15,16,48],['Esc','esc',6,16,48]])]],
 'Euro Truck 2':['Pedais, setas e painel',()=>btn([['◀ Virar','a',10,70,100],['Virar ▶','d',26,70,100],['Freio','s',74,72,100],['Acelerar','w',90,66,130],['Freio de mão','space',58,82,64],['Motor','e',8,20],['Faróis','l',19,20],['Seta ◀','[',31,20],['Alerta','f',42,20],['Seta ▶',']',53,20],['Buzina','h',64,30,70],['Limpador','p',75,20],['Cruzeiro','c',86,20],['Reboque','t',44,82],['Mapa','m',95,20,48],['Câmera','1',44,56,48],['Cabine','2',54,56,48]])]};
Object.entries(NEW).forEach(([n,[info,make]])=>{const b=el('button',n,()=>{store.p[n]=store.p[n]||make();store.cur=n;sel=null;save();go(0);render();close()});b.append(el('small',info));shop.lastChild.prepend(b)});
const card=div('card');card.append(el('h3','Automático'));
const auto=el('button','',()=>{store.auto=!store.auto;save();label()}),dead=el('button','',()=>{store.dead=store.dead==.25?.08:store.dead==.08?.15:.25;save();label()});
const label=()=>{auto.textContent='Trocar controle conforme o jogo: '+(store.auto?'ligado':'desligado');dead.textContent='Zona morta do analógico: '+Math.round((store.dead||.15)*100)+'%'};
auto.style.cssText=dead.style.cssText='width:100%;margin-top:8px;white-space:normal';label();card.append(auto,dead);shop.before(card);

// GTA: teclas padrão do PC
Object.entries({
 'GTA V':['A pé e de carro, mira e cobertura',()=>[stick('shift'),view(),...btn([['Atirar','mouse_left',92,60,84],['Mirar','mouse_right',92,32,68],['Pular / freio','space',80,82,72],['Veículo','f',30,82,64],['Cobertura','q',42,86],['Recarga','r',80,18],['Armas','tab',68,14],['Agir','e',56,14],['Celular','up',44,14],['Furtivo','ctrl',56,88],['Câmera','v',32,14],['Mapa','p',18,16,48],['Esc','esc',6,16,48]])]],
 'GTA San Andreas':['Corrida automática e veículos',()=>[stick('space'),view(),...btn([['Atacar','mouse_left',92,60,84],['Mirar','mouse_right',92,32,68],['Pular','shift',80,82,68],['Correr / freio','space',66,86,68],['Veículo','f',30,82,64],['Agachar','c',42,86],['Arma ◀','q',68,14],['Arma ▶','e',80,14],['Buzina','h',56,14],['Câmera','v',42,14],['Sim','y',30,14,48],['Não','n',20,14,48],['Esc','esc',6,16,48]])]]
}).forEach(([n,[info,make]])=>{const b=el('button',n,()=>{store.p[n]=store.p[n]||make();store.cur=n;sel=null;save();go(0);render();close()});b.append(el('small',info));shop.lastChild.prepend(b)});
RULES.unshift([/san andreas/i,'GTA San Andreas'],[/grand theft auto v|gta ?v/i,'GTA V']);
