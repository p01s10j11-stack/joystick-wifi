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

const card=div('card');card.append(el('h3','Automático'));
const auto=el('button','',()=>{store.auto=!store.auto;save();label()}),dead=el('button','',()=>{store.dead=store.dead==.25?.08:store.dead==.08?.15:.25;save();label()});
const label=()=>{auto.textContent='Trocar controle conforme o jogo: '+(store.auto?'ligado':'desligado');dead.textContent='Zona morta do analógico: '+Math.round((store.dead||.15)*100)+'%'};
auto.style.cssText=dead.style.cssText='width:100%;margin-top:8px;white-space:normal';label();card.append(auto,dead);shop.before(card);

