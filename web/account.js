// Modo de teste (sem PC) e conta local com senha
const toast=div('toast');toast.hidden=true;toast.setAttribute('role','status');document.body.append(toast);
let hide,fakeVol=50;
window.fakePC=o=>{
 if(o.t=='ping')return;
 if(o.t=='audio'||o.t=='vol'||o.t=='out'){fakeVol=o.t=='vol'?o.v:fakeVol;if(o.t!='vol')setTimeout(()=>window.onmsg({t:'audio',v:fakeVol,outs:[{id:'a',name:'Alto-falantes (teste)',on:o.id!='b'},{id:'b',name:'Fone (teste)',on:o.id=='b'}]}))}
 if(o.t=='stats')return setTimeout(()=>window.onstats({cpu:23,ram:48,bat:80}));
 if(o.t=='win')return;
 const msg={k:()=>(o.d?'Pressionou ':'Soltou ')+o.k,m:()=>`Mouse ${o.x}, ${o.y}`,s:()=>'Rolagem '+(o.y>0?'para cima':'para baixo'),text:()=>'Texto: '+o.v,edit:()=>`Texto: apagou ${o.del}, escreveu “${o.ins}”`,vol:()=>'Volume '+o.v+'%',sys:()=>'Comando do PC: '+o.a}[o.t];
 if(msg){toast.textContent='Teste: '+msg();toast.hidden=false;clearTimeout(hide);hide=setTimeout(()=>toast.hidden=true,1500)}};
start.children[2].after(big('Testar sem PC',()=>{window.demo=true;if(ws){ws.onclose=null;ws.close()}clearTimeout(retry);$('#status').textContent='modo de teste';close();go(0)}));

const read=()=>{try{return JSON.parse(localStorage.user)}catch{return null}};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function hash(pass,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:150000},k,256))}
const wipe=()=>{if(!confirm('Apagar conta, controles salvos e PIN deste celular? Não dá para desfazer.'))return;localStorage.clear();location.reload()};
const locker=div('');locker.id='lock';locker.hidden=true;document.body.append(locker);
function field(label,type){const i=document.createElement('input');i.type=type;i.placeholder=label;i.ariaLabel=label;i.className='bigbtn';if(type=='password'){i.inputMode='numeric';i.maxLength=12}return i}
function ask(mode){
 const u=read(),box=div('view'),msg=el('p','');msg.setAttribute('role','alert');locker.textContent='';locker.hidden=false;locker.append(box);
 const name=field('Seu nome','text'),pass=field('Senha (mínimo 4 números)','password');
 box.append(el('h1',mode=='new'?'Criar conta':'Olá, '+u.name));if(mode=='new')box.append(name);box.append(pass,msg);
 let tries=0;
 const ok=big(mode=='new'?'Salvar conta':'Entrar',async()=>{
  if(mode=='new'){if(!name.value.trim()||pass.value.length<4)return msg.textContent='Informe o nome e ao menos 4 números.';
   const salt=hex(crypto.getRandomValues(new Uint8Array(16)));localStorage.user=JSON.stringify({name:name.value.trim(),salt,hash:await hash(pass.value,salt)});locker.hidden=true;account()}
  else{ok.disabled=true;if(await hash(pass.value,u.salt)==u.hash)locker.hidden=true;else{msg.textContent='Senha incorreta.';await new Promise(r=>setTimeout(r,Math.min(++tries*1000,30000)))}ok.disabled=false}},'on');
 box.append(ok,mode=='new'?big('Agora não',()=>locker.hidden=true):big('Esqueci a senha: apagar tudo',wipe));
}
const acc=div('card');$('#big').closest('.row').after(acc);
function account(){const u=read();acc.textContent='';acc.append(el('h3','Minha conta'),el('p',u?u.name+', protegida por senha':'Sem conta neste celular'));
 const add=(t,f)=>{const b=big(t,f);acc.append(b)};
 if(u){add('Bloquear agora',()=>{close();ask('unlock')});add('Sair e criar outra conta',wipe)}else add('Criar conta',()=>{close();ask('new')});
 add('Apagar todos os dados',wipe)}
account();if(read())ask('unlock');
let left=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)left=Date.now();else if(left&&read()&&Date.now()-left>120000)location.reload()});
