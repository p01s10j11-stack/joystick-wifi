// Navegador ao vivo, animações, volante que gira e suavidade do mouse
(()=>{
const sheet=makeDiv('sheet');sheet.id='web';document.body.append(sheet);
store.web??=[['YouTube','youtube.com'],['Google','google.com'],['Buscar','ctrl+f'],['Favoritar','ctrl+d'],['Histórico','ctrl+h'],['Downloads','ctrl+j'],['Zoom +','ctrl+='],['Zoom −','ctrl+-'],['Tela cheia','f11']].map(([l,a])=>({l,a}));
let sock=null,url=null,editMode=false;
const isKeys=a=>a.split('+').every(k=>k.length==1||/^(ctrl|shift|alt|cmd|enter|esc|tab|space|backspace|delete|home|end|page_up|page_down|up|down|left|right|f\d\d?|media_\w+)$/.test(k));
function goTo(v){v=v.trim();if(!v)return;tap('ctrl+l');setTimeout(()=>{send({t:'text',v});tap('enter')},120)}
const run=a=>a.startsWith('texto:')?send({t:'text',v:a.slice(6)}):isKeys(a)?tap(a):goTo(a);
const btn=(t,fn,label)=>{const b=el('button',t,fn);if(label)b.ariaLabel=label;return b};
const stop=()=>{sock?.close();sock=null;if(url)URL.revokeObjectURL(url);url=null};
new MutationObserver(()=>{if(!sheet.classList.contains('open'))stop()}).observe(sheet,{attributes:true,attributeFilter:['class']});
function stream(img,msg){stop();const s=sock=new WebSocket(`wss://${location.host}/screen`);let at=0;
 const next=()=>{if(s==sock&&s.readyState==1){at=performance.now();s.send('n')}};
 s.onopen=()=>{s.send(localStorage.pin||'');next()};
 s.onmessage=e=>{if(typeof e.data=='string'){msg.textContent=e.data;return}const u=URL.createObjectURL(e.data);img.onload=()=>{if(url)URL.revokeObjectURL(url);url=u;msg.hidden=true;setTimeout(next,Math.max(0,90-(performance.now()-at)))};img.src=u};
 s.onclose=()=>{if(s==sock){msg.hidden=false;msg.textContent='Sem imagem. Conecte ao PC e abra de novo.'}}}
function screenTouch(box,img){let p,moved,long,right,acc=0;
 const pos=e=>{const r=img.getBoundingClientRect(),k=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight),w=img.naturalWidth*k,h=img.naturalHeight*k,x=(e.clientX-r.x-(r.width-w)/2)/w,y=(e.clientY-r.y-(r.height-h)/2)/h;return x>=0&&x<=1&&y>=0&&y<=1?{x,y}:null};
 box.onpointerdown=e=>{box.setPointerCapture(e.pointerId);p=[e.clientX,e.clientY];moved=right=false;long=setTimeout(()=>{const q=pos(e);if(!moved&&q){right=true;send({t:'abs',...q});tap('mouse_right');navigator.vibrate?.(30)}},500)};
 box.onpointermove=e=>{if(!p)return;const dy=e.clientY-p[1];if(!moved&&Math.hypot(e.clientX-p[0],dy)<10)return;moved=true;acc+=dy;p=[e.clientX,e.clientY];const n=Math.trunc(acc/24);if(n){acc-=n*24;send({t:'s',y:n})}};
 box.onpointerup=e=>{clearTimeout(long);const q=p&&!moved&&!right&&pos(e);if(q){send({t:'abs',...q});setTimeout(()=>tap('mouse_left'),20)}p=null};box.onpointercancel=()=>{clearTimeout(long);p=null}}
function openWeb(){close();sheet.textContent='';editMode=false;
 const nav=makeDiv('wnav'),adr=document.createElement('input');adr.placeholder='Pesquisar ou digitar endereço';adr.enterKeyHint='go';adr.onkeydown=e=>{if(e.key=='Enter'){goTo(adr.value);adr.blur()}};
 nav.append(btn('‹',()=>tap('alt+left'),'Voltar'),btn('›',()=>tap('alt+right'),'Avançar'),btn('⟳',()=>tap('f5'),'Recarregar'),adr,btn('✕',close,'Fechar'));
 const tabs_=makeDiv('wnav');[['+ Aba','ctrl+t'],['‹ Aba','ctrl+shift+tab'],['Aba ›','ctrl+tab'],['Fechar aba','ctrl+w'],['Reabrir','ctrl+shift+t']].forEach(([t,k])=>tabs_.append(btn(t,()=>tap(k))));
 const box=makeDiv('wscreen'),img=new Image(),msg=makeDiv('wmsg','Carregando a tela do PC…');img.alt='Tela do PC';box.append(img,msg);screenTouch(box,img);
 const dock=makeDiv('wnav'),form=makeDiv('wform');
 const paint=()=>{dock.textContent='';form.textContent='';
  store.web.forEach((s,i)=>dock.append(btn(s.l,()=>editMode?edit(i):run(s.a))));
  if(editMode)dock.append(btn('+ Novo',()=>{store.web.push({l:'Novo',a:'google.com'});save();paint();edit(store.web.length-1)}));
  const t=btn(editMode?'Concluir':'✎ Editar',()=>{editMode=!editMode;paint()});t.className=editMode?'on':'';dock.append(t)};
 const edit=i=>{form.textContent='';const s=store.web[i];[['l','Nome'],['a','Site, atalho (ctrl+t) ou texto:…']].forEach(([k,h])=>{const f=document.createElement('input');f.value=s[k];f.placeholder=f.ariaLabel=h;f.autocapitalize='none';f.oninput=()=>{s[k]=f.value;save()};f.onchange=()=>{dock.children[i].textContent=s.l};form.append(f)});
  form.append(btn('Apagar',()=>{store.web.splice(i,1);save();paint()}))};
 paint();sheet.append(nav,tabs_,box,form,dock);sheet.classList.add('open');stream(img,msg)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&sheet.classList.contains('open'))close()});
