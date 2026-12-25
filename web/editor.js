// posições separadas para celular em pé (px, py)
const TALL=matchMedia('(orientation:portrait)'),X=()=>TALL.matches?'px':'x',Y=()=>TALL.matches?'py':'y';
function place(list){if(!TALL.matches)return;const miss=list.filter(c=>c.px==null);
 if(miss.length<list.length)return miss.forEach(c=>{c.px=50;c.py=50});
 const big=miss.filter(c=>c.type=='stick'||c.type=='track'||c.type=='axis'),small=miss.filter(c=>!big.includes(c)),rows=Math.ceil(small.length/4);
 big.forEach((c,i)=>{c.px=big.length==1?50:i%2?73:27;c.py=82-Math.floor(i/2)*22});
 const base=big.length?60-Math.ceil(big.length/2-1)*22:86;
 small.forEach((c,i)=>{c.px=14+(i%4)*24;c.py=Math.max(8,base-(rows-1-Math.floor(i/4))*12)})}
// Editor visual: arrastar, redimensionar, ajustar e desfazer
const panel=document.createElement('div');panel.id='insp';document.body.append(panel);
const history_=[],layout=()=>store.p[store.cur],snap=()=>{history_.push([store.cur,JSON.stringify(layout())]);if(history_.length>30)history_.shift()};
const KEYS={space:'Espaço',shift:'Shift',ctrl:'Ctrl',alt:'Alt',enter:'Enter',esc:'Esc',tab:'Tab',backspace:'Apagar',mouse_left:'Clique esquerdo',mouse_right:'Clique direito',mouse_middle:'Clique do meio',wheel_up:'Rolar para cima',wheel_down:'Rolar para baixo',up:'Seta cima',down:'Seta baixo',left:'Seta esquerda',right:'Seta direita',f5:'F5',f11:'F11',cmd:'Windows',media_play_pause:'Tocar / pausar',media_volume_up:'Volume +',media_volume_down:'Volume −'};
[...'abcdefghijklmnopqrstuvwxyz0123456789'].forEach(k=>KEYS[k]='Tecla '+k.toUpperCase());

