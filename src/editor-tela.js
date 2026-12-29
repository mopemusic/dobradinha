// ===== EDITOR NA TELINHA ===== No toque, o editor mora no aparelho: a fase fica na tela, no tamanho do jogo,
// os botões redondos viram VOLTA, REFAZ, MENU e TESTA e o descanso dos polegares vira o teclado de peças.
// As regras (pintar, desfazer, mapa) são as do editor.js; aqui só tem desenho e toque. Medidas em pixels do jogo, com 0,0 no canto da fase.
const tela=(()=>{
const {LETRAS}=BEZEL.kit,R=BEZEL.real;
const GLIFO={
  apaga:["......####...","....##...##..","...#...#.##..","..#.....#.##.",".#.....#...#.","##....#...##.","#.#..#...##..","##.##...##...",".##....##....","..######....."],
  move:[".......#.......","......###......",".....#####.....",".......#.......","..#....#....#..",".##....#....##.","###############",".##....#....##.","..#....#....#..",".......#.......",".....#####.....","......###......",".......#......."],
  nome:["############","############","##...##...##",".....##.....",".....##.....",".....##.....",".....##.....",".....##.....",".....##.....","....####...."],
  fases:["#####...#####","#####...#####","#############","#####.#.#####","#####.#.#####","......#......","......#......","....#####....","....#####....","....#####....","....#####....","....#####...."],
  pecas:["######.######","#....#.#....#","#....#.#....#","#....#.#....#","#....#.#....#","######.######",".............","######.######","######.#....#","######.#....#","######.#....#","######.#....#","######.######"],
  seta:[".......#....",".......##...",".......###..","###########.","############","###########.",".......###..",".......##...",".......#...."]};
const DIGITO={0:"### #.# #.# #.# ###",1:".#. ##. .#. .#. ###",2:"### ..# ### #.. ###",3:"### ..# ### ..# ###",4:"#.# #.# ### ..# ..#",5:"### #.. ### ..# ###",6:"### #.. ### #.# ###",7:"### ..# ..# .#. .#.",8:"### #.# ### #.# ###",9:"### #.# ### ..# ###"};
const deita=r=>Array.from(r[0],(_,x)=>r.map(l=>l[x]).join("")),espelha=r=>r.map(l=>l.split("").reverse().join(""));
const SETAS=[GLIFO.seta,deita(GLIFO.seta),espelha(GLIFO.seta),deita(espelha(GLIFO.seta))];
const numero=n=>({k:3,r:[0,1,2,3,4].map(j=>String(n).split("").map(c=>DIGITO[c].split(" ")[j]).join("."))});
const PECAS=[["wall","PAREDE"],["p1","NORI"],["p2","CAJU"],["box","CAIXA"],["button","BOTAO"],["door","SAIDA"],["plate","PLACA"],["gate","PORTAO"],["key","CHAVE"],["lock","TRANCA"],["hole","BURACO"],["river","RIO"]];
const NOME={erase:"APAGA",select:"MOVE"};PECAS.forEach(([k,n])=>NOME[k]=n);
const PINTA=["wall","hole","river","erase"]; // estas pintam na hora; as outras seguem o dedo e ficam onde ele soltar
let teclas=[],placas=[],dizeres=[],aba=null,gaveta=false,lista=null,dedo=null,feito="",vt=0,assina="",v=0,sobe=0,memo={};
const sujo=()=>{v++;dirty=true};
const dividido=()=>{const a=modelo();return !!a&&a.separado===true};
const limpo=t=>String(t).normalize("NFD").replace(/[\u0300-\u036f“”]/g,"").replace(/→/g,">").toUpperCase();
function quebra(t,n){const out=[""];for(const p of limpo(t).split(" ")){const i=out.length-1;if(!out[i])out[i]=p;else if(out[i].length+1+p.length<=n)out[i]+=" "+p;else out.push(p)}return out}
function aviso(t){if(t)toast(...quebra(t.replace(/\.$/,""),18))}
const soa=()=>sound("move");

// ---- O que cada peça tem para ajustar: até 4 teclas principais e 2 menores
function marcado(k){return selected&&selected.kind===k?current()[k+"s"][selected.index]:null}
function gira(n,min,max){return n>=max?min:n+1}
function ajustes(){
  const l=current(),k=tool,sim=SYMBOLS.map((r,n)=>({glifo:{r,k:2},on:symbol===n,f:()=>{
    symbol=n;const g=k==="gate"&&marcado("gate");if(g)comDesfazer(()=>g[2]=n);sujo()}}));
  if(k==="plate")return {t:"ABRE PORTAO",a:sim,b:[]};
  if(k==="gate"){
    const g=marcado("gate"),fica=g?g[4]:trava,b=[{nome:fica?"FICA ABERTO":"FECHA SOZINHO",dois:true,f:()=>{trava=fica?0:1;if(g)comDesfazer(()=>g[4]=trava);sujo()}}],n=g?l.plates.filter(p=>p[2]===g[2]).length:0;
    if(g&&(n>1||g[3]>1))b.push({glifo:numero(g[3]),nome:"PLACAS",f:()=>{comDesfazer(()=>g[3]=gira(g[3],1,Math.max(1,n)));sujo()}});
    return {t:"ABRE COM",a:sim,b};
  }
  if(k==="river")return {t:"CORRENTEZA",a:SETAS.map((r,n)=>({glifo:{r,k:1},on:flowDir===n,f:()=>{flowDir=n;sujo()}})),b:[]};
  if(k==="door"){
    const d=marcado("door"),b=[];
    if(scene.list!=="friends")b.push({nome:"LIGAR FASE",dois:true,f:()=>ligar(l,exit)});
    if(d&&l.buttons.length)b.push({glifo:numero(d[2]),nome:"CAIXAS",f:()=>{comDesfazer(()=>d[2]=gira(d[2],0,l.buttons.length));sujo()}});
    return {t:"SAIDA NUMERO",a:EXITS.map(n=>({glifo:numero(n),on:(d?d[3]:exit)===n,f:()=>{exit=n;if(d)comDesfazer(()=>d[3]=n);sujo()}})),b};
  }
  return {t:"",a:[],b:[]};
}
// Uma frase curta com o que falta para a fase funcionar.
function falta(){
  const l=current();if(!l.players[0])return "FALTA O NORI";if(!l.players[1])return "FALTA A CAJU";if(!l.doors.some(d=>d[3]))return "FALTA UMA SAIDA";
  if(l.buttons.length>l.boxes.length)return "FALTA CAIXA";if(l.doors.some(d=>d[2]>l.buttons.length))return "FALTA BOTAO";
  if([0,1,2,3].some(c=>Math.max(0,...l.gates.filter(g=>g[2]===c).map(g=>g[3]))>l.plates.filter(p=>p[2]===c).length))return "FALTA PLACA";
  if(l.locks.length>l.keys.length)return "FALTA CHAVE";
  return {erase:"TOQUE PARA APAGAR",select:"ARRASTE UMA PECA"}[tool]||"PRONTA PARA TESTAR";
}
function escolhe(k){tool=k;selected=null;soa();if(gaveta&&!["plate","gate","river","door"].includes(k))gaveta=false;sujo()}

// ---- Ações do mapa e dos menus
function ligar(l,e){openMap(scene.list,l.id);linking={id:l.id,exit:e};sujo()}
function qualSaida(l){
  const u=goalExits(l),all=u.length?u:[1];if(all.length===1){ligar(l,all[0]);return}
  abreLista("QUAL SAIDA?",all.map(e=>{const to=mapList().find(x=>x.id===l.next[e]);return ["SAIDA "+e+(to?" > "+limpo(to.name).slice(0,6):""),()=>ligar(l,e)]}));
}
function novaFase(){
  const list=scene.list==="friends"?"custom":scene.list,l=isMap()&&list===scene.list?mapSel():null,lk=linking&&{id:linking.id,exit:linking.exit},e=l&&freeExit(l);
  const pos=isMap()&&spot?spot:freeSlot(project[list],isMap()?page:0),n=createAt(list,pos,lk||(e?{id:l.id,exit:e}:null));linking=null;openIn(list,n);
}
function acoesMapa(){
  const l=mapSel(),amigo=scene.list==="friends",so=scene.list==="levels"&&mapList().length===1;
  if(linking){const de=mapList().find(x=>x.id===linking.id),out=[["CANCELAR",()=>{linking=null;spot=null;sujo()}]];
    if(de&&de.next[linking.exit])out.push(["SOLTAR",()=>{const e=linking.exit;linking=null;spot=null;comDesfazer(()=>{delete de.next[e]});aviso("Saída "+e+" solta");sujo()}]);
    if(spot)out.push(["CRIAR AQUI",novaFase]);return out}
  return [["EDITAR",l&&(()=>openLevelOf(l))],["NOVA FASE",novaFase],["LIGAR",l&&!amigo&&(()=>qualSaida(l))],["ENVIAR",l&&envia],
    ["COPIAR",l&&(()=>{const [to,n]=duplica(scene.list,l);scene={type:"map",list:to,sel:n.id};page=n.pos[0];spot=null;aviso("Copiada para "+TITLE[to]);sujo()})],
    [scene.list==="custom"?"PRA HISTORIA":"PRA MINHAS",l&&!so&&(()=>{const [to,n]=mudaLista(scene.list,l);scene={type:"map",list:to,sel:n.id};page=n.pos[0];spot=null;aviso("Foi para "+TITLE[to]);sujo()})],
    ["LER QR",scanLevel],["EXCLUIR",l&&!so&&(()=>removeLevel(scene.list,mapList().indexOf(l)))]];
}
const alvo=()=>isMap()?mapSel():current();
function envia(){if(!shareLevel(alvo()))aviso(alvo()?"Falta gente ou porta de saída":"Escolha uma fase")}
function testa(){
  const l=alvo(),ok=l&&cleanLevel(l);if(ok){save();startTest({level:ok});return}
  sound("bump");aviso(!l?"Escolha uma fase":l.players.some(p=>!p)?"Falta o Nori ou a Caju":"Falta uma porta de saída");
}
function renomeia(){
  const l=alvo();if(!l){aviso("Escolha uma fase");return}
  const c=openSheet("Nome da fase"),i=el("input","code"),r=el("div","sheetrow"),b=el("button","primary","Pronto");i.type="text";i.maxLength=20;i.value=l.name;i.autocomplete="off";i.setAttribute("aria-label","Nome da fase");
  const fim=()=>{const n=limpaNome(i.value);closeSheet();if(n!==l.name)comDesfazer(()=>l.name=n);sujo()};
  b.onclick=fim;i.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();fim()}};r.append(b);c.append(i,r);fitSheet();i.focus();
}
function abreLista(t,itens){lista={t:t?quebra(t,14):[],itens};gaveta=false;toastEnd=0;sujo()}
function menu(){
  const l=isLevel();soa();abreLista("",[["CONTINUAR",()=>{}],l?["FASES",()=>openMap(scene.list,current().id)]:["NOVA FASE",novaFase],["NOME DA FASE",renomeia],["COMPARTILHAR",envia],["LER QR",scanLevel],["GRADE: "+(grid?"SIM":"NAO"),()=>{grid=!grid}],["PROJETO",projeto],["SAIR",()=>api.leave()]]);
}
function projeto(){abreLista("PROJETO",[["SALVAR",()=>$("save").onclick()],["ABRIR",()=>$("open").onclick()],["EXPORTAR JOGO",()=>$("export").onclick()],["REFAZER ORIGINAL",()=>$("original").onclick()],["VOLTAR",menu]])}
function pergunta(t,f){sound("move");abreLista(t,[["SIM",f],["NAO",()=>{}]])}

