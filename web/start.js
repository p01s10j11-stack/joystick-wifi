// Tela inicial com só dois botões; o resto acontece sozinho
(()=>{
 const view=$('#home .view'),olds=[...view.querySelectorAll('button,a.bigbtn')],by=t=>olds.find(b=>b.textContent==t);
 const test=by('Testar sem PC'),update=by('Atualizar'),web=location.hostname.endsWith('github.io');
 olds.forEach(b=>b.remove());
 const main=el('button','▶ Jogar'),second=el('button',web?'Publicar no GitHub':'Atualizar');
 main.className='bigbtn on';second.className='bigbtn';view.append(main,second);
 const ask=()=>{const ip=(prompt('Endereço do PC (deixe vazio para testar sem PC)',localStorage.pcip||'')??null);if(ip===null)return;
  const clean=ip.trim().replace(/^https?:\/\//,'').replace(/[:/].*$/,'');if(!clean)return test.click();
  if(!/^[\w.-]+$/.test(clean))return alert('Endereço inválido');localStorage.pcip=clean;location.href=`https://${clean}:8765/`};
 let long,held=false;
 main.onpointerdown=()=>{held=false;if(web)long=setTimeout(()=>{held=true;ask()},700)};
 main.onpointerup=main.onpointerleave=()=>clearTimeout(long);
 main.onclick=async()=>{
  if(web){if(held)return;return localStorage.pcip?location.href=`https://${localStorage.pcip}:8765/`:ask()}
  await scan();const found=$$('#list .dev');
  if(found.length==1)found[0].click();else if(found.length)showView(pickView);else if(confirm('Não achei o computador. Abrir o modo de teste?'))test.click()};
 second.onclick=()=>{if(web)return location.href='web/publicar.html';update.click();if(localStorage.pin)c2.querySelector('button').click()};
 // avisa sozinho quando há versão nova
 if(!web&&localStorage.pin)fetch('/update/check',{headers:{'X-PIN':localStorage.pin}}).then(r=>r.ok?r.json():null).then(d=>{if(d?.newer)second.textContent=`Atualizar (nova: ${d.latest})`}).catch(()=>{});
})();
