// ===== SALA E AMIGOS ===== As telas do online: porta, sala, convite, fim da partida e amizade.
// Amigo = {k canal secreto, eu minha marca nele, n apelido, ok os dois deram coração, t quando}. Fica só neste aparelho.
let amigos=store.get("amigos",[]).filter(f=>f&&typeof f.k==="string"&&(f.ok||Date.now()-f.t<30*864e5)),perto=new Map(); // perto: onde cada amigo está agora
let parceiro=null,pagina=0,convite=null,desfaz=null,mexeu=false,surgiu=0;
const BICHOS=["TATU","PACA","MICO","ARARA","CAPIVARA","TUCANO","JABUTI","SAGUI","PREGUICA","QUATI"];
const CORACAO=[".##.##.","#######","#######",".#####.","..###..","...#..."],VAZIO=[".##.##.","#..#..#","#.....#",".#...#.","..#.#..","...#..."];
function coracao(x,y,cheio,k=1,ink=DARK){ctx.fillStyle=ink;(cheio?CORACAO:VAZIO).forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==="#")ctx.fillRect(x+i*k,y+j*k,k,k)})}
// Embaralha num número curto: serve para comparar segredos sem mostrar nenhum.
function marca(t){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36)}
const guardaAmigos=()=>{store.set("amigos",amigos);if(net.on)net.setFriends(amigos);dirty=true};
const deVerdade=()=>amigos.filter(f=>f.ok);
const onde=f=>{const p=perto.get(f.k);return p&&p.until>performance.now()&&p.s?p:null};
const amigoDe=id=>deVerdade().find(f=>{const p=onde(f);return p&&p.id===id});
const naPorta=d=>deVerdade().filter(f=>{const p=onde(f);return p&&p.d===d});

