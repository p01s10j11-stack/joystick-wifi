// Controles maiores, menu enxuto e acesso pelo link do GitHub
function arrange(list){
 if(!list.some(c=>(c.type=='stick'&&!c.dpad)||(c.type=='axis'&&c.dir=='h')))return list;
 const right=[[91,74,140],[91,38,100],[76,83,100],[76,50,88]],left=[[31,88,84],[31,30,84]],top=[35,50,65];
 const btns=list.filter(c=>c.type=='btn'||c.type=='dual'),big=(a,b)=>b.s-a.s;
 const put=(c,[x,y,s])=>Object.assign(c,{x,y,s});
 btns.filter(c=>c.x>=60).sort(big).forEach((c,i)=>right[i]&&put(c,right[i]));
 btns.filter(c=>c.x<45&&c.y>30).forEach((c,i)=>left[i]&&put(c,left[i]));
 let t=0;list.filter(c=>c.type=='radial').forEach(c=>c.l=='Itens'?put(c,[52,87,80]):put(c,[top[c.y<30?(t++,t==1?1:t==2?2:0):0],12,72]));
 list.forEach(c=>{if(c.type=='stick'&&!c.dpad)put(c,[15,66,230]);if(c.type=='axis')put(c,c.dir=='h'?[21,66,290]:[91,56,260]);if(c.zone)put(c,[71,52,200]);delete c.px;delete c.py});
 return list;
}
// botão principal de ataque em cada jogo de combate
const HIT=(l,s=120)=>({type:'btn',l,k:'mouse_left',x:91,y:50,s,look:1});
[['Minecraft','Atacar',105],['Tiro (FPS)','Atirar'],['GTA V','Atirar'],['GTA San Andreas','Atacar']].forEach(([n,l,z])=>{const g=GAMES[n],make=g[1];g[1]=()=>[...make(),HIT(l,z)]});
Object.values(GAMES).forEach(g=>{const make=g[1];g[1]=()=>arrange(make())});
GAMES['Bed Wars']=['Atacar, fazer ponte e trocar item',()=>[ZONE('mouse_right','mouse_left','Toque: bloco. Segure: quebrar'),{...MOVE('ctrl'),x:15,y:66,s:230},{...HIT('Atacar',140),y:66},
 P('Pular','space',78,86,96),P('Agachar','shift',31,86,88,'lock'),P('Espada','1',43,90,60),P('Blocos','2',52,90,60),P('Picareta','3',61,90,60),
 MENU('Itens',36,12,'4:4 5:5 6:6 7:7 8:8 9:9'),MENU('Mais',50,12,'Soltar:q Chat:t Visão:f5 Placar:tab Esc:esc'),P('Inventário','e',65,12,60)]];
AUTO['Bed Wars']='blocos';
const msg5=window.onmsg;window.onmsg=d=>{if(d.t=='win'&&store.cur=='Bed Wars'&&/minecraft/i.test(d.title))return;msg5?.(d)};
if(store.ui<5){store.backup=store.backup||{};Object.keys(GAMES).forEach(n=>{if(store.p[n]){store.backup[n]??=store.p[n];store.p[n]=GAMES[n][1]()}});store.ui=5;save()}
if(store.ui<6){store.backup=store.backup||{};['Minecraft','Tiro (FPS)','GTA V','GTA San Andreas'].forEach(n=>{if(store.p[n]){store.backup[n]??=store.p[n];store.p[n]=GAMES[n][1]()}});store.p['Bed Wars']??=GAMES['Bed Wars'][1]();store.ui=6;save()}
// ataque: segura o clique e arrastar gira a câmera
const bind5=bind;bind=(e,c)=>{
 if(!c.look)return bind5(e,c);
 let id=null,p;const end=()=>{if(id===null)return;id=null;key(c.k,false);e.classList.remove('on')};e.release=end;
 e.onpointerdown=ev=>{ev.stopPropagation();e.setPointerCapture(ev.pointerId);if(editing)return editDown(ev,c,e);if(id!==null)return;id=ev.pointerId;p=[ev.clientX,ev.clientY];key(c.k,true);e.classList.add('on');navigator.vibrate?.(12)};
 e.onpointermove=ev=>{if(ev.pointerId!=id)return;send({t:'m',x:Math.round((ev.clientX-p[0])*2),y:Math.round((ev.clientY-p[1])*2)});p=[ev.clientX,ev.clientY]};
 e.onpointerup=e.onpointercancel=e.onlostpointercapture=ev=>{if(ev.pointerId==id)end()};
};
const size5=sizeOf;sizeOf=(c,e)=>{size5(c,e);if(c.type=='radial'){const z=store.zoom||1;e.style.width=`min(${c.s*1.5*z}px,${c.s*.38*z}vmin)`;e.style.height=`min(${c.s*.8*z}px,${c.s*.2*z}vmin)`}};
// menu: só o essencial à vista, o resto em "Ajustes"
const menuEl=$('#menu'),more=document.createElement('details'),sum=el('summary','⚙️ Ajustes');more.append(sum);
const keep=[menuEl.querySelector('.x'),menuEl.querySelector('nav'),open_];
[...menuEl.children].filter(n=>!keep.includes(n)).forEach(n=>more.append(n));
[...more.querySelectorAll('h3')].filter(h=>/Páginas|Aparência|Conexão|Editar perfis/.test(h.textContent)).forEach(h=>h.remove());
more.querySelector('#big').hidden=true;
const edit=el('button','✏️ Editar botões',()=>{close();go(0);if(!editing)$('#edit').click()});edit.className='bigbtn';
menuEl.append(edit,more);
// acesso: pelo link do GitHub abre o seu PC; no PC, conecta sozinho
const startView=$('#home .view');
if(location.hostname.endsWith('github.io')){
 const go_=change=>{let ip=localStorage.pcip;if(!ip||change){ip=(prompt('Endereço que aparece na tela do PC (ex.: 192.168.0.10)',ip||'')||'').trim().replace(/^https?:\/\//,'').replace(/[:/].*$/,'');if(!ip)return;if(!/^[\w.-]+$/.test(ip))return alert('Endereço inválido');localStorage.pcip=ip}location.href=`https://${ip}:8765/`};
 const a=el('button','Conectar ao meu PC',()=>go_()),b=el('button','Trocar endereço',()=>go_(true));a.className='bigbtn on';b.className='bigbtn';startView.querySelector('h1').after(a,b);
}else if(localStorage.pin)connect();
render();