// ---- Onde vai cada tecla
const VAO=2;
function fila(x,y,w,h,itens,n=itens.length){ // reparte a largura em n; tecla "dois" ocupa o que sobrar
  const u=(w-VAO*(n-1))/n;itens.forEach((t,i)=>{const a=Math.round(x+i*(u+VAO)),b=Math.round(x+i*(u+VAO)+u);teclas.push(Object.assign({x:a,y,w:b-a,h},t))});
}
function filaExtra(x,y,w,h,b){if(b.length===2){const q=Math.max(26,Math.round(w*.36));fila(x,y,w-q-VAO,h,[b[0]]);fila(x+w-q,y,q,h,[b[1]])}else fila(x,y,w,h,b)}
const teclaPeca=([k,nome])=>({ic:k,nome,on:tool===k,f:()=>escolhe(k)});
const teclaAcao=k=>({glifo:{r:GLIFO[{erase:"apaga",select:"move"}[k]],k:1},nome:NOME[k],on:tool===k,f:()=>escolhe(k)});
const teclasFase=()=>[{glifo:{r:GLIFO.nome,k:1},nome:"NOME",f:renomeia},{glifo:{r:GLIFO.fases,k:1},nome:"FASES",f:()=>openMap(scene.list,current().id)}];
const teclaMapa=([nome,f],i)=>({nome,off:!f,on:i===0&&!!f&&!linking,f:f||(()=>{})});
function bloco(x,y,w,h,meio){ // área larga: em pé, embaixo da tela; ou a gaveta, por cima da fase
  const m=meio?5:3,e=[x+m,(meio?164:161)+m-(meio?0:3)],W=(meio?156:159)-e[0];y+=m;h-=2*m;
  if(isMap()){const a=acoesMapa().map(teclaMapa),n=linking?2:4,H=Math.min(60,Math.floor((h-(n-1)*3)/n));a.forEach((t,i)=>fila(e[i%2],y+(i>>1)*(H+3),W,H,[t]));return}
  let T=h>=120?13:0,H=Math.min(66,Math.floor((h-T-10)/3.7)),o=Math.floor(H*.7),n=2;const A=ajustes();
  if(H<24&&W>=140){n=1;T=0;H=o=Math.floor((h-9)/3)} // baixo demais para duas fileiras: as doze peças numa só
  const c=6/n;for(let j=0;j<n;j++)[0,1].forEach(i=>fila(e[i],y+j*(H+VAO),W,H,PECAS.slice((j*2+i)*c,(j*2+i+1)*c).map(teclaPeca)));
  let q=y+n*(H+VAO)+3;
  if(A.a.length){
    if(T){dizeres.push([A.t,e[0]+W/2,q+3]);if(A.b.length)dizeres.push([tool==="door"?destino():"DEPOIS DE ABRIR",e[1]+W/2,q+3])}
    fila(e[0],q+T,W,o,A.a);if(A.b.length)filaExtra(e[1],q+T,W,o,A.b);
  }else{const t=falta().split(" "),k=t.length>2?2:1;dizeres.push([NOME[tool],e[0]+W/2,q+(T+o>>1)-3],[t.slice(0,k).join(" "),e[1]+W/2,q+(T+o>>1)-(t.length>k?8:3)]);if(t.length>k)dizeres.push([t.slice(k).join(" "),e[1]+W/2,q+(T+o>>1)+2])}
  q+=T+o+4;const u=Math.min(H,y+h-q);fila(e[0],q,W,u,["erase","select"].map(teclaAcao));fila(e[1],q,W,u,teclasFase());
}
function destino(){const to=project[scene.list].find(x=>x.id===current().next[exit]);return to?"VAI PARA "+limpo(to.name).replace(/[^A-Z ]/g,"").trim().slice(0,9):"NAO LEVA A NADA"}
function colunas([a,b]){ // deitado: peças à esquerda, ajustes à direita
  const m=2,ar=r=>[r[0]+m,r[1]+m,r[2]-2*m,r[3]-2*m],[x,y,w,h]=ar(a),[X,Y,W,H]=ar(b);
  if(isMap()){const t=acoesMapa().map(teclaMapa),u=Math.floor((h-3*VAO)/4);t.forEach((k,i)=>fila(i&1?X:x,(i&1?Y:y)+(i>>1)*(u+VAO),i&1?W:w,u,[k]));return}
  const u=Math.floor((h-3*VAO)/4);for(let j=0;j<4;j++)fila(x,y+j*(u+VAO),w,u,PECAS.slice(j*3,j*3+3).map(teclaPeca));
  const A=ajustes(),T=10,k=Math.floor((H-T-3*VAO)/4),L=j=>Y+T+j*(k+VAO);dizeres.push([NOME[tool],X+W/2,Y+1]);
  if(A.a.length){fila(X,L(0),W,k,A.a.slice(0,2));fila(X,L(1),W,k,A.a.slice(2));if(A.b.length)filaExtra(X,L(2),W,k,A.b)}
  else{const t=falta().split(" ");t.forEach((s,i)=>dizeres.push([s,X+W/2,L(1)+10+(i-t.length/2)*11]))}
  fila(X,L(3),W,k,["erase","select"].map(teclaAcao));
}
function semAparelho(){ // aparelho "SEM": os descansos ficam onde sobra tela
  const baixo=VH-OY-HEIGHT,lado=Math.min(OX,VW-OX-WIDTH);
  if(baixo>=160)return [[6-OX,HEIGHT+56,VW-12,baixo-62]];
  if(lado>=66)return [[3-OX,92,OX-7,VH-OY-95],[WIDTH+4,92,VW-OX-WIDTH-7,VH-OY-95]];return [];
}
function monta(){
  const q=[v,VW,VH,OX,OY,S,settings.bezel].join();if(q===feito)return;feito=q;
  const l=isLevel()?current():null;sobe=0;if(l&&CB){const p=new Set();for(const [a,b,w,h] of l.walls)if(b+h>192)for(let x=Math.floor(a/16);x<(a+w)/16;x++)p.add(x);for(let x=0;x<20;x++)if(!p.has(x))sobe=CB}
  teclas=[];placas=[];dizeres=[];aba=null;
  const sw=bezel?bezel.swipe:semAparelho(),meio=dividido();
  if(sw.length===1&&sw[0][2]>=260&&sw[0][3]>=90){
    const [x,y,w,h]=sw[0];if(meio)placas.push([x,y,156-x,h],[164,y,x+w-164,h]);else placas.push([x,y,w,h]);bloco(x,y,w,h,meio);gaveta=false;
  }else if(sw.length===2&&sw.every(r=>r[2]>=60&&r[3]>=84)){placas.push(...sw);colunas(sw);gaveta=false}
  else{ // não cabe em volta: as peças moram numa gaveta que abre por cima da fase
    const peca={ic:isMap()||NOME[tool]===undefined||tool==="erase"||tool==="select"?null:tool,glifo:{r:isMap()?GLIFO.pecas:GLIFO[tool==="erase"?"apaga":tool==="select"?"move":"pecas"],k:1},nome:isMap()?"FASE":"PECAS",f:()=>{gaveta=!gaveta;soa();sujo()}};
    const faixa=VH-OY-HEIGHT,livre=!bezel||bezel.tipo!=="pe";
    if(sw.length===2&&sw.every(r=>r[2]>=16&&r[3]>=60)){
      placas.push(...sw);const u=r=>Math.floor((r[3]-4-VAO)/2),c=(r,t,j)=>fila(r[0]+1,r[1]+2+j*(u(r)+VAO),r[2]-2,u(r),[t]);
      c(sw[0],peca,0);if(isLevel()){c(sw[0],teclaAcao("erase"),1);c(sw[1],teclaAcao("select"),0);c(sw[1],teclasFase()[1],1)}
    }else if(faixa>=20&&livre)fila(0,HEIGHT+3,WIDTH,faixa-5,isLevel()?[Object.assign(peca,{so:true}),teclaAcao("erase"),teclaAcao("select"),teclasFase()[1]]:[peca]);
    else aba=Object.assign(peca,{x:130,y:HEIGHT-CB-15,w:60,h:15,aba:true});
    if(gaveta){const fora=teclas,ds=dizeres;teclas=[];dizeres=[];bloco(8,20,304,160,false);gaveta={teclas,dizeres};teclas=fora;dizeres=ds}
  }
  const s=JSON.stringify([teclas,dizeres,placas]);if(s!==assina){assina=s;vt++}
}

