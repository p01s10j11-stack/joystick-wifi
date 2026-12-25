// Abertura, tela inicial, tema único e editor simples
(()=>{
Object.assign(ICON,{home:'M3 11l9-8 9 8M5 10v10h14V10',play:'M7 4l13 8-13 8z',sync:'M20 11a8 8 0 10-2 7M20 4v7h-7'});
// um só tema, escolhido pela pessoa
SKINS.escuro='Escuro';
if(!store.theme){store.theme=store.skin?.[store.cur]||(store.dark?'escuro':'padrao')}store.dark=false;save();look();dress();
chips.remove();$('#theme').remove();
// tela inicial: logo e título em cima, ações lado a lado
window.stayHome=true;
const view=$('#home .view'),[play,update]=[...view.children].filter(n=>n.matches('button')),grid=makeDiv('homegrid');
const face=(b,icon,text)=>{b.className='homecard';b.innerHTML=svg(icon)+'<span></span>';b.lastChild.textContent=text;grid.append(b)};
const studioAt=s=>{openStudio();$(`#studio .tabs [data-s=${s}]`).click()};
const go_=play.onclick;play.onclick=e=>{window.stayHome=false;return go_(e)};
face(play,'play','Jogar');face(el('button','',()=>studioAt('jogos')),'game','Controles');face(el('button','',()=>studioAt('ajustes')),'hand','Ajustes');face(update,'sync',update.textContent.startsWith('Publicar')?'Publicar':'Atualizar');
view.append(grid);
const home=el('button','',()=>{releaseAll();if(editing)$('#edit').click();open('home');showView(start)});home.className='ico';home.ariaLabel='Início';home.innerHTML=svg('home');$('.top').prepend(home);
setTimeout(()=>$('#splash').remove(),1500);
// editor: só o essencial; o resto fica em "Opções"
let more=false,last;
const full=inspector;
inspector=()=>{full();if(!editing)return;if(sel!==last){more=false;last=sel}
 const extra=[...panel.children].filter(n=>n.matches('select,input:not([type=range])')||n.textContent=='Trazer p/ frente'||n.nodeType==3);
 const texts=[...panel.childNodes].filter(n=>n.nodeType==3);panel.textContent='';
 const bar=makeDiv('ebar'),btn=(t,f,cls='')=>{const b=el('button',t,f);b.className=cls;bar.append(b)};
 const size=d=>{snap();sel.s=clamp(sel.s+d,40,320);save();render()};
 if(!sel)btn('+ Adicionar',()=>studioAt('tipos'));
 else{btn('−',()=>size(-12));btn('+',()=>size(12));
  btn('Copiar',()=>add({...JSON.parse(JSON.stringify(sel)),[X()]:clamp(sel[X()]+8,4,96)}));
  btn('Apagar',()=>{snap();layout().splice(layout().indexOf(sel),1);sel=null;save();render()});
  btn('Opções',()=>{more=!more;render()},more?'on':'')}
 btn('Desfazer',()=>{const h=history_.pop();if(!h)return;store.cur=h[0];store.p[h[0]]=JSON.parse(h[1]);sel=null;save();render()});
 btn('Concluir',()=>$('#edit').click(),'on');
 if(sel&&more){const box=makeDiv('eopts');box.append(...texts.length?[...extra,...texts]:extra);panel.append(box)}
 panel.append(bar)};
render();
})();
// escuro à vista, sem cópias antigas na lista e Battlefield 4 de volta
(()=>{
const others={...SKINS};Object.keys(SKINS).forEach(k=>delete SKINS[k]);Object.assign(SKINS,{padrao:others.padrao,escuro:'Escuro'},others);
const settings0=settings;settings=g=>{settings0(g);const c=fxBox(g,'Aparência');toggle(c,'Tema escuro',store.theme=='escuro',()=>{store.theme=store.theme=='escuro'?'padrao':'escuro';dress()})};
// cópias antigas saem da lista, mas continuam guardadas
store.backup=store.backup||{};
Object.keys(store.p).filter(n=>/\(antigo\)/.test(n)).forEach(n=>{store.backup[n]=store.p[n];delete store.p[n]});
[...document.querySelectorAll('button')].filter(b=>b.textContent=='Restaurar controles antigos').forEach(b=>b.remove());

const N='Battlefield 4';
LV_EASY[N]=()=>[jog(240,'shift'),camz('mouse_left','mouse_left'),P('Atirar','mouse_left',90,52,140),P('Pular','space',90,83,100),two('Recarga','r','e',75,82,100),P('Mirar','mouse_right',90,20,90,'lock'),SWIPE('Armas','1 2 3 4',56,86,110),menuH('Agachar:c Deitar:z Faca:f Granada:g Marcar:q',34),menuH('Mapa:m Placar:tab Modo_tiro:v Sair:esc',66)];
const normal=()=>[jog(210,'shift'),camz('mouse_left','mouse_left'),P('Atirar','mouse_left',91,50,110),P('Mirar','mouse_right',91,20,76,'lock'),P('Pular','space',91,82,90),two('Recarga','r','e',78,66,70),two('Agachar','c','z',78,86,70),SWIPE('Armas','1 2 3 4',54,86,90),P('Granada','g',31,86,66),P('Faca','f',43,86,66),P('Marcar','q',78,42,66),menuH('Mapa:m Placar:tab Modo_tiro:v Sair:esc')];
LV_OLD[N]=normal;LV_EXTRA[N]='1:1 2:2 3:3 4:4 Modo:v Mapa:m Placar:tab Usar:e Esc:esc';
GAMES[N]=['Atirar, marcar, armas e veículos',normal];
RULES.forEach(r=>{if(r[0].test('battlefield'))r[1]=N});
if(!GAMES[store.cur]&&!store.p[store.cur])store.cur='Minecraft';
save();render();
})();
// as cópias "(fácil)" antigas repetiam cada jogo: os níveis já ficam dentro dele
(()=>{
const old=n=>n.endsWith(' (fácil)');
Object.keys(GAMES).filter(old).forEach(n=>delete GAMES[n]);
store.backup=store.backup||{};
Object.keys(store.p).filter(old).forEach(n=>{store.backup[n]=store.p[n];delete store.p[n]});
if(old(store.cur))store.cur=store.cur.replace(' (fácil)','');
store.p[store.cur]??=(GAMES[store.cur]||GAMES.Minecraft)[1]();
save();render();
})();