function conecta(){
  perto.clear();mexeu=false;const c=settings.apelido;
  net.start(sou,c,{
    change(){dirty=true},
    away(foi){dirty=true;if(!foi){sound("msg");toast((parceiro?parceiro.n:"SEU PAR")+" VOLTOU")}},
    pair(host,eu,nome){
      me=eu;play="online";suggestions=[];hostMap={tab:"levels",sel:0,nodes:[]};map.sent="";clearInput();map.tab=host?"levels":"host";map.sel=0;selectNewest();
      parceiro={n:nome,g:1-eu,meu:sorteia(20),k:null,f:null,dei:false,id:net.peer};
      const sal=[net.id,net.peer].sort().join("");net.send({t:"eu",n:settings.apelido,c:parceiro.meu,m:amigos.map(f=>marca(f.k+sal))});parceiro.sal=sal;
      settings.porta=door;store.set("opcoes",settings);mode="";go("map");sound("pair");toast("COM "+nome,"VOCE E "+(eu?"A CAJU":"O NORI"),host?"VOCE HOSPEDA":"VOCE E VISITA");
    },
    message(m){if(m.t==="eu")conhece(m);else onMessage(m)},
    end(why){clearTimeout(nextTimer);play="solo";clearInput();if(why==="desistiu"){entra();toast("NAO DEU CERTO");return}sound("lost");despede(true)},
    invite(q){convite=q;surgiu=performance.now();sound("msg");go("convite");chosen=0},
    over(why){const n=net.peerName||"";if(mode==="chama"||mode==="convite"){go("sala");sound("back");toast(why==="cancelou"?n+" DESISTIU":why==="nao"?"AGORA NAO DA":n+" NAO RESPONDEU")}convite=null},
    friend(f,m){
      const era=onde(f);if(m.s)perto.set(f.k,m);else perto.delete(f.k);dirty=true;
      if(m.n&&m.n!==f.n){f.n=m.n;store.set("amigos",amigos)}
      if(!f.ok){f.ok=true;store.set("amigos",amigos);sound("pair");toast("AGORA VOCES SAO","AMIGOS: "+f.n)}
      else if(!era&&m.s&&mode!=="play"&&!net.paired)sound("msg");
      if(mode==="door"&&!mexeu&&m.d&&m.s!=="p"&&chosen<5){chosen=m.d-1;net.look(m.d)}
    }
  });
  net.look(door);net.setFriends(amigos);
}
// Os dois se apresentam no começo da partida. Se já existe amizade, uma das marcas bate; senão fica combinado um segredo novo, que só vale se alguém der o coração.
function conhece(m){
  const p=parceiro;if(!p||p.k)return;const l=(Array.isArray(m.m)?m.m:[]).slice(0,60);
  p.n=limpaApelido(m.n)||p.n;p.f=amigos.find(f=>l.includes(marca(f.k+p.sal)))||null;
  if(p.f){p.k=p.f.k;if(!p.f.ok){p.f.ok=true;toast("AGORA VOCES SAO","AMIGOS: "+p.n)}p.f.n=p.n;store.set("amigos",amigos)}
  else if(typeof m.c==="string"&&/^[a-z0-9]{20}$/.test(m.c))p.k=[p.meu,m.c].sort().join("");
}
function daCoracao(){
  const p=parceiro;if(!p||!p.k||p.f)return;sound("emote");p.f={k:p.k,eu:marca(p.meu),n:p.n,ok:false,t:Date.now()};
  amigos.push(p.f);while(amigos.length>60)amigos.splice(Math.max(0,amigos.findIndex(f=>!f.ok)),1);guardaAmigos();
}
let saiu=false;
function despede(par){saiu=par;toastEnd=0;if(!parceiro){go("door");return}go("lost")} // fim da partida: hora de dar o coração
function saiDaPartida(){ // true quando havia partida online para encerrar
  if(!net.paired)return false;clearTimeout(nextTimer);net.leave();play="solo";despede(false);return true;
}
function entra(){net.enter(door);pagina=0;go("sala")}
function pedeApelido(f){
  const c=openSheet("Como você se chama?"),i=el("input","code"),r=el("div","sheetrow"),b=el("button","primary","Pronto");c.append(el("p","","É o nome que aparece para quem estiver na mesma porta. Até 8 letras."));
  i.type="text";i.maxLength=8;i.value=settings.apelido;i.autocomplete="off";i.setAttribute("aria-label","Apelido");
  const fim=()=>{settings.apelido=limpaApelido(i.value)||settings.apelido;store.set("opcoes",settings);if(net.on){net.name=settings.apelido;net.greet()}closeSheet();dirty=true;if(f)f()};
  b.onclick=fim;i.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();e.stopPropagation();fim()}};r.append(b);c.append(i,r);fitSheet();i.focus();i.select();
}
function abreOnline(){
  sou=settings.sou===0?0:sou;door=settings.porta||door;
  if(!settings.apelido){settings.apelido=BICHOS[Math.random()*BICHOS.length|0];store.set("opcoes",settings);pedeApelido(()=>{conecta();go("gender")});return}
  conecta();go("gender");
}
const gente=()=>[...net.people.values()].map(p=>Object.assign({amigo:!!amigoDe(p.id)},p)).sort((a,b)=>b.amigo-a.amigo);
const POR=4;
function lista(l,acao){ // quatro linhas por vez; as setas trocam de página
  const n=Math.max(1,Math.ceil(l.length/POR));pagina=clamp(pagina,0,n-1);const y=i=>46+i*27;
  const out=l.slice(pagina*POR,pagina*POR+POR).map((p,i)=>({text:p.n,x:88,y:y(i),action:acao+":"+(p.id||p.k),ink:"dark",hit:[24,y(i)-6,272,27],p}));
  if(pagina>0)out.push(L("<",40,160,"pag:-1",[24,150,40,34]));if(pagina<n-1)out.push(L(">",280,160,"pag:1",[256,150,40,34]));return out;
}
Object.assign(SCREENS,{
  door:()=>{
    const d=chosen<5?chosen+1:door,a=naPorta(d)[0],p=a&&onde(a),n=deVerdade().length;
    return [L("ESCOLHA A PORTA",160,22),...[1,2,3,4,5].map(n=>L(""+n,16+n*48,44,"door"+n,[n*48-8,36,48,76])),
      L(!net.online?(net.on&&net.waited()>8000?"SEM INTERNET?":"CONECTANDO..."):a?a.n+(p.s==="p"?" JOGANDO":" ESTA AQUI"):"QUEM ESTARA LA?",160,116),L("NOME: "+settings.apelido,160,142,"apelido"),...(n?[L("AMIGOS: "+n,160,163,"amigos")]:[])];
  },
  sala:()=>{
    const l=gente(),t=[L("PORTA "+door,160,20)];
    if(!l.length)t.push(L(net.online?"NINGUEM AINDA":net.waited()>8000?"SEM INTERNET?":"CONECTANDO...",160,56),L(net.online?"ESPERE UM POUCO":"...",160,80));
    return t.concat(lista(l,"chama"),L("SAIR",160,160,"back",[104,150,112,34]));
  },
  chama:()=>[L("CHAMANDO",160,36),L(net.peerName||"",160,60),L("CANCELAR",160,152,"back")],
  convite:()=>[L(convite?convite.n:"",160,32),L(net.phase==="yes"?"ABRINDO...":"QUER JOGAR!",160,54),...(net.phase==="yes"?[]:[L("SIM",160,116,"aceita",[48,106,224,32]),L("AGORA NAO",160,150,"recusa",[48,142,224,34])])],
  lost:()=>{
    const p=parceiro,f=p&&p.f;
    return [L(saiu?p.n+" SAIU":"JOGOU COM "+p.n,160,28),L(f?(f.ok?"VOCES SAO AMIGOS":"CORACAO DADO"):"FOI BOM JOGAR?",160,84),...(p.k&&!f?[L("DAR CORACAO",160,112,"coracao")]:[]),L("PORTAS",160,136,"portas"),L("INICIO",160,160,"title")];
  },
  amigos:()=>[L("AMIGOS",160,20),...lista(deVerdade(),"desfaz"),L("VOLTAR",160,160,"back",[88,150,144,34])],
  desfaz:()=>[L("DESFAZER AMIZADE",160,36),L("COM "+(desfaz?desfaz.n:"")+"?",160,60),L("NAO",160,108,"back",[48,98,224,32]),L("SIM",160,144,"desfeito",[48,134,224,34])]
});
function acaoSala(a){ // true se a ação era daqui
  const i=a.indexOf(":"),k=i<0?a:a.slice(0,i),v=i<0?"":a.slice(i+1);
  if(k==="chama"){if(net.invite(v))go("chama");return true}
  if(k==="pag"){pagina+=+v;chosen=0;dirty=true;return true}
  if(k==="desfaz"){desfaz=amigos.find(f=>f.k===v)||null;if(desfaz)go("desfaz");return true}
  if(k==="desfeito"){amigos=amigos.filter(f=>f!==desfaz);perto.delete(desfaz&&desfaz.k);guardaAmigos();go(deVerdade().length?"amigos":"door");return true}
  if(k==="amigos"){pagina=0;go("amigos");return true}
  if(k==="apelido"){pedeApelido();return true}
  if(k==="aceita"||k==="recusa"){if(performance.now()-surgiu<350)return true;if(net.phase==="asked"){net.answer(k==="aceita");if(k==="recusa")go("sala")}return true}
  if(k==="coracao"){daCoracao();chosen=0;return true}
  if(k==="portas"){go("door");return true}
  return false;
}
function voltaSala(){ // o que o botão voltar faz em cada tela daqui
  if(mode==="door")go("gender");
  else if(mode==="sala"){net.exit();net.greet();go("door")}
  else if(mode==="chama"){net.cancel();go("sala")}
  else if(mode==="convite"){net.answer(false);if(net.phase==="yes")net.cancel();go("sala")}
  else if(mode==="amigos")go("door");
  else if(mode==="desfaz")go("amigos");
  else if(mode==="lost")go("door");
  else return false;
  return true;
}
// Quem saiu do app um pouquinho dorme: três letras Z subindo, com contorno claro para aparecer também na parede.
const ZES=[[0,0,3],[4,-5,4],[9,-11,5]];
function zzz(x,y,now){
  const n=Math.floor(now/450)%4,z=(a,b,k,c)=>{ctx.fillStyle=c;for(let i=0;i<k;i++){ctx.fillRect(a+i,b,1,1);ctx.fillRect(a+i,b+k-1,1,1);ctx.fillRect(a+k-1-i,b+i,1,1)}};
  for(let i=0;i<n;i++){const [a,b,k]=ZES[i];for(const [p,q] of [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]])z(x+a+p,y+b+q,k,LIGHT);z(x+a,y+b,k,DARK)}
}
const gentinha=(g,x,y)=>image(g?"p2-animation 1-000.png":"p1-animation 1-000.png",x,y);
function desenhaSala(now){
  const pulo=Math.floor(now/300)%2;
  if(mode==="door"){net.look(chosen<5?chosen+1:door);for(let n=1;n<=5;n++){
    const x=8+n*48,on=n-1===chosen,l=naPorta(n);image(on?"porta-open-004.png":"porta-animation 1-000.png",x,64);if(on)gentinha(sou,x,82-pulo);
    if(l.length)coracao(x+18,66-(l.some(f=>onde(f).s!=="p")?pulo:0),l.some(f=>onde(f).s!=="p"),2);
  }}
  if(mode==="sala"){
    const s=screen().labels.filter(l=>l.p);s.forEach((l,i)=>{gentinha(l.p.g,48,l.y-1);if(l.p.z)zzz(62,l.y-1,now);if(l.p.amigo)coracao(250,l.y+2,true,2)});
    if(!s.length){const t=now/20%352;image("porta-open-004.png",152,108);gentinha(sou,152+(Math.abs(t-176)-88),t%16<8?123:124)}
  }
  if(mode==="chama"){image("porta-open-004.png",152,96);const t=now/14%112;gentinha(sou,96+Math.min(t,40),113-(t<40&&t%16<8?1:0));if(pulo)font("...",212,100,"dark")}
  if(mode==="convite"&&convite){gentinha(convite.g,152,82-pulo);if(amigoDe(convite.id))coracao(174,84,true,2)}
  if(mode==="lost"&&parceiro){const f=parceiro.f;gentinha(1-parceiro.g,120,54);gentinha(parceiro.g,184,54);coracao(153,55-(f&&f.ok?pulo:0),!!f,2)}
  if(mode==="amigos")screen().labels.filter(l=>l.p).forEach(l=>{const p=onde(l.p);coracao(56,l.y+2,!!p&&p.s!=="p",2);if(p&&p.d)font("P"+p.d,264,l.y,"dark")});
}
