// Tela inicial e atualizações
const H=$('#home');
const logo='<svg class="logo" viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="6"/><path d="M7 9.500v5M4.500 12h5"/><circle cx="15.500" cy="13.500" r="1"/><circle cx="18" cy="10.500" r="1"/></svg>';
const start=div('view'),pickView=div('view'),upd=div('view');
start.innerHTML=logo+'<h1>Joystick WiFi</h1>';
const showView=v=>{[start,pickView,upd].forEach(x=>x.hidden=x!=v)};
const big=(text,fn,cls='')=>{const b=el('button',text,fn);b.className='bigbtn '+cls;return b};
pickView.append(...[...H.children].filter(n=>!n.matches('.x')),big('Voltar',()=>showView(start)));
H.textContent='';H.append(start,pickView,upd);
start.append(big('Acessar',async()=>{await scan();const d=$$('#list .dev');d.length==1?d[0].click():showView(pickView)},'on'),big('Atualizar',()=>showView(upd)));

const pin=()=>localStorage.pin||(localStorage.pin=location.hash.slice(1)||prompt('PIN mostrado no PC')||'');
async function call(url,body,status){
 status.textContent='Aguarde. Se for instalar, confirme na tela do PC.';
 try{const r=await fetch(url,{method:body===undefined?'GET':'POST',headers:{'X-PIN':pin()},body}),d=await r.json();
  if(r.status==403)delete localStorage.pin;if(!r.ok)throw Error(d.error);
  if(d.installed){status.textContent='Instalado. O PC está reiniciando…';setTimeout(()=>location.reload(),15000)}return d}
 catch(e){status.textContent=e.message}
}
const updCard=(title,text)=>{const c=div('card');c.append(el('h3',title),el('p',text));upd.append(c);return c};
const c1=updCard('Enviar o zip do app','Escolha o arquivo joystick-wifi.zip salvo no celular.'),file=document.createElement('input'),s1=el('p','');
file.type='file';file.accept='.zip';file.ariaLabel='Arquivo zip';s1.setAttribute('role','status');
file.onchange=()=>{if(file.files[0])call('/update',file.files[0],s1);file.value=''};c1.append(file,s1);
const c2=updCard('Buscar atualização','Procura uma versão nova no GitHub do projeto.'),s2=el('p',''),go2=big('Instalar versão nova',()=>call('/update/github','',s2),'on');
s2.setAttribute('role','status');go2.hidden=true;
c2.append(big('Buscar agora',async()=>{go2.hidden=true;const d=await call('/update/check',undefined,s2);if(!d)return;
 s2.textContent=d.newer?`Versão ${d.latest} disponível. A sua é ${d.current}.`:`Você já está na versão ${d.current}.`;go2.hidden=!d.newer}),s2,go2);
const pub=el('a','Publicar no GitHub');pub.href='/web/publicar.html';pub.className='pub';if(location.hostname.endsWith('github.io'))pub.href='web/publicar.html';upd.append(pub);
upd.append(big('Voltar',()=>showView(start)));
$('#devs').onclick=$('#status').onclick=()=>{open('home');showView(pickView);scan()};
showView(start);