// ---- Desenho das teclas. Nos aparelhos de duas cores só entram pixels inteiros; nos realistas, borracha e serigrafia.
const cl=x=>dividido()?(x<160?0:1):1;
function estilo(x,naTela){ // cores daquele pedaço do corpo
  const a=modelo();if(naTela||!a)return {papel:naTela?1:0};if(!a.fisico)return {papel:cl(x)};return a.teclas(cl(x));
}
const quadro=(g,x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
const largura=(s,real)=>real?R.largura(s,real):[...s].reduce((n,c)=>n+(LETRAS[c]?LETRAS[c][0].length+1:3),-1);
function escreve(g,s,cx,y,cor,real){
  if(real){R.texto(g,s,cx,y,real,cor,{peso:.9});return}
  let x=Math.round(cx-largura(s)/2);for(const c of s){const l=LETRAS[c];if(!l){x+=3;continue}l.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==="#")quadro(g,x+i,y+j,1,1,cor)});x+=l[0].length+1}
}
function arteDe(k){return k==="wall"?null:SPR[k]?sprites[SPR[k]]:k==="river"?art.river[flowDir][0]:k==="plate"?art.plate:k==="gate"?art.gate:art[k]}
// Nas teclas pequenas o desenho ocupa tudo: ali a peça escolhida aparece em negativo.
let chapa=null;
function negativo(g,k,x,y){
  chapa=chapa||document.createElement("canvas");chapa.width=chapa.height=16;const c=chapa.getContext("2d"),hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),a=hex(DARK),b=hex(LIGHT);
  quadro(c,0,0,16,16,LIGHT);peca(c,k,0,0);const d=c.getImageData(0,0,16,16);for(let i=0;i<1024;i++)if(i%4<3)d.data[i]=a[i%4]+b[i%4]-d.data[i];c.putImageData(d,0,0);g.drawImage(chapa,x,y);
}
function peca(g,k,x,y){
  if(k==="wall"){const im=sprites["fundoemblocos.png"];g.save();g.beginPath();g.rect(x,y,16,16);g.clip();quadro(g,x,y,16,16,DARK);g.drawImage(im,x,y);g.restore();return}
  const im=arteDe(k);if(im)g.drawImage(im,x,y);
}
function tecla(g,t,naTela){
  const {x,y,w,h}=t,e=estilo(x+w/2,naTela),real=e.cap?(h>=30&&R.largura(t.nome||"",6)<=w-5?6:4.6):0;let tinta;
  if(real){
    const cap=t.on?e.capOn:e.cap;tinta=t.on?e.sinalOn:e.sinal;
    g.save();g.shadowColor="rgba(0,0,0,.55)";g.shadowBlur=2*S;g.shadowOffsetX=.5*S;g.shadowOffsetY=(t.on?.5:1.2)*S;R.ret(g,x+.7,y+.7,w-1.4,h-1.4,4);g.fillStyle=cap[1];g.fill();g.restore();
    g.fillStyle=R.linear(g,x,y,x+w*.4,y+h,[[0,cap[0]],[.4,cap[1]],[1,cap[2]]]);g.fill();g.strokeStyle="rgba(255,255,255,"+(e.luz||.5)+")";g.lineWidth=.6;g.stroke();
  }else{
    const papel=e.papel?LIGHT:DARK;tinta=e.papel?DARK:LIGHT;
    quadro(g,x+2,y,w-4,h,tinta);quadro(g,x,y+2,w,h-4,tinta);quadro(g,x+1,y+1,w-2,h-2,tinta);
    if(t.on)tinta=papel;else{quadro(g,x+2,y+1,w-4,h-2,papel);quadro(g,x+1,y+2,w-2,h-4,papel)}
  }
  if(t.aba){g.save();g.beginPath();g.rect(x+4,y+1,16,h-2);g.clip();if(t.ic)(t.ic==="wall"?negativo:peca)(g,t.ic,x+4,y);else t.glifo.r.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==="#")quadro(g,x+5+i,y+1+j,1,1,tinta)});g.restore();escreve(g,t.nome,x+40,y+5,tinta,0);return}
  if(t.off)g.globalAlpha=.35;
  let linhas=t.nome&&!t.so?[t.nome]:[];if(linhas.length&&largura(t.nome,real)>w-4)linhas=t.nome.split(" ");
  const G=t.ic?null:t.glifo,ga=G?G.r.length*G.k:0,gh=t.ic?16:G?Math.max(13,ga):0;if(linhas.some(s=>largura(s,real)>w-1)||(gh&&h<gh+13))linhas=gh?[]:linhas.slice(0,1);
  const alt=gh+(gh&&linhas.length?(t.ic?3:4):0)+(linhas.length?linhas.length*9-3:0);let q=Math.round(y+(h-alt)/2);
  if(t.ic){const X=Math.round(x+(w-16)/2);const neg=t.on&&(w<26||h<26);if(h>=18)quadro(g,X-1,q-1,18,18,neg?DARK:LIGHT);g.save();if(h<16){g.beginPath();g.rect(x+1,y+1,w-2,h-2);g.clip();quadro(g,X,y+1,16,h-2,LIGHT)}(neg?negativo:peca)(g,t.ic,X,q);g.restore();q+=19}
  else if(G){const X=Math.round(x+(w-G.r[0].length*G.k)/2);G.r.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==="#")quadro(g,X+i*G.k,q+((gh-ga)>>1)+j*G.k,G.k+(real?.02:0),G.k+(real?.02:0),tinta)});q+=gh+4}
  linhas.forEach((s,i)=>escreve(g,s,x+w/2,q+i*9,tinta,real));g.globalAlpha=1;
}
function pintaTeclas(g){
  const a=modelo();
  for(const [x,y,w,h] of placas){const e=estilo(x+w/2);if(e.placa){R.rebaixo(g,x,y,w,h,8,S,e.placa)}else{const k=e.papel?LIGHT:DARK;quadro(g,x+2,y,w-4,h,k);quadro(g,x,y+2,w,h-4,k);quadro(g,x+1,y+1,w-2,h-2,k);if(a&&!dividido())frame(x,y,w,h,e.papel?DARK:LIGHT,g)}}
  teclas.forEach(t=>tecla(g,t));
  for(const [s,cx,y] of dizeres){const e=estilo(cx),real=e.cap?4.6:0;escreve(g,s,cx,y,real?e.letra:e.papel?DARK:LIGHT,real)}
}
// O corpo com o teclado fica pronto num canvas; só é refeito quando uma tecla muda.
function corpo(base){
  monta();const a=modelo(),k=a.fisico?S:1;
  if(memo.base!==base||memo.vt!==vt){
    const c=memo.canvas||document.createElement("canvas"),g=c.getContext("2d");c.width=base.canvas.width;c.height=base.canvas.height;g.imageSmoothingEnabled=false;
    g.drawImage(base.canvas,0,0);g.setTransform(k,0,0,k,OX*k,OY*k);pintaTeclas(g);memo={base,vt,canvas:c,layout:base.layout,sombra:base.sombra,vidro:base.vidro};
  }
  return memo;
}
function mira(g,x,y){g.fillStyle="rgba(5,27,44,.2)";g.fillRect(x,0,16,y);g.fillRect(x,y+16,16,208-y-16);g.fillRect(0,y,x,16);g.fillRect(x+16,y,320-x-16,16)}
function desenha(){
  monta();const g=ctx2();
  if(isMap()){
    backdrop("edmapa"+vt,FRAME);pintaMapa(g);font("<",40,18,"dark",g);font(">",280,18,"dark",g);
    for(const [on,t,X] of [[page>0,"<",0],[podePagina(1),">",304]])if(on){g.fillStyle=DARK;g.fillRect(X,90,16,20);font(t,X+8,92,"light",g)}
  }else{
    const l=current();backdrop("ed"+v+":"+vt,l.walls,sobe);g.save();g.beginPath();g.rect(0,0,WIDTH,HEIGHT);g.clip();g.translate(0,-sobe);
    font(l.name,160,sobe+(CT?CT-1:0),"light",g);pintaPecas(l,g);
    if(grid){g.fillStyle="rgba(5,27,44,.27)";for(let x=16;x<320;x+=16)g.fillRect(x,0,1/S,208);for(let y=16;y<208;y+=16)g.fillRect(0,y,320,1/S)}
    const s=selected&&l[selected.kind+"s"]&&l[selected.kind+"s"][selected.index];if(s&&!dedo){frame(s[0]*16-1,s[1]*16-1,18,18,LIGHT,g);frame(s[0]*16-2,s[1]*16-2,20,20,DARK,g)}
    if(dedo&&dedo.cel){
      const x=dedo.cel[0]*16,y=dedo.cel[1]*16,k=dedo.tipo==="move"?dedo.peca.tool:tool;mira(g,x,y);
      if(dedo.tipo!=="pinta"){quadro(g,x,y,16,16,LIGHT);k==="plate"||k==="gate"?g.drawImage((k==="plate"?art.plateTag:art.gateTag)[dedo.peca?dedo.peca.item[2]:symbol],x,y):peca(g,k,x,y)}
      frame(x-1,y-1,18,18,LIGHT,g);frame(x-2,y-2,20,20,DARK,g);
    }
    g.restore();
  }
  if(!bezel||bezel.naFase)for(const h of hud)drawHud(h);
  if(aba&&!lista){tecla(g,aba,true)}
  if(gaveta&&gaveta.teclas&&!lista){quadro(g,4,16,312,168,DARK);quadro(g,6,18,308,164,LIGHT);gaveta.teclas.forEach(t=>tecla(g,t,true));gaveta.dizeres.forEach(([s,cx,y])=>escreve(g,s,cx,y,DARK))}
  if(lista){
    quadro(g,24,16,272,168,DARK);quadro(g,26,18,268,164,LIGHT);const t=lista.t;t.forEach((s,i)=>font(s,160,24+i*18,"dark",g));if(t.length)quadro(g,40,24+t.length*18,240,1,DARK);
    lista.itens.forEach(([s],i)=>font(s,160,linhaDe(i),"dark",g));
  }
}
const ctx2=()=>board.getContext("2d");
function linhaDe(i){const a=lista.t.length?30+lista.t.length*18:20,n=lista.itens.length,p=Math.min(30,(182-a)/n);return Math.round(a+(182-a-p*n)/2+p*i+(p-16)/2)}
const podePagina=d=>d<0?page>0:page<99&&mapList().some(x=>x.pos[0]>=page);