studio.addEventListener('click',e=>{const t=e.target.closest('.tile');if(t?.querySelector(':scope>b')?.textContent=='Navegador'){e.stopPropagation();openWeb()}},true);
const b=el('button','🌐 Navegador ao vivo',openWeb);b.className='bigbtn';open_.after(b);
// ondas ao tocar
addEventListener('pointerdown',e=>{if(store.anim===false||!e.target.closest('.c,button,.wscreen'))return;const r=makeDiv('ripple');r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';document.body.append(r);setTimeout(()=>r.remove(),450)},true);
// volante: gira junto com o dedo
addEventListener('pointermove',e=>{const w=e.target.closest?.('.c.axis.h');if(!w||editing||!w.classList.contains('on'))return;const r=w.getBoundingClientRect();w.firstChild.style.rotate=clamp((e.clientX-r.x)/r.width*2-1,-1,1)*110+'deg'});
addEventListener('pointerup',()=>$$('.c.axis.h>i').forEach(i=>i.style.rotate=''));
const sets=settings;settings=g=>{sets(g);const c=fxBox(g,'Mouse e animações'),lb=el('small',''),r=document.createElement('input'),text=()=>lb.textContent='Suavidade do mouse: '+(store.smooth?store.smooth:'0 (menor atraso)');
 r.type='range';r.min=0;r.max=10;r.value=store.smooth||0;r.ariaLabel='Suavidade do mouse';r.oninput=()=>{store.smooth=+r.value;save();text()};text();c.append(lb,r);
 toggle(c,'Animações',store.anim!==false,()=>{store.anim=store.anim===false;document.body.classList.toggle('still',!store.anim)})};
document.body.classList.toggle('still',store.anim===false);
})();
