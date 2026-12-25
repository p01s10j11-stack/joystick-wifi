const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
let store;const B=(l,k,x,y,s=64)=>({type:'btn',l,k,x,y,s}),S=(m,x,y,s=150)=>({type:'stick',m,x,y,s});
try{store=JSON.parse(localStorage.joy)}catch{}
store=store||{cur:'Minecraft',inv:1,p:{
Minecraft:[S('wasd',17,66),S('mouse',70,70),B('Pular','space',89,60,76),B('Agachar','shift',33,85),B('Quebrar','mouse_left',89,32),B('Usar','mouse_right',76,32),B('Inv.','e',60,28,54),B('◀','wheel_up',42,88,48),B('▶','wheel_down',52,88,48),B('Esc','esc',8,22,48)],
Navegar:[S('mouse',20,60,180),B('Clique','mouse_left',82,62,96),B('Direito','mouse_right',68,75),B('▲','wheel_up',92,28),B('▼','wheel_down',80,28),B('Recarregar','f5',42,75,76),B('Enter','enter',55,75)],
Corrida:[B('Freio','s',14,70,110),B('Acelerar','w',86,70,120),B('Mão','space',68,80),B('◀','a',34,75),B('▶','d',48,75)]}};
const save=()=>{try{localStorage.joy=JSON.stringify(store)}catch{}};
let ws,editing=false,sel=null,gyro=0,retry;
// movimentos do mouse são somados e enviados uma vez por quadro
let mx=0,my=0,frame=0;
const raw=o=>window.demo?window.fakePC(o):ws&&ws.readyState==1&&ws.send(JSON.stringify(o));
function flush(){cancelAnimationFrame(frame);frame=0;const x=Math.trunc(mx),y=Math.trunc(my);mx-=x;my-=y;if(x||y)raw({t:'m',x,y})}
const send=o=>{if(o.t=='m'){const f=store.sens||1;mx+=o.x*f;my+=o.y*f;if(!frame)frame=requestAnimationFrame(flush)}else{flush();raw(o)}};
const key=(k,d)=>{const p=k.length>1?k.split('+'):[k];(d?p:[...p].reverse()).forEach(x=>send({t:'k',k:x,d}))};
const tap=k=>{key(k,true);setTimeout(()=>key(k,false),30)};
const close=()=>$$('.sheet').forEach(e=>e.classList.remove('open'));
const open=id=>{close();$('#'+id).classList.add('open');if(id=='menu')menu()};
function full(){const e=document.documentElement;if(!document.fullscreenElement&&e.requestFullscreen)e.requestFullscreen().then(()=>screen.orientation.lock('landscape')).catch(()=>{})}
addEventListener('pointerup',full);

function connect(){window.demo=false;
 clearTimeout(retry);if(ws){ws.onclose=null;ws.close()}
 ws=new WebSocket(`wss://${location.host}/ws`);
 ws.onopen=()=>send({t:'auth',pin:location.hash.slice(1)||localStorage.pin||prompt('PIN mostrado no PC')});
 ws.onmessage=e=>{const d=JSON.parse(e.data);
  if(d.t=='stats')window.onstats?.(d);else window.onmsg?.(d);
  if(d.t=='auth'){if(d.ok){close();$('#status').textContent=d.name}else{delete localStorage.pin;history.replaceState(0,'','/');ws.onclose=null;ws.close();alert('PIN incorreto. Toque no computador para tentar de novo.')}}
  if(d.t=='pong')$('#status').textContent=$('#status').textContent.split(' | ')[0]+' | '+Math.round(performance.now()-d.at)+' ms'};
 const send0=ws.send.bind(ws);ws.send=m=>{const d=JSON.parse(m);if(d.t=='auth')localStorage.pin=d.pin;send0(m)};
 ws.onclose=()=>{$('#status').textContent='reconectando…';retry=setTimeout(connect,1500)}
}
setInterval(()=>send({t:'ping',at:performance.now()}),2000);
async function scan(){
 try{const d=await(await fetch('/devices')).json(),L=$('#list');L.textContent='';
  [{name:d.name},...d.others].forEach(p=>{const b=document.createElement('button');b.className='dev';b.textContent=p.name+(p.ip?' ('+p.ip+')':'');
   b.onclick=()=>p.ip?location.href=`https://${p.ip}:8765/`:connect();L.append(b)})}
 catch{$('#list').textContent='Não achei o computador. Confira o WiFi e o server.py.'}
}
scan();setInterval(()=>$('#home.open')&&scan(),3000);

