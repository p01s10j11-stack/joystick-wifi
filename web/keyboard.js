// Teclado completo na tela
const K=$('#kbd'),phone=document.createElement('div'),board=document.createElement('div');
phone.id='phone';phone.append(...K.children);board.id='board';K.append(board,phone);
const LAYERS={
 nav:['esc tab shift+tab backspace','home up end page_up','left down right page_down','ctrl+a ctrl+c ctrl+v ctrl+x','ctrl+z ctrl+y delete enter'],
 abc:['esc tab left up down right phone','q w e r t y u i o p','a s d f g h j k l ç','shift z x c v b n m backspace','sym ctrl alt cmd , space . enter'],
 sym:['1 2 3 4 5 6 7 8 9 0','@ # $ % & * - + ( )','á é í ó ú â ê ô ã õ','! ? : ; " \' / _ = backspace','abc < > [ ] space \\ enter']};
const LABEL={'shift+tab':'⇤ Tab',home:'Início',end:'Fim',page_up:'Pág ↑',page_down:'Pág ↓',delete:'Del','ctrl+a':'Tudo','ctrl+c':'Copiar','ctrl+v':'Colar','ctrl+x':'Recortar','ctrl+z':'Desfazer','ctrl+y':'Refazer',esc:'Esc',tab:'Tab',left:'←',up:'↑',down:'↓',right:'→',phone:'Ditar',shift:'⇧',backspace:'⌫',sym:'123',abc:'ABC',ctrl:'Ctrl',alt:'Alt',cmd:'Win',space:'Espaço',enter:'⏎'};
const SAY={left:'Seta esquerda',up:'Seta cima',down:'Seta baixo',right:'Seta direita',shift:'Shift',backspace:'Apagar',enter:'Enter',phone:'Usar teclado do celular para ditar ou colar'};
const MODS=['shift','ctrl','alt','cmd'],armed={};let layer='abc',timer,rep;
const stop=()=>{clearTimeout(timer);clearInterval(rep)};
addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
addEventListener('pointerup',stop);addEventListener('pointercancel',stop);
function hit(k){
 navigator.vibrate?.(8);
 if(k=='sym'||k=='abc'){layer=k;return draw()}
 if(k=='phone'){K.classList.add('native');$('#type').focus();return}
 if(MODS.includes(k)){armed[k]=((armed[k]||0)+1)%3;return paint()}
 const on=MODS.filter(m=>armed[m]),named=k.length>1||/[a-z0-9]/.test(k);
 if(!named&&!on.some(m=>m!='shift'))send({t:'text',v:armed.shift?k.toUpperCase():k});
 else{on.forEach(m=>key(m,true));key(k,true);key(k,false);on.forEach(m=>key(m,false))}
 on.forEach(m=>{if(armed[m]==1)armed[m]=0});paint();
}
function paint(){bar.querySelectorAll('[data-layer]').forEach(b=>b.setAttribute('aria-selected',b.dataset.layer==layer));board.querySelectorAll('button').forEach(b=>{const k=b.dataset.key,s=armed[k]||0;
 if(MODS.includes(k)){b.classList.toggle('on',s>0);b.classList.toggle('held',s==2);b.setAttribute('aria-pressed',s>0)}
 if(k.length==1){const t=armed.shift?k.toUpperCase():k;if(b.textContent!=t)b.textContent=t}})}
function draw(){
 board.textContent='';
 LAYERS[layer].forEach(line=>{const row=document.createElement('div');row.className='keys';
  line.split(' ').forEach(k=>{const b=document.createElement('button');b.dataset.key=k;b.textContent=LABEL[k]||k;if(SAY[k])b.ariaLabel=SAY[k];
   if(k=='space')b.className='wide';else if(k=='enter')b.className='mid go';else if(k.length>1)b.className='mid';
   b.onpointerdown=e=>{e.preventDefault();stop();hit(k);
    if(['backspace','left','right','up','down'].includes(k))timer=setTimeout(()=>{let n=0;rep=setInterval(()=>++n>80||!b.isConnected?stop():hit(k),70)},400)};
   b.onpointerleave=b.onlostpointercapture=stop;
   b.onclick=e=>{if(!e.detail)hit(k)}; // leitor de tela
   row.append(b)});
  board.append(row)});
 paint();
}
const backBtn=document.createElement('button');backBtn.textContent='Voltar ao teclado do app';
backBtn.onclick=()=>{K.classList.remove('native');$('#type').blur()};phone.prepend(backBtn);
const bar=document.createElement('div'),mini=document.createElement('div'),body=document.createElement('div');
bar.className='tabs';bar.setAttribute('role','tablist');body.id='kbody';mini.id='mini';mini.textContent='Touchpad';
function tabButton(text,fn){const b=document.createElement('button');b.textContent=text;b.setAttribute('role','tab');b.onclick=fn;bar.append(b);return b}
[['abc','Letras'],['sym','123'],['nav','Navegar']].forEach(([l,n])=>tabButton(n,()=>{layer=l;K.classList.remove('native');draw()}).dataset.layer=l);
const tg=tabButton('Touchpad',()=>{store.mini=store.mini===false;save();showMini()});tg.removeAttribute('role');
const showMini=()=>{const on=store.mini!==false;mini.hidden=!on;tg.setAttribute('aria-pressed',on)};
board.before(bar,body);body.append(mini,board);showMini();draw();
