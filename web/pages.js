// Navegação pelo menu lateral, tema e tamanho do texto
const NAMES=['Controle','Touchpad','Teclado','PC'];
function go(n){
 if(n&&editing)$('#edit').click();
 $$('.c').forEach(e=>e.release?.());
 $$('.page').forEach((p,i)=>p.classList.toggle('cur',i==n));
 $$('nav [data-page]').forEach((b,i)=>b.setAttribute('aria-current',i==n?'page':'false'));
 document.body.dataset.page=n;$('#title').textContent=NAMES[n];
 if(n!=2)$('#type').blur();
}
$$('nav [data-page]').forEach(b=>b.onclick=()=>{close();go(+b.dataset.page)});
const scrim=document.createElement('div');scrim.id='scrim';scrim.onclick=close;$('#menu').after(scrim);
function look(){const r=document.documentElement;r.dataset.theme=store.dark?'dark':'';r.classList.toggle('big',!!store.big);
 $('#theme').textContent=store.dark?'Tema claro':'Tema escuro';$('#big').textContent=store.big?'Texto normal':'Texto grande'}
$('#theme').onclick=()=>{store.dark=!store.dark;save();look()};
$('#big').onclick=()=>{store.big=!store.big;save();look()};
TALL.addEventListener('change',()=>render());
look();go(0);