function sizeOf(c,e){const w=c.type=='track'&&!TALL.matches?c.s*1.6:c.s;e.style.width=`min(${w}px,${w/4}vmin)`;e.style.height=`min(${c.s}px,${c.s/4}vmin)`}
function render(){
 const P=$('#pad');[...P.children].forEach(n=>n.release?.());P.textContent='';P.classList.toggle('grid',editing);
 place(layout());
 layout().forEach(c=>{const e=document.createElement('div');e.className=`c ${c.type}${c.sq?' sq':''}${c==sel?' sel':''}`;
  e.style.left=c[X()]+'%';e.style.top=c[Y()]+'%';sizeOf(c,e);
  if(c.type=='stick')e.innerHTML='<i></i>';else e.textContent=c.type=='track'?'Mira':c.l;
  if(editing&&c==sel){const h=document.createElement('b');h.className='grip';e.append(h)}
  bind(e,c);P.append(e)});
 inspector();
}
// um dedo arrasta, dois dedos ou a alça redimensionam
const fingers=new Map();let drag=null;
const dist=()=>{const[a,b]=[...fingers.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function editDown(ev,c,e){
 fingers.set(ev.pointerId,ev);
 if(fingers.size==2&&drag){drag.d=dist();drag.s=drag.c.s;return}
 snap();const grip=ev.target.className=='grip';
 if(sel!=c){sel=c;render();e=$('#pad').children[layout().indexOf(c)]}
 drag={c,e,grip,px:ev.clientX,py:ev.clientY,x:c[X()],y:c[Y()],s:c.s};
}
addEventListener('pointerdown',ev=>{if(drag&&!fingers.has(ev.pointerId)&&ev.target.closest('#pad')){fingers.set(ev.pointerId,ev);if(fingers.size==2){drag.d=dist();drag.s=drag.c.s}}},true);
addEventListener('pointermove',ev=>{if(!drag||!fingers.has(ev.pointerId))return;fingers.set(ev.pointerId,ev);
 const{c,e}=drag,dx=ev.clientX-drag.px,dy=ev.clientY-drag.py;
 if(fingers.size>1)c.s=clamp(drag.s*dist()/drag.d,40,320);
 else if(drag.grip)c.s=clamp(drag.s+(dx+dy),40,320);
 else{c[X()]=clamp(Math.round((drag.x+dx/innerWidth*100)/2)*2,4,96);c[Y()]=clamp(Math.round((drag.y+dy/$('#pad').clientHeight*100)/2)*2,6,94)}
 c.s=Math.round(c.s);e.style.left=c[X()]+'%';e.style.top=c[Y()]+'%';sizeOf(c,e)});
const lift=ev=>{fingers.delete(ev.pointerId);if(drag&&!fingers.size){drag=null;save();inspector()}};
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);

function el(tag,text,fn){const n=document.createElement(tag);n.textContent=text;if(fn)n.onclick=fn;return n}
function pick(options,value,fn){const s=document.createElement('select');Object.entries(options).forEach(([v,t])=>s.add(new Option(t,v)));s.value=value;s.onchange=()=>{snap();fn(s.value);save();render()};return s}
function add(...items){snap();layout().push(...items);sel=items[0];save();render()}
function inspector(){
 panel.style.display=editing?'flex':'none';if(!editing)return;
 panel.className=sel&&sel[Y()]>50?'high':'';panel.textContent='';
 const btn=(t,f)=>panel.append(el('button',t,f));
 if(!sel){
  btn('+ Botão',()=>add(B('A','space',50,50,72)));
  btn('+ Analógico',()=>add(S('wasd',50,50)));
  btn('+ Direcional',()=>add(...[['▲','up',0,-14],['▼','down',0,14],['◀','left',-8,0],['▶','right',8,0]].map(([l,k,x,y])=>({...B(l,k,50+x,50+y,56),sq:1}))));
  btn('+ Área de mira',()=>add({type:'track',x:65,y:50,s:160}));
 }else{
  const c=sel,r=document.createElement('input');r.type='range';r.min=40;r.max=320;r.value=c.s;r.ariaLabel='Tamanho';
  r.onpointerdown=snap;r.oninput=()=>{c.s=+r.value;sizeOf(c,$('#pad').children[layout().indexOf(c)])};r.onchange=save;panel.append(r);
  if(c.type=='btn'){
   const name=document.createElement('input');name.value=c.l;name.maxLength=12;name.ariaLabel='Nome';name.onchange=()=>{snap();c.l=name.value;save();render()};panel.append(name);
   panel.append(pick(KEYS,c.k,v=>c.k=v),
    pick({'':'Segurar',lock:'Travar',turbo:'Turbo'},c.mode||'',v=>c.mode=v),
    pick({'':'Redondo',1:'Quadrado'},c.sq||'',v=>c.sq=+v));
  }
  if(c.type=='stick')panel.append(pick({wasd:'WASD',arrows:'Setas',mouse:'Mouse'},c.m,v=>c.m=v));
  btn('Duplicar',()=>add({...c,[X()]:clamp(c[X()]+8,4,96)}));
  btn('Apagar',()=>{snap();layout().splice(layout().indexOf(c),1);sel=null;save();render()});
  btn('Pronto',()=>{sel=null;render()});
 }
 btn('Desfazer',()=>{const h=history_.pop();if(!h)return;store.cur=h[0];store.p[h[0]]=JSON.parse(h[1]);sel=null;save();render()});
}
$('#edit').onclick=()=>{editing=!editing;sel=drag=null;fingers.clear();$('#edit').classList.toggle('on',editing);save();render()};

const MODELS={
 'Tiro (FPS)':[S('wasd',16,66),{type:'track',x:70,y:52,s:180},B('Atirar','mouse_left',90,70,92),B('Mirar','mouse_right',90,34),B('Pular','space',54,84),B('Recarga','r',42,84),B('Usar','e',30,32,52)],
 'Retrô':[...[['▲','up',17,46],['▼','down',17,78],['◀','left',9,62],['▶','right',25,62]].map(([l,k,x,y])=>({...B(l,k,x,y),sq:1})),B('A','z',88,54,80),B('B','x',76,70,80),B('Start','enter',52,86,56)],
 'Slides e vídeo':[B('Voltar','left',25,55,130),B('Avançar','right',75,55,130),B('Play','space',50,55,90),B('Tela cheia','f5',50,84,60)]};
const models=pick({'':'Adicionar modelo pronto…',...Object.fromEntries(Object.keys(MODELS).map(n=>[n,n]))},'',()=>{});
models.onchange=()=>{const n=models.value;if(!n)return;store.p[n]=store.p[n]||JSON.parse(JSON.stringify(MODELS[n]));store.cur=n;models.value='';sel=null;save();render();close()};
$('#profiles').after(models);
render();
