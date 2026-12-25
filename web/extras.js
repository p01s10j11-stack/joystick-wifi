// Touchpad com gestos, texto com corretor e voz, pacotes, tela sempre ligada
const A=$('#area');let holding=false;
const hold=on=>{if(on==holding)return;holding=on;key('mouse_left',on);$$('.tp').forEach(n=>n.classList.toggle('drag',on));$('#hold').classList.toggle('on',on);navigator.vibrate?.(25)};
$('#hold').onclick=()=>hold(!holding);
function touchpad(A){const pts=new Map();let moved=0,t0=0,most=0,long;A.classList.add('tp');
A.onpointerdown=e=>{A.setPointerCapture(e.pointerId);if(!pts.size){moved=most=0;t0=Date.now();long=setTimeout(()=>{if(moved<8&&pts.size==1)hold(true)},450)}pts.set(e.pointerId,[e.clientX,e.clientY]);most=Math.max(most,pts.size)};
A.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;const x=e.clientX-p[0],y=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(x)+Math.abs(y);
 if(most>1){if(Math.abs(y)>2)send({t:'s',y:y>0?1:-1})}else send({t:'m',x:Math.round(x*1.7),y:Math.round(y*1.7)})};
A.onpointerup=A.onpointercancel=e=>{pts.delete(e.pointerId);if(pts.size)return;clearTimeout(long);
 if(holding)return hold(false);if(e.type=='pointerup'&&moved<10&&Date.now()-t0<350)tap(most>1?'mouse_right':'mouse_left')};
}
touchpad(A);touchpad($('#mini'));

let last=[];const box=$('#type');
box.oninput=()=>{const v=Array.from(box.value);let i=0;while(i<last.length&&last[i]===v[i])i++;
 send({t:'edit',del:last.length-i,ins:v.slice(i).join('')});last=v};
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;let rec;
$('#mic').onclick=()=>{if(rec)return rec.stop();
 if(!Speech)return alert('Este navegador não tem voz. Use o microfone do teclado do celular.');
 rec=new Speech();rec.lang='pt-BR';rec.continuous=true;
 rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal){box.value+=e.results[i][0].transcript+' ';box.oninput()}};
 rec.onerror=e=>alert('Voz indisponível ('+e.error+'). Permita o microfone ou use o do teclado.');
 rec.onend=()=>{rec=null;$('#mic').classList.remove('on')};$('#mic').classList.add('on');rec.start()};

const sq=(l,k,x,y,s)=>({...B(l,k,x,y,s),sq:1}),lock=c=>({...c,mode:'lock'}),walk=()=>S('wasd',15,68),cam=()=>({type:'track',x:68,y:52,s:170});
const PACKS={
 'Minecraft Java':['Mira, correr, agachar, inventário',()=>[walk(),cam(),B('Pular','space',91,66,80),lock(B('Agachar','shift',31,86)),lock(B('Correr','ctrl',31,58)),B('Atacar','mouse_left',90,40,72),B('Usar','mouse_right',91,16),sq('Inv.','e',56,88,52),sq('Soltar','q',46,88,52),sq('◀','wheel_up',66,88,48),sq('▶','wheel_down',75,88,48),sq('Chat','t',18,14,48),sq('Visão','f5',29,14,48),sq('Esc','esc',7,14,48)]],
 'Aventura 3D':['Personagem em terceira pessoa',()=>[walk(),cam(),B('Pular','space',90,68,84),B('Ação','e',90,40),B('Atacar','mouse_left',54,84),lock(B('Correr','shift',31,82)),sq('Mapa','m',20,14,52),sq('Menu','esc',7,14,52)]],
 'Navegador':['Abas, voltar e rolagem',()=>[{type:'track',x:38,y:56,s:220},B('Clique','mouse_left',78,66,90),B('Direito','mouse_right',91,48),sq('▲','wheel_up',91,18),sq('▼','wheel_down',91,82),sq('Voltar','alt+left',12,16),sq('Nova aba','ctrl+t',28,16),sq('Fechar aba','ctrl+w',44,16),sq('Recarregar','f5',60,16)]],
 ...Object.fromEntries(Object.entries(MODELS).map(([n,l])=>[n,['Modelo pronto',()=>JSON.parse(JSON.stringify(l))]]))};
const shop=document.createElement('div');shop.className='card';shop.innerHTML='<h3>Pacotes de jogos</h3><div class="grid2"></div>';
Object.entries(PACKS).forEach(([n,[info,make]])=>{const b=document.createElement('button'),s=document.createElement('small');b.textContent=n;s.textContent=info;b.append(s);
 b.onclick=()=>{store.p[n]=store.p[n]||make();store.cur=n;sel=null;save();go(0);render();close()};shop.lastChild.append(b)});
models.replaceWith(shop);
const sens=$('#sens');sens.value=store.sens||1;sens.oninput=()=>{store.sens=+sens.value;save()};
let wake;const awake=async()=>{try{if(!wake||wake.released)wake=await navigator.wakeLock.request('screen')}catch{}};
addEventListener('pointerup',awake);
