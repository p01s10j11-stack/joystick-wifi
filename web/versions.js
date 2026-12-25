// Cada pacote em duas versões: Fácil (poucos botões grandes) e Completo
const EASY=' (fácil)';
function easy(list){
 const moves=list.filter(c=>c.zone||c.type=='track'||c.type=='stick'||c.type=='axis');
 const btns=list.filter(c=>c.type=='btn'||c.type=='dual');
 if(!list.some(c=>c.zone||(c.type=='stick'&&!c.dpad)||c.dir=='h'))return [...moves,...btns];
 const driving=list.some(c=>c.dir=='h');
 const main=[btns.find(c=>c.look),btns.find(c=>c.k=='space')].filter(Boolean);
 if(!main.length&&btns[0])main.push(btns[0]);
 const bridge=btns.find(c=>c.mode=='lock'&&c.k=='shift');
 const all=[...btns.filter(c=>!main.includes(c)&&c!=bridge),...list.filter(c=>c.type=='radial').flatMap(c=>c.items)];
 const uniq=a=>a.filter((c,i)=>a.findIndex(d=>d.k==c.k)==i).map(({l,k})=>({l,k}));
 const items=uniq(all.filter(c=>/^\d$/.test(c.k))).slice(0,5),rest=uniq(all.filter(c=>!/^\d$/.test(c.k))).slice(0,6);
 const at=(c,x,y,s)=>({...c,x,y,s}),menu=(l,items,x,y)=>({type:'radial',l,items,x,y,s:80});
 const out=[...moves,...main.map((c,i)=>driving?at(c,72,82,100):at(c,91,i?32:72,i?120:150))];
 if(bridge)out.push(at(bridge,31,86,88));
 if(items.length)out.push(menu('Itens',items,52,87));
 if(rest.length)out.push(menu('Mais',rest,50,12));
 return out;
}
const BASE=Object.keys(GAMES);
BASE.forEach(n=>{const [info,make]=GAMES[n];GAMES[n+EASY]=['Fácil: poucos botões',()=>easy(make()).map(c=>{delete c.px;delete c.py;return c})];AUTO[n+EASY]=AUTO[n]});
// a troca automática não tira você da versão escolhida
const msg6=window.onmsg;window.onmsg=d=>{if(d.t=='win'){const hit=RULES.find(r=>r[0].test(d.title));if(hit&&store.cur.startsWith(hit[1]))return}msg6?.(d)};
function use(n,edit){
 $$('.c').forEach(e=>e.release?.());if(editing)$('#edit').click();
 store.p[n]=store.p[n]||GAMES[n][1]();store.cur=n;sel=null;save();close();go(0);render();if(edit)$('#edit').click();
}
gallery=()=>{
 close();gal.textContent='';const x=el('button','Fechar',close);x.className='x';gal.append(x,el('h2','Escolha o controle'));
 const grid=makeDiv('games');
 const add_=(title,versions)=>{
  const names=versions.map(v=>v[1]),cur=names.includes(store.cur)?store.cur:names[0];
  const box=makeDiv('game'),row=makeDiv('row');box.dataset.skin=skinOf(cur);
  box.innerHTML=thumb(store.p[cur]||GAMES[cur][1]());box.append(el('b',title));
  versions.forEach(([label,n])=>{const b=el('button',label,()=>use(n));if(n==store.cur){b.className='on';box.setAttribute('aria-current','true')}row.append(b)});
  const ed=el('button','✏️',()=>use(cur,true));ed.ariaLabel='Editar '+title;row.append(ed);box.append(row);grid.append(box)};
 BASE.forEach(n=>add_(n,[['Fácil',n+EASY],['Completo',n]]));
 Object.keys(store.p).filter(n=>!GAMES[n]).forEach(n=>add_(n,[['Usar',n]]));
 gal.append(grid);gal.classList.add('open');
};
open_.onclick=gallery;
const inspector6=inspector;inspector=()=>{inspector6();if(editing&&!sel&&GAMES[store.cur])panel.append(el('button','Voltar ao original',()=>{if(!confirm('Desfazer todas as suas mudanças neste controle?'))return;snap();store.p[store.cur]=GAMES[store.cur][1]();save();render()}))};
render();