// ---- Toque
function comDesfazer(f){ // só guarda no desfazer se mudou alguma coisa
  const r=redo;checkpoint();f();if(JSON.stringify(undo[undo.length-1])===JSON.stringify(project)){undo.pop();redo=r}
}
const PEGA=[["boxes","box"],["keys","key"],["gates","gate"],["doors","door"],["locks","lock"],["buttons","button"],["plates","plate"],["holes","hole"],["river","river"]];
function pega(p){
  const l=current(),i=l.players.findIndex(a=>eq(a,p));if(i>=0)return {k:"players",i,tool:"p"+(i+1),item:l.players[i]};
  for(const [k,t] of PEGA){const j=l[k].findIndex(a=>eq(a,p));if(j>=0)return {k,i:j,tool:t,item:l[k][j]}}return null;
}
function larga(d,p){
  const l=current(),q=d.peca;
  if(eq(q.item,p)){if(!d.andou&&(q.tool==="door"||q.tool==="gate")){tool=q.tool;selected={kind:q.tool,index:q.i};if(tool==="door")exit=q.item[3]||exit;else symbol=q.item[2];soa()}return}
  comDesfazer(()=>{const novo=q.item.slice();novo[0]=p[0];novo[1]=p[1];if(q.k==="players")l.players[q.i]=null;else l[q.k].splice(q.i,1);abre(l,q.tool,p[0],p[1]);if(q.k==="players")l.players[q.i]=novo;else l[q.k].push(novo)});sound("push");
}
function pintaAte(p){ // sem buracos quando o dedo corre
  let [x,y]=dedo.cel;while(x!==p[0]||y!==p[1]){
    const dx=p[0]-x,dy=p[1]-y,h=Math.abs(dx)>=Math.abs(dy);if(tool==="river"){flowDir=h?(dx>0?0:2):(dy>0?1:3);const a=current().river.find(t=>eq(t,[x,y]));if(a)a[2]=flowDir}
    if(h)x+=Math.sign(dx);else y+=Math.sign(dy);apply(x,y);
  }
}
const dentro=(x,y,t,f=1)=>x>=t.x-f&&x<t.x+t.w+f&&y>=t.y-f&&y<t.y+t.h+f;
const celula=(x,y)=>[Math.floor(x/16),Math.floor((y+sobe)/16)],vale=p=>p[0]>=0&&p[0]<20&&p[1]>=0&&p[1]<13;
function desce(x,y,id){
  if(dedo)return false;toastEnd=0;monta();dirty=true;let noFundo=false; // tocou fora da gaveta aberta
  if(lista){
    if(inBox(x,y,[24,16,272,168])){let b=-1,m=99;lista.itens.forEach((_,i)=>{const d=Math.abs(y-linhaDe(i)-8);if(d<m){m=d;b=i}});if(m<16){const f=lista.itens[b][1];lista=null;sound("ok");f();sujo()}}
    else{lista=null;sound("back");sujo()}return false;
  }
  if(gaveta&&gaveta.teclas){const t=gaveta.teclas.find(t=>dentro(x,y,t));if(t){if(!t.off){if(isMap()){gaveta=false;sound("ok")}t.f()}return false}if(inBox(x,y,[4,16,312,168]))return false;noFundo=true}
  // botão desenhado na própria parede de cima não rouba o toque da fase logo abaixo
  const h=hud.filter(h=>inBox(x,y,[h.x-h.pad,h.y-h.pad,h.w+2*h.pad,h.h+2*h.pad])).filter(h=>!(y>=16&&x>=0&&x<320&&h.y>=0&&h.y<16)).sort((a,b)=>Math.hypot(a.x+a.w/2-x,a.y+a.h/2-y)-Math.hypot(b.x+b.w/2-x,b.y+b.h/2-y))[0];
  if(h){gaveta=false;if(h.a==="emote")menu();else if(h.a==="pause")testa();else{const u=h.a==="undo";sound((u?undo:redo).length?"undo":"bump");history(u?"undo":"redo")}return false}
  const t=teclas.find(t=>dentro(x,y,t));if(t){if(!t.off){if(isMap())sound("ok");else if(!t.ic)soa();t.f()}return false}
  if(aba&&dentro(x,y,aba,3)){aba.f();return false}
  if(noFundo){gaveta=false;soa();sujo();return false}
  if(!inBox(x,y,[-5,-5,330,CB?218:211]))return false;
  if(isMap()){
    if(y>=16&&y<44){const L=["custom","levels","friends"],n=(L.indexOf(scene.list)+(x<160?2:1))%3;soa();openMap(L[n]);return false}
    if(podePagina(-1)&&inBox(x,y,[-20,70,50,60])||podePagina(1)&&inBox(x,y,[290,70,50,60])){page+=x<160?-1:1;spot=null;soa();sujo();return false}
    if(y>=140){const l=mapSel();if(spot)novaFase();else if(l&&!linking)openLevelOf(l);return false}
    dedo={id,tipo:"mapa"};mapDown({px:x,py:y});return true;
  }
  const p=celula(clamp(x,0,319),clamp(y,0,CB&&!sobe?199:207-sobe));if(!vale(p))return false;
  if(tool==="select"){const q=pega(p);if(!q)return false;dedo={id,tipo:"move",peca:q,cel:p};return true}
  if(PINTA.includes(tool)){dedo={id,tipo:"pinta",cel:p,redo};checkpoint();apply(...p);return true}
  dedo={id,tipo:"poe",cel:p};return true;
}
function anda(x,y,id){
  if(!dedo||dedo.id!==id)return;if(dedo.tipo==="mapa"){mapMove({px:x,py:y});return}
  let p=celula(x,y);if(dedo.tipo==="pinta"){p=[clamp(p[0],0,19),clamp(p[1],0,12)];if(!eq(p,dedo.cel)){pintaAte(p);dedo.cel=p;dirty=true}return}
  if(!vale(p))p=null;if((p||dedo.cel)&&!eq(p,dedo.cel)){dedo.cel=p;dedo.andou=true;dirty=true}
}
function sobeDedo(id,cancela){
  if(!dedo||dedo.id!==id)return;const d=dedo;dedo=null;dirty=true;
  if(d.tipo==="mapa"){mapUp(cancela);return}
  if(d.tipo==="pinta"){if(JSON.stringify(undo[undo.length-1])===JSON.stringify(project)){undo.pop();redo=d.redo}else if(cancela)history("undo");sujo();return}
  if(cancela||!d.cel)return;if(d.tipo==="move"){larga(d,d.cel);sujo();return}
  const n=undo.length;comDesfazer(()=>apply(...d.cel));sound(undo.length>n||n===100?"push":"move");sujo();
}
function volta(){ // botão voltar do aparelho; false quando é para sair do editor
  if(lista){lista=null;sujo();return true}if(gaveta){gaveta=false;sujo();return true}
  if(linking){linking=null;spot=null;sujo();return true}return false;
}
return {sujo,desenha,corpo,pintaTeclas:g=>{monta();pintaTeclas(g)},desce,anda,sobeDedo,volta,aviso,pergunta,fecha(){lista=null;gaveta=false;dedo=null},get versao(){monta();return vt},
  get estado(){monta();return {teclas:teclas.concat(gaveta&&gaveta.teclas||[],aba?[aba]:[]).map(t=>({x:t.x,y:t.y,w:t.w,h:t.h,nome:t.nome||"",on:!!t.on,off:!!t.off})),lista:lista&&lista.itens.map((t,i)=>({nome:t[0],y:linhaDe(i)+8})),titulo:lista&&lista.t,gaveta:!!gaveta,dizeres:dizeres.map(d=>d[0]),tool,scene,linking,spot,sobe}}};
})();
