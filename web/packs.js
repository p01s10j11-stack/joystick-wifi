// Pacotes (um por jogo), pedal/volante e botão toque + segurar
const P=(l,k,x,y,s=72,mode)=>({type:'btn',l,k,x,y,s,mode}),
 MENU=(l,x,y,t)=>({type:'radial',l,x,y,s:70,items:t.split(' ').map(i=>{const[l,k]=i.split(':');return{l:l.replace('_',' '),k}})}),
 DUAL=(l,k,k2,x,y,s=72)=>({type:'dual',l,k,k2,x,y,s}),AXIS=(l,dir,neg,pos,x,y,s=190)=>({type:'axis',l,dir,neg,pos,x,y,s}),
 MOVE=sprint=>({type:'stick',m:'wasd',x:15,y:66,s:180,sprint}),LOOK=()=>({type:'track',x:65,y:50,s:160});
const GAMES={
 'Minecraft':['Andar, quebrar e construir',()=>[MOVE('ctrl'),LOOK(),P('Pular','space',91,70,90),P('Atacar','mouse_left',91,40),P('Usar','mouse_right',78,82),P('Agachar','shift',32,84,64,'lock'),MENU('Itens',50,86,'1:1 2:2 3:3 4:4 5:5 6:6 7:7 8:8 9:9'),MENU('Mais',50,16,'Inventário:e Soltar:q Chat:t Visão:f5 Esc:esc')]],
 'Roblox':['Andar, pular e câmera',()=>[MOVE(),{...LOOK(),btn:'mouse_right'},P('Pular','space',91,68,90),P('Clique','mouse_left',91,38),DUAL('Ação','e','f',78,82),MENU('Mais',50,16,'1:1 2:2 3:3 Trava:shift Menu:esc')]],
 'Tiro (FPS)':['Mira, tiro e armas',()=>[MOVE('shift'),LOOK(),P('Atirar','mouse_left',91,64,90),P('Mirar','mouse_right',91,34,70,'lock'),P('Pular','space',78,84),DUAL('Recarga','r','e',78,18),DUAL('Agachar','c','z',33,85),MENU('Armas',52,86,'1:1 2:2 Faca:f Granada:g Marcar:q'),MENU('Mais',50,16,'Placar:tab Mapa:m Esc:esc')]],
 'GTA V':['A pé e no carro',()=>[MOVE('shift'),LOOK(),P('Atirar','mouse_left',91,62,90),P('Mirar','mouse_right',91,32),P('Pular','space',78,84),DUAL('Veículo','f','q',33,84),MENU('Armas',52,86,'Roda:tab Recarga:r Agir:e Furtivo:ctrl'),MENU('Mais',50,16,'Celular:up Mapa:p Câmera:v Esc:esc')]],
 'GTA San Andreas':['A pé e no carro',()=>[MOVE('space'),LOOK(),P('Atacar','mouse_left',91,62,90),P('Mirar','mouse_right',91,32),P('Pular','shift',78,84),DUAL('Veículo','f','c',33,84),MENU('Mais',50,16,'Arma_◀:q Arma_▶:e Buzina:h Sim:y Não:n Câmera:v Esc:esc')]],
 'Corrida':['Volante de um lado, pedal do outro',()=>[AXIS('Volante','h','a','d',20,68,230),AXIS('Pedal','v','s','w',89,56,230),P('Mão','space',72,82),MENU('Mais',50,16,'Câmera:c Reiniciar:r Esc:esc')]],
 'Caminhão':['Euro Truck: dirigir e painel',()=>[AXIS('Volante','h','a','d',20,68,230),AXIS('Pedal','v','s','w',89,56,230),DUAL('Buzina','h','n',72,44),P('Mão','space',72,82),MENU('Painel',42,16,'Motor:e Faróis:l Seta_◀:[ Seta_▶:] Alerta:f Limpador:p'),MENU('Mais',58,16,'Cruzeiro:c Reboque:t Mapa:m Câmera:1 Cabine:2')]],
 'Retrô':['Cruz e dois botões',()=>[{type:'stick',m:'arrows',dpad:1,x:17,y:62,s:220},P('A','z',89,54,90),P('B','x',76,72,90),P('Start','enter',52,86,64)]],
 'Navegador':['Rolar, clicar e abas',()=>[{type:'track',x:40,y:58,s:240},P('Clique','mouse_left',80,68,100),AXIS('Rolar','v','wheel_down','wheel_up',93,52,200),DUAL('Voltar','alt+left','alt+right',12,18),MENU('Abas',50,16,'Nova:ctrl+t Fechar:ctrl+w Recarregar:f5 Direito:mouse_right')]],
 'Vídeo e slides':['Três botões grandes',()=>[P('Voltar','left',22,55,150),P('Play','space',50,55,110),P('Avançar','right',78,55,150),MENU('Mais',50,18,'Tela_cheia:f Apresentar:f5 Sair:esc')]]};
