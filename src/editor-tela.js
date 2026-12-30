// ===== EDITOR NA TELINHA ===== No toque, o editor mora no aparelho: a fase fica na tela, no tamanho do jogo,
// os botões redondos viram VOLTA, REFAZ, MENU e TESTA, as teclas escolhem a peça e a telinha pequena mostra os ajustes dela.
// As regras (pintar, desfazer, mapa) são as do editor.js; aqui só tem desenho e toque. Medidas em pixels do jogo, com 0,0 no canto da fase.
const tela=(()=>{
const GLIFO={
  apaga:["......####...","....##...##..","...#...#.##..","..#.....#.##.",".#.....#...#.","##....#...##.","#.#..#...##..","##.##...##...",".##....##....","..######....."],
  move:[".......#.......","......###......",".....#####.....",".......#.......","..#....#....#..",".##....#....##.","###############",".##....#....##.","..#....#....#..",".......#.......",".....#####.....","......###......",".......#......."],
  seta:[".......#....",".......##...",".......###..","###########.","############","###########.",".......###..",".......##...",".......#...."]};
const DIGITO={0:"### #.# #.# #.# ###",1:".#. ##. .#. .#. ###",2:"### ..# ### #.. ###",3:"### ..# ### ..# ###",4:"#.# #.# ### ..# ..#",5:"### #.. ### ..# ###",6:"### #.. ### #.# ###",7:"### ..# ..# .#. .#.",8:"### #.# ### #.# ###",9:"### #.# ### ..# ###"};
const deita=r=>Array.from(r[0],(_,x)=>r.map(l=>l[x]).join("")),espelha=r=>r.map(l=>l.split("").reverse().join(""));
const SETAS=[GLIFO.seta,deita(GLIFO.seta),espelha(GLIFO.seta),deita(espelha(GLIFO.seta))];
const numero=n=>({k:3,r:[0,1,2,3,4].map(j=>String(n).split("").map(c=>DIGITO[c].split(" ")[j]).join("."))});
const PECAS=[["wall","PAREDE"],["p1","NORI"],["p2","CAJU"],["box","CAIXA"],["button","BOTAO"],["door","SAIDA"],["plate","PLACA"],["gate","PORTAO"],["key","CHAVE"],["lock","TRANCA"],["hole","BURACO"],["river","RIO"]];
const NOME={erase:"APAGA",select:"MOVE"};PECAS.forEach(([k,n])=>NOME[k]=n);
const PINTA=["wall","hole","river","erase"]; // estas pintam na hora; as outras seguem o dedo e ficam onde ele soltar
let teclas=[],casas=[],dizeres=[],lista=null,dedo=null,feito="",vt=0,assina="",v=0,memo={};
const sujo=()=>{v++;dirty=true};
const limpo=t=>String(t).normalize("NFD").replace(/[\u0300-\u036f“”]/g,"").replace(/→/g,">").toUpperCase();
function quebra(t,n){const out=[""];for(const p of limpo(t).split(" ")){const i=out.length-1;if(!out[i])out[i]=p;else if(out[i].length+1+p.length<=n)out[i]+=" "+p;else out.push(p)}return out}
function aviso(t){if(t)toast(...quebra(t.replace(/\.$/,""),18))}
const soa=()=>sound("move");

// ---- O que cada peça tem para ajustar: até 4 teclas principais e 2 menores
function marcado(k){return selected&&selected.kind===k?current()[k+"s"][selected.index]:null}
function gira(n,min,max){return n>=max?min:n+1}
const mini=(k,nome)=>({peca:k,nome});
function ajustes(){ // a: as quatro casas da esquerda; b: as duas da direita
  const l=current(),k=tool,sim=SYMBOLS.map((r,n)=>({glifo:{r,k:2},nome:"SIMBOLO "+(n+1),on:symbol===n,f:()=>{
    symbol=n;const g=k==="gate"&&marcado("gate");if(g)comDesfazer(()=>g[2]=n);sujo()}}));
  if(k==="plate")return {a:sim,b:[]};
  if(k==="gate"){
    const g=marcado("gate"),fica=g?g[4]:trava,b=[Object.assign(mini("gate",fica?"FICA":"FECHA"),{f:()=>{trava=fica?0:1;if(g)comDesfazer(()=>g[4]=trava);aviso(trava?"Fica aberto":"Fecha sozinho");sujo()}})],n=g?l.plates.filter(p=>p[2]===g[2]).length:0;
    if(g&&(n>1||g[3]>1))b.push({peca:"plate",n:g[3],nome:"PLACAS",f:()=>{comDesfazer(()=>g[3]=gira(g[3],1,Math.max(1,n)));sujo()}});
    return {a:sim,b};
  }
  if(k==="river")return {a:SETAS.map((r,n)=>({glifo:{r,k:2},nome:"RUMO "+(n+1),on:flowDir===n,f:()=>{flowDir=n;sujo()}})),b:[]};
  if(k==="door"){
    const d=marcado("door"),b=[];
    if(scene.list!=="friends")b.push(Object.assign(mini("door","LIGA"),{f:()=>ligar(l,exit)}));
    if(d&&l.buttons.length)b.push({peca:"box",n:d[2],nome:"CAIXAS",f:()=>{comDesfazer(()=>d[2]=gira(d[2],0,l.buttons.length));sujo()}});
    return {a:EXITS.map(n=>({glifo:numero(n),nome:"SAIDA "+n,on:(d?d[3]:exit)===n,f:()=>{exit=n;if(d)comDesfazer(()=>d[3]=n);sujo()}})),b};
  }
  return {a:[],b:[]};
}
// Uma frase curta com o que falta para a fase funcionar.
function falta(){
  const l=current();if(!l.players[0])return "FALTA O NORI";if(!l.players[1])return "FALTA A CAJU";if(!l.doors.some(d=>d[3]))return "FALTA UMA SAIDA";
  if(l.buttons.length>l.boxes.length)return "FALTA CAIXA";if(l.doors.some(d=>d[2]>l.buttons.length))return "FALTA BOTAO";
  if([0,1,2,3].some(c=>Math.max(0,...l.gates.filter(g=>g[2]===c).map(g=>g[3]))>l.plates.filter(p=>p[2]===c).length))return "FALTA PLACA";
  if(l.locks.length>l.keys.length)return "FALTA CHAVE";
  return {erase:"TOQUE PARA APAGAR",select:"ARRASTE UMA PECA"}[tool]||"PRONTA PARA TESTAR";
}
function escolhe(k){tool=k;selected=null;soa();sujo()}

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
function abreLista(t,itens){lista={t:t?quebra(t,14):[],itens};toastEnd=0;sujo()}
function menu(){
  const l=isLevel();soa();abreLista("",[["CONTINUAR",()=>{}],l?["FASES",()=>openMap(scene.list,current().id)]:["NOVA FASE",novaFase],["NOME DA FASE",renomeia],["COMPARTILHAR",envia],["LER QR",scanLevel],["GRADE: "+(grid?"SIM":"NAO"),()=>{grid=!grid}],["PROJETO",projeto],["SAIR",()=>api.leave()]]);
}
function projeto(){abreLista("PROJETO",[["SALVAR",()=>$("save").onclick()],["ABRIR",()=>$("open").onclick()],["EXPORTAR JOGO",()=>$("export").onclick()],["REFAZER ORIGINAL",()=>$("original").onclick()],["VOLTAR",menu]])}
function pergunta(t,f){sound("move");abreLista(t,[["SIM",f],["NAO",()=>{}]])}

// ---- Teclas e visor. O lugar vem do aparelho; aqui se decide o que cada um faz.
function abreCom(k){const l=mapSel();if(!l||linking){sound("bump");return}openLevelOf(l);if(k)escolhe(k)}
function monta(){
  const q=[v,VW,VH,OX,OY,S,settings.contrast].join();if(q===feito)return;feito=q;
  const L=APARELHO.layout(true),m=isMap();teclas=[];casas=[];dizeres=[];
  for(const [k,n] of APARELHO.TECLAS.concat(APARELHO.FERRAMENTAS))teclas.push(Object.assign({k,arte:n,nome:k==="fases"?"FASES":NOME[k],on:k==="fases"?m:!m&&tool===k,
    f:k==="fases"?()=>{if(m)abreCom();else openMap(scene.list,current().id)}:()=>{if(m)abreCom(k);else escolhe(k)}},L.teclas[k]));
  const V=L.visor,casa=(x,y,w,h,t)=>casas.push(Object.assign({visor:[x,y,w,h],x:V.x+x*V.k,y:V.y+y*V.k,w:w*V.k,h:h*V.k},t));
  if(m){
    const a=acoesMapa(),mais=a.length>6?a.slice(5):[],b=mais.length?a.slice(0,5).concat([["MAIS",()=>abreLista("",mais.filter(t=>t[1]).concat([["VOLTAR",()=>{}]]))]]):a;
    const n=b.length>3?2:1,h=n>1?24:Math.floor(72/b.length);b.forEach(([nome,f],i)=>casa(n>1?(i&1)*54:0,(n>1?i>>1:i)*h,n>1?54:108,h,{nome,off:!f,f:f||(()=>{})}));
  }else{
    const {a,b}=ajustes();a.forEach((t,i)=>casa((i&1)*34,(i>>1)*36,34,36,t));b.forEach((t,i)=>casa(68,i*36,40,36,t));
    if(!a.length)dizeres.push(NOME[tool],...quebra(falta(),14));else if(tool==="door"&&b.length<2)dizeres.push(destino());
  }
  const s=JSON.stringify([teclas,casas,dizeres,settings.contrast]);if(s!==assina){assina=s;vt++}
}
function destino(){const to=project[scene.list].find(x=>x.id===current().next[exit]);return to?"> "+limpo(to.name).replace(/[^A-Z ]/g,"").trim().slice(0,5):"SEM FIM"}

// ---- Desenho do visor: 108×72 pontos, só com as duas cores do jogo.
const quadro=(g,x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
const largura=s=>[...s].reduce((n,c)=>n+(LETRAS[c]?LETRAS[c][0].length+1:3),-1);
const pontos=(g,r,x,y,k,cor)=>r.forEach((l,j)=>{for(let i=0;i<l.length;i++)if(l[i]==="#")quadro(g,x+i*k,y+j*k,k,k,cor)});
function escreve(g,s,cx,y,cor){let x=Math.round(cx-largura(s)/2);for(const c of s){const l=LETRAS[c];if(!l){if(c===">")pontos(g,["#..",".#.","..#",".#.","#.."],x,y,1,cor);x+=c===">"?4:3;continue}pontos(g,l,x,y,1,cor);x+=l[0].length+1}}
function peca(g,k,x,y){
  if(k==="wall"){g.save();g.beginPath();g.rect(x,y,16,16);g.clip();quadro(g,x,y,16,16,DARK);g.drawImage(sprites["fundoemblocos.png"],x,y);g.restore();return}
  const im=SPR[k]?sprites[SPR[k]]:k==="river"?art.river[flowDir][0]:k==="plate"?art.plate:k==="gate"?art.gate:art[k];if(im)g.drawImage(im,x,y);
}
let vidrinho=null;
function visor(){
  const c=vidrinho||(vidrinho=document.createElement("canvas"));c.width=108;c.height=72;const g=c.getContext("2d");quadro(g,0,0,108,72,LIGHT);
  for(const t of casas){
    const [x,y,w,h]=t.visor,cor=t.on?LIGHT:DARK,cx=x+w/2;if(x+w<108)quadro(g,x+w-1,y,1,h,DARK);if(y+h<72)quadro(g,x,y+h-1,w,1,DARK);if(t.on)quadro(g,x+2,y+2,w-5,h-5,DARK);
    if(t.off)g.globalAlpha=.35;
    if(t.glifo){const {r,k}=t.glifo;pontos(g,r,Math.round(cx-.5-r[0].length*k/2),Math.round(y+h/2-.5-r.length*k/2),k,cor)}
    else if(t.peca&&t.n!==undefined){peca(g,t.peca,x+4,y+10);const m=numero(t.n);pontos(g,m.r,x+24+(t.n>9?-2:2),y+10,t.n>9?2:3,cor)}
    else if(t.peca){peca(g,t.peca,x+12,y+5);escreve(g,t.nome,cx,y+25,cor)}
    else if(largura(t.nome)<=w-4)escreve(g,t.nome,cx,Math.round(y+h/2-3.5),cor);
    else{const p=t.nome.split(" ");p.forEach((s,i)=>escreve(g,s,cx,Math.round(y+h/2-p.length*4.5+i*9),cor))}
    g.globalAlpha=1;
  }
  if(!casas.length){const n=dizeres.length;peca(g,tool==="erase"||tool==="select"?"none":tool,46,8);if(GLIFO[{erase:"apaga",select:"move"}[tool]])pontos(g,GLIFO[{erase:"apaga",select:"move"}[tool]],47,8,1,DARK);
    escreve(g,dizeres[0],54,29,DARK);quadro(g,14,39,80,1,DARK);dizeres.slice(1).forEach((s,i)=>escreve(g,s,54,(n>2?45:50)+i*10,DARK))}
  else if(dizeres.length)escreve(g,dizeres[0],88,51,DARK);
  if(settings.contrast<100){g.fillStyle=veil(settings.contrast);g.fillRect(0,0,108,72)}
  return c;
}
// O corpo com a tecla acesa e o visor. Um canvas só: quando muda, volta o pedaço da tecla antiga e pinta a nova.
function corpo(base){
  monta();if(memo.base===base&&memo.vt===vt)return memo;
  const A=APARELHO.A,c=memo.canvas||document.createElement("canvas"),g=c.getContext("2d"),b=base.canvas;
  if(memo.base!==base){c.width=b.width;c.height=b.height;g.drawImage(b,0,0);memo={base,canvas:c,acesa:null,layout:base.layout,sombra:base.sombra,vidro:base.vidro}}
  const t=teclas.find(t=>t.on),k=t?t.k:null;
  if(memo.acesa!==k){
    if(memo.acesa){const [x,y,l]=A.teclas[memo.acesa],m=Math.ceil(30*A.u),X=Math.max(0,x-m),Y=Math.max(0,y-m),W=Math.min(A.W,x+l+m)-X,H=Math.min(A.H,y+l+m)-Y;g.drawImage(b,X,Y,W,H,X,Y,W,H)}
    if(t){const l=APARELHO.luzDaTecla(k,t.arte);g.globalCompositeOperation="lighter";g.drawImage(l.canvas,l.x,l.y);g.globalCompositeOperation="source-over"}memo.acesa=k;
  }
  const {x,y,w,h}=A.visor;g.imageSmoothingEnabled=false;g.drawImage(visor(),x,y,w,h);g.imageSmoothingEnabled=true;if(!A.sombrinha)A.sombrinha=APARELHO.sombra(108,72,1.3,.5);g.drawImage(A.sombrinha,x,y,w,h);
  memo.vt=vt;return memo;
}
function mira(g,x,y){g.fillStyle="rgba(5,27,44,.2)";g.fillRect(x,0,16,y);g.fillRect(x,y+16,16,208-y-16);g.fillRect(0,y,x,16);g.fillRect(x+16,y,320-x-16,16)}
function desenha(){
  monta();const g=ctx2();
  if(isMap()){
    backdrop("edmapa",FRAME);pintaMapa(g);font("<",40,18,"dark",g);font(">",280,18,"dark",g);
    for(const [on,t,X] of [[page>0,"<",0],[podePagina(1),">",304]])if(on){g.fillStyle=DARK;g.fillRect(X,90,16,20);font(t,X+8,92,"light",g)}
  }else{
    const l=current();backdrop("ed"+v,l.walls);g.save();g.beginPath();g.rect(0,0,WIDTH,HEIGHT);g.clip();
    font(l.name,160,0,"light",g);pintaPecas(l,g);
    if(grid){g.fillStyle="rgba(5,27,44,.27)";for(let x=16;x<320;x+=16)g.fillRect(x,0,1/S,208);for(let y=16;y<208;y+=16)g.fillRect(0,y,320,1/S)}
    const s=selected&&l[selected.kind+"s"]&&l[selected.kind+"s"][selected.index];if(s&&!dedo){frame(s[0]*16-1,s[1]*16-1,18,18,LIGHT,g);frame(s[0]*16-2,s[1]*16-2,20,20,DARK,g)}
    if(dedo&&dedo.cel){
      const x=dedo.cel[0]*16,y=dedo.cel[1]*16,k=dedo.tipo==="move"?dedo.peca.tool:tool;mira(g,x,y);
      if(dedo.tipo!=="pinta"){quadro(g,x,y,16,16,LIGHT);k==="plate"||k==="gate"?g.drawImage((k==="plate"?art.plateTag:art.gateTag)[dedo.peca?dedo.peca.item[2]:symbol],x,y):peca(g,k,x,y)}
      frame(x-1,y-1,18,18,LIGHT,g);frame(x-2,y-2,20,20,DARK,g);
    }
    g.restore();
  }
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
const celula=(x,y)=>[Math.floor(x/16),Math.floor(y/16)],vale=p=>p[0]>=0&&p[0]<20&&p[1]>=0&&p[1]<13;
function desce(x,y,id){
  if(dedo)return false;toastEnd=0;monta();dirty=true;
  if(lista){
    if(inBox(x,y,[24,16,272,168])){let b=-1,m=99;lista.itens.forEach((_,i)=>{const d=Math.abs(y-linhaDe(i)-8);if(d<m){m=d;b=i}});if(m<16){const f=lista.itens[b][1];lista=null;sound("ok");f();sujo()}}
    else{lista=null;sound("back");sujo()}return false;
  }
  const h=hud.filter(h=>inBox(x,y,[h.x-h.pad,h.y-h.pad,h.w+2*h.pad,h.h+2*h.pad])).sort((a,b)=>Math.hypot(a.x+a.w/2-x,a.y+a.h/2-y)-Math.hypot(b.x+b.w/2-x,b.y+b.h/2-y))[0];
  if(h){if(h.a==="emote")menu();else if(h.a==="pause")testa();else{const u=h.a==="undo";sound((u?undo:redo).length?"undo":"bump");history(u?"undo":"redo")}return false}
  const t=teclas.concat(casas).find(t=>dentro(x,y,t));if(t){if(!t.off){if(t.visor)isMap()?sound("ok"):soa();else APARELHO.acende("t"+t.k,id,performance.now());t.f()}return false}
  if(!inBox(x,y,[-3,-5,326,211]))return false;
  if(isMap()){
    if(y>=16&&y<44){const L=["custom","levels","friends"],n=(L.indexOf(scene.list)+(x<160?2:1))%3;soa();openMap(L[n]);return false}
    if(podePagina(-1)&&inBox(x,y,[-20,70,50,60])||podePagina(1)&&inBox(x,y,[290,70,50,60])){page+=x<160?-1:1;spot=null;soa();sujo();return false}
    if(y>=140){const l=mapSel();if(spot)novaFase();else if(l&&!linking)openLevelOf(l);return false}
    dedo={id,tipo:"mapa"};mapDown({px:x,py:y});return true;
  }
  const p=celula(clamp(x,0,319),clamp(y,0,207));if(!vale(p))return false;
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
  if(lista){lista=null;sujo();return true}
  if(linking){linking=null;spot=null;sujo();return true}return false;
}
return {sujo,desenha,corpo,desce,anda,sobeDedo,volta,aviso,pergunta,fecha(){lista=null;dedo=null},get versao(){monta();return vt+":"+v},get fase(){return isLevel()?current():null},
  get estado(){monta();return {teclas:teclas.concat(casas).map(t=>({x:t.x,y:t.y,w:t.w,h:t.h,nome:t.nome||"",on:!!t.on,off:!!t.off,visor:!!t.visor})),lista:lista&&lista.itens.map((t,i)=>({nome:t[0],y:linhaDe(i)+8})),titulo:lista&&lista.t,dizeres,tool,scene,linking,spot}}};
})();
