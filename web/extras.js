// Touchpad com gestos, texto com corretor e voz, pacotes, tela sempre ligada
const A=$('#area');let holding=false;
const hold=on=>{if(on==holding)return;holding=on;key('mouse_left',on);$$('.tp').forEach(n=>n.classList.toggle('drag',on));$('#hold').classList.toggle('on',on);navigator.vibrate?.(25)};
$('#hold').onclick=()=>hold(!holding);
let wheelAt=0;
function touchpad(A){const pts=new Map();let moved=0,t0=0,most=0,long;A.classList.add('tp');
A.onpointerdown=e=>{A.setPointerCapture(e.pointerId);if(!pts.size){moved=most=0;t0=Date.now();long=setTimeout(()=>{if(moved<8&&pts.size==1)hold(true)},450)}pts.set(e.pointerId,[e.clientX,e.clientY]);most=Math.max(most,pts.size)};
A.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;const x=e.clientX-p[0],y=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(x)+Math.abs(y);
 if(most>1){if(Math.abs(y)>2&&e.timeStamp-wheelAt>40)wheelAt=e.timeStamp,send({t:'s',y:y>0?1:-1})}else send({t:'m',x:Math.round(x*1.7),y:Math.round(y*1.7)})};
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

const shop=document.createElement('div');shop.className='card';shop.innerHTML='<h3>Pacotes de jogos</h3><div class="grid2"></div>';
models.replaceWith(shop);
const sens=$('#sens');sens.value=store.sens||1;sens.oninput=()=>{store.sens=+sens.value;save()};
let wake;const awake=async()=>{try{if(!wake||wake.released)wake=await navigator.wakeLock.request('screen')}catch{}};
addEventListener('pointerup',awake);
