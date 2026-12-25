// Painel do PC em abas
const M=$('#media');let tab='Som';
const TABS={
 Som:[['Volume −','media_volume_down'],['Mudo','media_volume_mute'],['Volume +','media_volume_up'],['Anterior','media_previous'],['Tocar / pausar','media_play_pause'],['Próxima','media_next'],['Voltar no vídeo','left'],['Avançar no vídeo','right'],['Mixer e saída de som','cmd+ctrl+v'],['Mudo na reunião (Teams)','ctrl+shift+m']],
 Janelas:[['Trocar janela','alt+tab'],['Ver todas','cmd+tab'],['Área de trabalho','cmd+d'],['Encaixar à esquerda','cmd+left'],['Encaixar à direita','cmd+right'],['Maximizar','cmd+up'],['Capturar tela','cmd+shift+s'],['Projetar tela','cmd+p'],['Fechar janela','alt+f4',1]],
 Abrir:[['Navegador','!browser'],['Arquivos','!explorer'],['Calculadora','!calc'],['Bloco de notas','!notepad'],['Gerenciador de tarefas','!taskmgr'],['Configurações','cmd+i']],
 Energia:[['Bloquear','!lock'],['Suspender','!sleep',1],['Reiniciar em 1 min','!restart',1],['Desligar em 1 min','!shutdown',1],['Cancelar desligamento','!cancel']],
 Status:[]};
const tabs=document.createElement('div'),area=document.createElement('div');tabs.className='tabs';tabs.setAttribute('role','tablist');
M.textContent='';M.append(tabs,area);
function show(n){
 tab=n;area.textContent='';area.className=n=='Status'?'card':'tiles';
 [...tabs.children].forEach(b=>b.setAttribute('aria-selected',b.textContent==n));
 if(n=='Status'){['Processador','Memória','Bateria'].forEach(l=>{const d=document.createElement('div'),p=document.createElement('progress'),s=document.createElement('span');d.className='meter';s.textContent=l+': aguardando o PC';p.max=100;p.value=0;d.append(s,p);area.append(d)});return send({t:'stats'})}
 TABS[n].forEach(([text,a,risk])=>{const b=document.createElement('button');b.textContent=text;if(risk)b.className='warn';
  b.onclick=()=>{if(risk&&!confirm(text+'?'))return;navigator.vibrate?.(10);a[0]=='!'?send({t:'sys',a:a.slice(1)}):(key(a,true),key(a,false))};area.append(b)});
}
Object.keys(TABS).forEach(n=>{const b=document.createElement('button');b.textContent=n;b.setAttribute('role','tab');b.onclick=()=>show(n);tabs.append(b)});
window.onstats=d=>{if(tab!='Status')return;[d.cpu,d.ram,d.bat].forEach((v,i)=>{const m=area.children[i],l=['Processador','Memória','Bateria'][i];m.firstChild.textContent=l+': '+(v==null?'sem bateria':Math.round(v)+'%');m.lastChild.value=v||0})};
setInterval(()=>{if(tab=='Status'&&document.body.dataset.page=='3')send({t:'stats'})},2000);
show('Som');