function bind(e,c){
 let id=null,held=[],v=[0,0],loop;
 e.release=()=>{clearInterval(loop);held.forEach(k=>key(k,false));held=[]};
 const set=n=>{held.filter(k=>!n.includes(k)).forEach(k=>key(k,false));n.filter(k=>!held.includes(k)).forEach(k=>key(k,true));held=n};
 const stick=ev=>{const r=e.getBoundingClientRect();let x=(ev.clientX-r.x)/r.width*2-1,y=(ev.clientY-r.y)/r.height*2-1,h=Math.hypot(x,y),dz=store.dead||.15,m=Math.max(1,h);
  const power=h<dz?0:Math.pow((Math.min(1,h)-dz)/(1-dz),1.6),ux=h?x/h:0,uy=h?y/h:0;x/=m;y/=m;v=[ux*power,uy*power];
  e.firstChild.style.transform=`translate(${x*60}%,${y*60}%)`;
  if(c.m!='mouse'){const k=c.m=='wasd'?['w','s','a','d']:['up','down','left','right'];const n=[uy<-.38,uy>.38,ux<-.38,ux>.38].map((on,i)=>on&&h>dz+.1&&k[i]).filter(Boolean);if(c.sprint&&h>1.15&&uy<-.7)n.push(c.sprint);set(n)}};
 e.onpointerdown=ev=>{ev.stopPropagation();e.setPointerCapture(ev.pointerId);id=ev.pointerId;
  if(editing){editDown(ev,c,e);return}
  navigator.vibrate?.(8);
  if(c.type=='track'){v=[ev.clientX,ev.clientY];if(c.btn)set([c.btn])}else if(c.type=='btn'){
   if(c.mode=='lock'){const on=!held.length;e.classList.toggle('on',on);set(on?[c.k]:[])}
   else{e.classList.add('on');set([c.k]);if(c.mode=='turbo')loop=setInterval(()=>set(held.length?[]:[c.k]),50)}}else{stick(ev);if(c.m=='mouse')loop=setInterval(()=>send({t:'m',x:v[0]*18,y:v[1]*18}),12)}};
 e.onpointermove=ev=>{if(ev.pointerId!=id)return;
  if(editing)return;
  if(c.type=='track'){send({t:'m',x:Math.round((ev.clientX-v[0])*2),y:Math.round((ev.clientY-v[1])*2)});v=[ev.clientX,ev.clientY]}
  if(c.type=='stick')stick(ev)};
 e.onpointerup=e.onpointercancel=e.onlostpointercapture=()=>{if(id===null)return;id=null;clearInterval(loop);if(c.mode!='lock'){set([]);e.classList.remove('on')}if(e.firstChild?.style)e.firstChild.style.transform='';};
}
function menu(){const L=$('#profiles');L.textContent='';Object.keys(store.p).forEach(n=>{const b=document.createElement('button');b.className='dev';b.textContent=(n==store.cur?'● ':'')+n;b.onclick=()=>{store.cur=n;sel=null;save();render();close()};L.append(b)})}
$$('[data-p]').forEach(b=>b.onclick=()=>{const a=b.dataset.p,p=store.p,c=store.cur;
 if(a=='del'){if(Object.keys(p).length>1&&confirm('Excluir '+c+'?')){delete p[c];store.cur=Object.keys(p)[0]}}
 else{const n=prompt('Nome do controle');if(!n||p[n])return;p[n]=a=='new'?[]:JSON.parse(JSON.stringify(p[c]));if(a=='ren')delete p[c];store.cur=n}
 sel=null;save();render();menu()});
$$('[data-open]').forEach(b=>b.onclick=()=>open(b.dataset.open));
$$('[data-close]').forEach(b=>b.onclick=close);
$$('[data-k]').forEach(b=>b.onclick=()=>tap(b.dataset.k));
$('#devs').onclick=()=>{open('home');scan()};$('#status').onclick=$('#devs').onclick;

const modes=['desligado','mira (mouse)','volante (A/D)'];let steer=null;
const turn=k=>{if(k==steer)return;if(steer)key(steer,false);if(k)key(k,true);steer=k};
$('#gyro').onclick=async()=>{try{if(window.DeviceMotionEvent?.requestPermission)await DeviceMotionEvent.requestPermission()}catch{}
 gyro=(gyro+1)%3;turn(null);$('#gyro').textContent='Giroscópio: '+modes[gyro]};
$('#inv').onclick=()=>{store.inv*=-1;save()};
addEventListener('devicemotion',e=>{if(!gyro||editing)return;const s=(screen.orientation?.angle==270?-1:1)*store.inv;
 if(gyro==1){const r=e.rotationRate;if(r&&r.alpha!=null)send({t:'m',x:Math.round(-r.alpha*s*.25),y:Math.round(r.beta*s*.25)})}
 else{const y=(e.accelerationIncludingGravity?.y||0)*s;turn(y>2.5?'d':y<-2.5?'a':null)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){turn(null);gyro=0;$('#gyro').textContent='Giroscópio: desligado'}});