const bind1=bind;
bind=(e,c)=>{
 if(c.type!='axis'&&c.type!='dual')return bind1(e,c);
 let id=null,held=null,wait,loop;
 const hold=k=>{if(k==held)return;clearInterval(loop);if(held&&!held.startsWith('wheel'))key(held,false);held=k;if(!k)return;
  if(k.startsWith('wheel')){tap(k);loop=setInterval(()=>tap(k),110)}else key(k,true)};
 const end=()=>{clearTimeout(wait);wait=null;hold(null);id=null;e.classList.remove('on');if(c.type=='axis')e.firstChild.style.translate=''};
 const slide=ev=>{const r=e.getBoundingClientRect(),h=c.dir=='h',v=clamp(h?(ev.clientX-r.x)/r.width*2-1:1-(ev.clientY-r.y)/r.height*2,-1,1);
  e.firstChild.style.translate=h?`${v*r.width*.3}px 0`:`0 ${-v*r.height*.3}px`;hold(v>.25?c.pos:v<-.25?c.neg:null)};
 e.release=end;
 e.onpointerdown=ev=>{ev.stopPropagation();e.setPointerCapture(ev.pointerId);if(editing)return editDown(ev,c,e);
  id=ev.pointerId;e.classList.add('on');navigator.vibrate?.(8);
  if(c.type=='axis')slide(ev);else wait=setTimeout(()=>{wait=null;hold(c.k2);navigator.vibrate?.(30)},350)};
 e.onpointermove=ev=>{if(ev.pointerId==id&&c.type=='axis')slide(ev)};
 e.onpointerup=e.onlostpointercapture=e.onpointercancel=ev=>{if(id===null)return;if(wait&&ev.type=='pointerup')tap(c.k);end()};
};
const size0=sizeOf;
sizeOf=(c,e)=>{size0(c,e);if(c.type=='axis')e.style[c.dir=='h'?'height':'width']=`min(${c.s*.45}px,${c.s*.45/4}vmin)`};
const render1=render;
render=()=>{render1();layout().forEach((c,i)=>{if(c.type!='axis')return;const e=$('#pad').children[i],grip=e.querySelector('.grip');e.classList.add(c.dir);e.innerHTML='<i></i><small></small>';e.lastChild.textContent=c.l;if(grip)e.append(grip)})};
const inspector1=inspector;
inspector=()=>{inspector1();if(!editing)return;
 if(!sel)[['+ Pedal',AXIS('Pedal','v','s','w',85,55)],['+ Volante',AXIS('Volante','h','a','d',20,70)],['+ Toque/segurar',DUAL('Ação','e','f',60,60)]].forEach(([t,c])=>panel.prepend(el('button',t,()=>add({...c}))));
 else if(sel.type=='dual'){const c=sel;panel.prepend('Toque',pick(KEYS,c.k,v=>c.k=v),'Segurar',pick(KEYS,c.k2,v=>c.k2=v))}};
Object.entries(GAMES).forEach(([n,[info,make]])=>{const b=el('button',n,()=>{store.p[n]=store.p[n]||make();store.cur=n;sel=null;save();go(0);render();close()});b.append(el('small',info));shop.lastChild.append(b)});
RULES.splice(0,RULES.length,[/minecraft/i,'Minecraft'],[/roblox/i,'Roblox'],[/battlefield/i,'Tiro (FPS)'],[/san andreas/i,'GTA San Andreas'],[/grand theft auto v|gta ?v/i,'GTA V'],[/euro truck/i,'Caminhão'],[/chrome|edge|firefox/i,'Navegador']);
// troca os pacotes repetidos pelos novos; os antigos ficam guardados
if(store.fresh){store.p.Minecraft=GAMES.Minecraft[1]();delete store.fresh;store.ui=3;save()}
if(store.ui!=3){const OLD=['Minecraft','Minecraft Java','Minecraft Java+','Navegar','Navegador','Corrida','Euro Truck 2','Battlefield 4','Tiro (FPS)','Aventura 3D','Roblox','GTA V','GTA San Andreas','Retrô','Slides e vídeo'];
 store.backup={};Object.keys(store.p).forEach(n=>{if(OLD.includes(n.replace(' (antigo)',''))){store.backup[n]=store.p[n];delete store.p[n]}});
 store.p.Minecraft=GAMES.Minecraft[1]();if(!store.p[store.cur])store.cur='Minecraft';store.ui=3;save()}
if(Object.keys(store.backup||{}).length)$('#profiles').after(el('button','Restaurar controles antigos',function(){Object.entries(store.backup).forEach(([n,l])=>store.p[n+' (antigo)']=l);store.backup={};save();menu();this.remove()}));
render();
