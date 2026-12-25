// Fácil e Normal com o melhor tipo de botão para cada função
const named=(make,x,y,s,list)=>{const p=list.split(' ').map(t=>t.split(':'));return{...make('Menu',p.map(a=>a[1]).join(' '),x,y,s),names:p.map(a=>a[0].replace('_',' '))}};
const menuH=(list,x=50,y=12,s=86)=>named(HOLD,x,y,s,list),two=(l,k,k2,x,y,s)=>({type:'dual',l,k,k2,x,y,s});
const jog=(s,run)=>({type:'stick',m:'wasd',x:15,y:66,s,sprint:run}),camz=(a,b,h='Toque ou segure')=>ZONE(a,b,h);
const car=s=>[AXIS('Volante','h','a','d',20,67,s),P('Acelerar','w',90,62,140),P('Freio','s',73,80,115)];
const pad4=s=>({type:'stick',m:'arrows',dpad:1,x:18,y:62,s});
// Fácil: poucos botões grandes; o resto fica em deslizar e segurar
Object.assign(LV_EASY,{
'Minecraft':()=>[jog(240,'ctrl'),camz('mouse_right','mouse_left','Toque: colocar. Segure: quebrar'),P('Pular','space',90,80,130),P('Atacar','mouse_left',90,44,130),SWIPE('Itens','1 2 3 4 5 6 7 8 9',56,86,110),menuH('Inventário:e Agachar:shift Soltar:q Chat:t Visão:f5 Sair:esc')],
'Roblox':()=>[jog(240),{...camz('mouse_left','e','Toque: clicar. Arraste: câmera'),btn:'mouse_right'},P('Pular','space',90,76,150),SWIPE('Itens','1 2 3',56,86,110),menuH('Ação:e F:f Trava:shift Menu:esc')],
'Tiro (FPS)':()=>[jog(240,'shift'),camz('mouse_left','mouse_left'),P('Atirar','mouse_left',90,52,140),P('Pular','space',90,83,100),two('Recarga','r','e',75,82,100),P('Mirar','mouse_right',90,20,90,'lock'),ALT('Arma','1','2',56,86,100),menuH('Agachar:c Deitar:z Faca:f Granada:g Marcar:q Placar:tab Mapa:m Sair:esc')],
'GTA V':()=>[jog(240,'shift'),camz('mouse_left','mouse_left'),P('Atirar','mouse_left',90,52,140),P('Pular','space',90,83,100),two('Veículo','f','q',74,82,100),P('Mirar','mouse_right',90,20,90,'lock'),menuH('Armas:tab Recarga:r Agir:e Furtivo:ctrl',38),menuH('Celular:up Mapa:p Câmera:v Sair:esc',62)],
'GTA San Andreas':()=>[jog(240,'space'),camz('mouse_left','mouse_left'),P('Atacar','mouse_left',90,52,140),P('Pular','shift',90,83,100),two('Veículo','f','c',74,82,100),P('Mirar','mouse_right',90,20,90,'lock'),ALT('Arma','q','e',56,86,100),menuH('Buzina:h Sim:y Não:n Câmera:v Sair:esc')],
'Corrida':()=>[...car(300),P('Freio de mão','space',74,40,90),menuH('Câmera:c Nitro:shift Reiniciar:r Sair:esc')],
'Caminhão':()=>[...car(290),two('Buzina','h','n',74,42,90),P('Freio de mão','space',57,84,80),menuH('Motor:e Faróis:l Alerta:f Limpador:p Seta_◀:[ Seta_▶:]',38),menuH('Cruzeiro:c Reboque:t Mapa:m Câmera:1 Cabine:2',62)],
'Retrô':()=>[pad4(260),P('A','z',89,54,140),P('B','x',73,78,120),ALT('X / Y','a','s',90,20,90),menuH('Start:enter Select:backspace L:q R:w')]});
// Normal: funções de uso constante com botão próprio
const LN={
'Minecraft':()=>[jog(220,'ctrl'),camz('mouse_right','mouse_left','Toque: colocar. Segure: quebrar'),P('Atacar','mouse_left',91,50,110),P('Pular','space',91,82,100),P('Agachar','shift',31,86,72,'lock'),SWIPE('Itens','1 2 3 4 5 6 7 8 9',54,86,100),two('Inventário','e','q',76,84,72),menuH('Chat:t Visão:f5 Soltar:q Sair:esc')],
'Roblox':()=>[jog(220),{...camz('mouse_left','e','Toque: clicar. Arraste: câmera'),btn:'mouse_right'},P('Pular','space',91,76,120),two('Ação','e','f',77,84,80),P('Trava','shift',91,42,76,'lock'),SWIPE('Itens','1 2 3 4',54,86,100),menuH('Chat:/ Recarga:r Menu:esc')],
'Tiro (FPS)':()=>[jog(210,'shift'),camz('mouse_left','mouse_left'),P('Atirar','mouse_left',91,50,110),P('Mirar','mouse_right',91,20,76,'lock'),P('Pular','space',91,82,90),two('Recarga','r','e',78,66,70),two('Agachar','c','z',78,86,70),ALT('Arma','1','2',56,86,80),two('Granada','g','f',32,86,70),menuH('Marcar:q Placar:tab Mapa:m Sair:esc')],
'GTA V':()=>[jog(210,'shift'),camz('mouse_left','mouse_left'),P('Atirar','mouse_left',91,50,110),P('Mirar','mouse_right',91,20,76,'lock'),P('Pular','space',91,82,90),two('Veículo','f','q',78,86,74),two('Recarga','r','e',78,64,70),P('Furtivo','ctrl',31,86,66,'lock'),two('Armas','tab','up',56,86,80),menuH('Mapa:p Câmera:v Celular:up Sair:esc')],
'GTA San Andreas':()=>[jog(210,'space'),camz('mouse_left','mouse_left'),P('Atacar','mouse_left',91,50,110),P('Mirar','mouse_right',91,20,76,'lock'),P('Pular','shift',91,82,90),two('Veículo','f','c',78,86,74),ALT('Arma','q','e',56,86,80),P('Buzina','h',31,86,66),menuH('Sim:y Não:n Câmera:v Sair:esc')],
'Corrida':()=>[...car(270),P('Freio de mão','space',74,46,80),P('Nitro','shift',91,26,80),ALT('Marcha','e','q',57,84,80),menuH('Câmera:c Reiniciar:r Sair:esc')],
'Caminhão':()=>[...car(260),two('Buzina','h','n',74,46,76),P('Freio de mão','space',91,24,76),P('Motor','e',33,30,62),ALT('Seta','[',']',57,84,80),two('Faróis','l','f',43,84,70),menuH('Limpador:p Cruzeiro:c Reboque:t',38),menuH('Mapa:m Câmera:1 Cabine:2',62)],
'Retrô':()=>[pad4(230),P('A','z',90,54,100),P('B','x',76,72,100),P('X','a',76,40,80),P('Y','s',63,56,80),P('L','q',24,14,66),P('R','w',76,14,66),two('Start','enter','backspace',52,86,70)]};
const LV_OLD={};Object.keys(LN).forEach(n=>{LV_OLD[n]=GAMES[n][1];GAMES[n][1]=LN[n]});
hard=n=>n=='Tiro (FPS)'?GAMES['Completo'][1]():n=='Corrida'?GAMES['Corrida completa'][1]():
 [...LV_OLD[n](),...LV_EXTRA[n].split(' ').map((t,i)=>{const[l,k]=t.split(':');return P(l,k,30+(i%5)*10,10+Math.floor(i/5)*17,56)})];
GAMES['Bed Wars'][1]=()=>[jog(220,'ctrl'),camz('mouse_right','mouse_left','Toque: bloco. Segure: quebrar'),P('Atacar','mouse_left',91,52,120),P('Pular','space',91,83,96),P('Agachar','shift',31,86,88,'lock'),SWIPE('Itens','1 2 3 4 5 6 7 8 9',52,86,100),two('Inventário','e','q',77,84,72),menuH('Soltar:q Chat:t Visão:f5 Placar:tab Sair:esc')];
// aplica nos controles já salvos, guardando os anteriores
if(!(store.ui>=7)){store.backup=store.backup||{};const put=(n,make)=>{if(store.p[n]){store.backup[n+' v6']=store.p[n];store.p[n]=make()}};
 Object.keys(LN).forEach(n=>{put(n,LN[n]);put(n+' (Fácil)',LV_EASY[n])});put('Bed Wars',GAMES['Bed Wars'][1]);
 Object.entries(store.backup).forEach(([n,l])=>{if(n.endsWith(' v6')){store.p[n.replace(' v6',' (antigo)')]=l;delete store.backup[n]}});store.ui=7;sel=null;save()}
render();
