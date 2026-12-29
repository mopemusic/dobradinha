// ===== EDITOR =====
if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){while(this.firstChild)this.removeChild(this.firstChild)}; // WebView antigo
const editor=(()=>{
const cv=$("canvas"),ctx=cv.getContext("2d"),imgs=sprites,CHAR=CHARS,eq=same;
const SPR={wall:"fundoemblocos.png",p1:"p1-animation 1-000.png",p2:"p2-animation 1-000.png",box:"caixa-animation 1-000.png",button:"botao-animation 1-000.png",door:"porta-animation 1-000.png"};
const names={start:"Início",pause:"Pausa",end:"Final"};
const DOOR_CELL=["doors","gates","locks"],FLOOR=["buttons","plates","holes","river"],LAYERS=FLOOR.concat(DOOR_CELL,["keys","boxes"]);
// ferramenta → [camada, arte]
const NEW={plate:["plates","plateTag"],gate:["gates","gateTag"],key:["keys","key"],lock:["locks","lock"],hole:["holes","hole"],river:["river","river"]};
const SYMBOL=["Círculo","Quadrado","Triângulo","Cruz"],ARROW=["→","↓","←","↑"],TITLE={levels:"História",custom:"Minhas fases",friends:"Coleção"};
let symbol=0,flowDir=0,trava=0,exit=1,page=0,spot=null,linking=null,dragNode=null;
let scene=null,tool="wall",grid=true,selected=null,undo=[],redo=[],drag=false,lastCell="",saveTimer=null,BW=352,BH=208,K=1;
const isLevel=()=>scene.type==="level",isMap=()=>scene.type==="map",current=()=>isMap()?null:isLevel()?project[scene.list][scene.index]:project.screens[scene.name];
const status=t=>{if(TELA)tela.aviso(t);else $("status").textContent=t||""};
const avisa=t=>TELA?tela.aviso(t):alert(t),pergunta=(t,f)=>{if(TELA)tela.pergunta(t,f);else if(confirm(t))f()};
const limpaNome=t=>Array.from(t).filter(c=>c===" "||CHAR.includes(c)).join("").trim().slice(0,20)||"Fase";
const keysOf=p=>p.join(","),len=t=>Array.from(t).length;
function save(){clearTimeout(saveTimer);store.set("projeto:"+PID,project)}
function changed(){clearTimeout(saveTimer);saveTimer=setTimeout(save,300)} // salva sozinho
addEventListener("pagehide",()=>{if(scene)save()});
function fixScene(){if(isMap()){if(!project[scene.list].some(l=>l.id===scene.sel))scene.sel=null;return}if(!isLevel())return;if(!project[scene.list].length)scene={type:"level",list:"levels",index:0};scene.index=Math.max(0,Math.min(scene.index,project[scene.list].length-1))}
function checkpoint(){undo.push(copy(project));if(undo.length>100)undo.shift();redo=[];changed()}
function mutate(fn){checkpoint();fn();rebuild();draw()}
function history(which){const from=which==="undo"?undo:redo,to=which==="undo"?redo:undo;if(!from.length)return;to.push(copy(project));project=from.pop();fixScene();selected=null;changed();rebuild();draw()}
function switchScene(s){scene=s;tool="wall";selected=null;lastCell="";spot=null;if(s.type!=="map")linking=null;status("");rebuild();draw()}
function makeButton(label,onClick,parent,active=false){const b=document.createElement("button");b.className="scene"+(active?" active":"");b.textContent=label;b.onclick=onClick;parent.append(b);return b}
function field(label,el,parent){const d=document.createElement("div");d.className="field";const l=document.createElement("label");l.textContent=label;d.append(l,el);parent.append(d);return el}
function input(type,value,onChange,parent,label){let e=document.createElement("input");e.type=type;e.value=value;e.onchange=()=>onChange(e.value);return field(label,e,parent)}
function select(options,value,onChange,parent,label){let e=document.createElement("select");for(const [v,t] of options)e.add(new Option(t,v));e.value=value;e.onchange=()=>onChange(e.value);return field(label,e,parent)}
function rebuild(){
 if(TELA){tela.sujo();return}
 $("maps").replaceChildren();for(const list of ["custom","friends","levels"])makeButton(TITLE[list],()=>openMap(list),$("maps"),isMap()&&scene.list===list);
 $("screens").replaceChildren();Object.entries(names).forEach(([name,title])=>makeButton(title,()=>switchScene({type:"screen",name}),$("screens"),scene.type==="screen"&&scene.name===name));
 for(const list of ["levels","custom","friends"]){$(list).replaceChildren();project[list].forEach((l,index)=>makeButton(l.name,()=>switchScene({type:"level",list,index}),$(list),isLevel()&&scene.list===list&&scene.index===index))}
 if(!project.custom.length){const p=document.createElement("p");p.className="note";p.textContent="Nenhuma ainda. Toque em + Nova.";$("custom").append(p)}
 if(!project.friends.length){const p=document.createElement("p");p.className="note";p.textContent="As fases dos amigos que você jogar ou ler por QR aparecem aqui.";$("friends").append(p)}
 $("send").disabled=!isLevel()&&!(isMap()&&mapSel());
 $("name").value=isLevel()?current().name:isMap()?"Mapa: "+TITLE[scene.list]:names[scene.name];$("name").disabled=!isLevel();
 $("delete").disabled=!isLevel()||(scene.list==="levels"&&project.levels.length===1);$("move").disabled=$("delete").disabled;$("move").textContent=scene.list==="friends"?"→ Minhas":scene.list==="custom"?"→ História":"→ Minhas";$("duplicate").disabled=!isLevel();$("up").disabled=!isLevel()||scene.index===0;$("down").disabled=!isLevel()||scene.index===project[scene.list].length-1;
 $("undo").disabled=!undo.length;$("redo").disabled=!redo.length;
 const tools=isMap()?[]:isLevel()?[["wall","Parede"],["p1","Nori"],["p2","Caju"],["box","Caixa"],["button","Botão"],["door","Porta de saída"],["plate","Botão de portão"],["gate","Portão"],["key","Chave"],["lock","Porta com chave"],["hole","Buraco"],["river","Rio"],["select","Selecionar"],["erase","Apagar"]]:[["wall","Parede"],["p1","Nori"],["p2","Caju"],["box","Caixa"],["button","Botão"],["door","Porta"],["text","Texto / botão"],["select","Selecionar"],["erase","Apagar"]];
 $("tools").replaceChildren();for(const [k,label] of tools){const b=document.createElement("button");b.className="tool"+(tool===k?" active":"");const src=iconOf(k);if(src)b.append(picture(src));b.append(document.createTextNode(label));b.onclick=()=>{tool=k;selected=null;rebuild();draw()};$("tools").append(b)}
 const props=$("props");props.replaceChildren();
 if(isMap()){mapProps(props);return}
 if(isLevel())levelProps(props);
 if(!isLevel()&&(selected&&selected.kind)==="label"){
  const l=current().labels[selected.index];if(l){
   const h=document.createElement("h3");h.textContent="Texto selecionado";props.append(h);
   const txt=input("text",l.text,v=>mutate(()=>l.text=Array.from(v).filter(c=>c===" "||CHAR.includes(c)).join("").slice(0,20)),props,"Texto");txt.maxLength=20;
   input("number",l.x,v=>mutate(()=>l.x=Math.max(0,Math.min(320-len(l.text)*16,Math.round(Number(v)||0)))),props,"X (pixels)");
   input("number",l.y,v=>mutate(()=>l.y=Math.max(0,Math.min(184,Math.round(Number(v)||0)))),props,"Y (pixels)");
   select([["none","Nenhuma"],["start","Jogar"],["create","Criar (editor)"],["options","Opções"],["resume","Continuar"],["restart","Reiniciar fase"],["map","Mapa de fases"],["title","Voltar ao início"]],l.action,v=>mutate(()=>l.action=v),props,"Ação");
   select([["dark","Azul escuro"],["light","Azul claro"]],l.ink,v=>mutate(()=>l.ink=v),props,"Cor");
   const del=document.createElement("button");del.textContent="Excluir texto";del.onclick=()=>mutate(()=>{current().labels.splice(selected.index,1);selected=null});props.append(del)
  }
 }
 $("hint").textContent=isLevel()?"Clique ou arraste para pintar. Caixas podem ficar sobre botões.":"Clique para posicionar sprites e textos. Selecione um texto para alterar sua mensagem e ação.";
 const warnings=validateScene();$("issues").textContent=warnings.join(" · ");
}
const picture=src=>{const im=document.createElement("img");im.src=src;im.alt="";return im};
const artUrl={};
function iconOf(k){
 if(SPR[k])return ASSETS[SPR[k]];if(!NEW[k])return "";
 const n=k==="river"?flowDir:k==="plate"||k==="gate"?symbol:-1,id=k+n;
 if(!artUrl[id]){const a=art[NEW[k][1]];artUrl[id]=(n<0?a:k==="river"?a[n][0]:a[n]).toDataURL()}
 return artUrl[id];
}
function note(t,props){const p=document.createElement("p");p.className="note";p.textContent=t;props.append(p)}
function heading(t,props){const h=document.createElement("h3");h.textContent=t;props.append(h)}
function wide(t,fn,props,primary){const b=document.createElement("button");b.className="wide"+(primary?" primary":"");b.textContent=t;b.onclick=fn;props.append(b);return b}
function swatches(items,value,fn,props){const d=document.createElement("div");d.className="swatches";items.forEach(([v,label,src])=>{const b=document.createElement("button");b.title=label;b.setAttribute("aria-label",label);if(v===value)b.className="active";if(src)b.append(picture(src));else b.textContent=label;b.onclick=()=>fn(v);d.append(b)});props.append(d)}
function levelProps(props){
 const l=current(),k=tool;
 if(k==="key")note("Quem passar por cima carrega. Qualquer chave abre qualquer porta com chave, uma porta por chave.",props);
 if(k==="lock")note("Abre quando alguém com uma chave entra nela, e gasta essa chave.",props);
 if(k==="plate"||k==="gate"){
  heading("Ligação",props);
  const keep=symbol;swatches([0,1,2,3].map(n=>{symbol=n;return [n,SYMBOL[n],iconOf(k)]}),keep,n=>{symbol=n;rebuild();draw()},props);symbol=keep;
  note((k==="plate"?"Aperta com caixa ou personagem em cima. Abre os portões com o mesmo símbolo.":"Abre com os botões do mesmo símbolo. Em cima do rio vira comporta. Toque num portão para ajustar.")+" O símbolo só aparece aqui no editor.",props);
  const g=k==="gate"&&selected&&selected.kind==="gate"&&l.gates[selected.index];
  if(g){input("number",g[3],v=>mutate(()=>g[3]=Math.max(1,Math.min(99,Math.trunc(Number(v)||1)))),props,"Botões apertados ao mesmo tempo");select([["0","Fecha quando soltam"],["1","Fica aberto"]],String(g[4]),v=>mutate(()=>g[4]=+v),props,"Depois de abrir")}
 }
 if(k==="hole")note("Ninguém passa. Uma caixa empurrada para dentro tapa o buraco e vira chão.",props);
 if(k==="river"){heading("Correnteza",props);swatches(ARROW.map((a,n)=>[n,a]),flowDir,n=>{flowDir=n;rebuild();draw()},props);note("Arraste no sentido da água: a correnteza segue o seu dedo. Caixa na água é levada, e dá para ir em cima dela. Se a água apontar para um buraco, a caixa cai e tapa.",props)}
 if(k==="door"){
  const d=selected&&selected.kind==="door"&&l.doors[selected.index];
  note("Quem entra na porta aberta sai da fase. Pode ficar em qualquer lugar, até no meio da parede. Abre com caixas nos botões e não fecha mais; sem botões, já começa aberta.",props);
  if(d&&!d[3])note("Esta, de uma fase antiga, é só passagem. Escolha um número para ela virar saída.",props);
  heading("Número da saída",props);swatches(EXITS.map(n=>[n,String(n)]),d?d[3]:exit,n=>{exit=n;if(d)mutate(()=>d[3]=n);else{rebuild();draw()}},props);
  if(d)input("number",d[2],v=>mutate(()=>d[2]=Math.max(0,Math.min(99,Math.trunc(Number(v)||0)))),props,"Botões exigidos");
  else note("Cada porta nova exige todos os botões da fase. Toque numa porta para ajustar.",props);
  note("Portas com números diferentes podem levar a fases diferentes.",props);
  const to=project[scene.list].find(x=>x.id===l.next[exit]);note("Saída "+exit+" leva a: "+(to?to.name:"nenhuma fase"),props);
  if(scene.list!=="friends")wide(to?"Mudar destino no mapa":"Escolher no mapa a próxima fase",()=>{const link={id:l.id,exit};openMap(scene.list,l.id);linking=link;rebuild();draw()},props,!to);
 }
}
// ===== MAPA DE FASES NO EDITOR =====
function openMap(list,sel){const l=project[list].find(x=>x.id===sel);page=l?l.pos[0]:0;switchScene({type:"map",list,sel:l?l.id:null})}
const mapList=()=>project[scene.list],mapSel=()=>mapList().find(l=>l.id===scene.sel);
const pages=()=>Math.max(page,...mapList().map(l=>l.pos[0]))+1;
function createAt(list,pos,link){
 const l=blankLevel(list);l.pos=pos;checkpoint();project[list].push(l);
 const from=link&&project[list].find(x=>x.id===link.id);if(from)from.next[link.exit]=l.id;return l;
}
// Saída que a próxima ligação vai usar: a primeira que ainda não leva a lugar nenhum.
function freeExit(l){const e=goalExits(l),all=e.length?e:[1];return all.find(n=>!l.next[n])||null}
function openLevelOf(l){const list=scene.list;switchScene({type:"level",list,index:project[list].indexOf(l)})}
function mapProps(props){
 const list=mapList(),l=mapSel();
 const nav=document.createElement("div");nav.className="row";props.append(nav);
 const go=d=>{page+=d;spot=null;rebuild();draw()};
 makeButton("◀",()=>go(-1),nav).disabled=page===0;const t=document.createElement("span");t.textContent="Mapa "+(page+1)+" de "+pages();nav.append(t);makeButton("▶",()=>go(1),nav).disabled=page>98||!list.some(x=>x.pos[0]>=page);
 nav.querySelectorAll("button").forEach(b=>b.style.width="auto");
 if(linking){
  const from=list.find(x=>x.id===linking.id);
  if(!from)linking=null;
  else{
   heading(from.name+", saída "+linking.exit,props);note("Toque num lugar vazio para criar a próxima fase ali, ou numa fase que já existe para ligar nela.",props);
   if(spot)wide("Criar fase aqui",()=>{const n=createAt(scene.list,spot,linking);linking=null;openLevelOf(n)},props,true);
   wide("Cancelar",()=>{linking=null;spot=null;rebuild();draw()},props);$("hint").textContent="";$("issues").textContent="";return;
  }
 }
 if(spot){
  heading("Nova fase neste lugar",props);
  const options=[["","Nenhuma (solta)"]];list.forEach(x=>{const used=goalExits(x);(used.length?used:[1]).forEach(e=>{if(!x.next[e])options.push([x.id+"|"+e,x.name+" · saída "+e])})});
  const from=l&&freeExit(l),e=select(options,from?l.id+"|"+from:"",()=>{},props,"Quem leva até ela");
  wide("Criar fase aqui",()=>{const [id,n]=e.value.split("|"),made=createAt(scene.list,spot,id?{id,exit:+n}:null);openLevelOf(made)},props,true);
 }else if(l){
  heading(l.name,props);wide("Editar fase",()=>openLevelOf(l),props,true);
  const used=goalExits(l),all=scene.list==="friends"?[]:EXITS.filter(e=>used.includes(e)||l.next[e]||(!used.length&&e===1));
  for(const e of all){
   select([["","Nenhuma"]].concat(list.filter(x=>x!==l).map(x=>[x.id,x.name])),l.next[e]||"",v=>mutate(()=>{if(v)l.next[e]=v;else delete l.next[e]}),props,"Saída "+e+" leva a");
   if(!l.next[e])wide("Criar fase da saída "+e,()=>{linking={id:l.id,exit:e};rebuild();draw()},props);
  }
  wide("Excluir fase",()=>removeLevel(scene.list,list.indexOf(l)),props).disabled=scene.list==="levels"&&list.length===1;
 }
 $("hint").textContent=scene.list==="friends"?"Arraste uma fase para mudar de lugar. Para juntar a uma história sua, abra a fase e use “→ Minhas”.":"Toque num lugar vazio para pôr uma fase nova ali. Arraste uma fase para mudar de lugar. Toque de novo na fase escolhida para editar.";
 const open=reachable(),lost=scene.list==="levels"?list.filter(x=>!open.has(x.id)):[];
 $("issues").textContent=lost.length?"Sem caminho até: "+lost.map(x=>x.name).join(", ")+".":"";
}
function reachable(){const list=project.levels,open=new Set([list[0].id]),todo=[list[0]];while(todo.length){const l=todo.pop();for(const e in l.next)if(!open.has(l.next[e])){open.add(l.next[e]);todo.push(list.find(x=>x.id===l.next[e]))}}return open}
function removeLevel(list,i){
 pergunta("Excluir "+project[list][i].name+"?",()=>{
  checkpoint();project[list].splice(i,1);fixWorld(project);
  if(isMap()){scene.sel=null;rebuild();draw()}else{fixScene();switchScene(scene)}
 });
}
const nodeAt=(x,y)=>mapList().find(l=>l.pos[0]===page&&Math.abs(x-l.pos[1])<=18&&Math.abs(y-l.pos[2])<=18);
function mapDown(p){
 const n=nodeAt(p.px,p.py);
 if(linking){
  const from=mapList().find(l=>l.id===linking.id);
  if(n&&n!==from){const e=linking.exit;linking=null;spot=null;scene.sel=from.id;mutate(()=>from.next[e]=n.id);status(from.name+", saída "+e+" → "+n.name);return}
  if(n)return;
 }
 if(n){dragNode={l:n,x:p.px-n.pos[1],y:p.py-n.pos[2],sx:p.px,sy:p.py,from:n.pos,again:scene.sel===n.id&&!spot};scene.sel=n.id;spot=null}
 else if(scene.list==="friends"){spot=null;scene.sel=null}
 else{const s=snapPos(page,p.px,p.py);if(freeAt(mapList(),s))spot=s;else{spot=null;status("Muito perto de outra fase.")}}
 rebuild();draw();
}
function mapMove(p){
 const d=dragNode;if(!d)return;
 if(!d.on){if(Math.hypot(p.px-d.sx,p.py-d.sy)<5)return;d.on=true;checkpoint()}
 d.l.pos=snapPos(page,p.px-d.x,p.py-d.y);draw();
}
function mapUp(cancel){
 const d=dragNode;dragNode=null;if(!d)return;
 if(d.on){if(cancel||!freeAt(mapList(),d.l.pos,d.l)){d.l.pos=d.from;undo.pop();status(cancel?"":"Muito perto de outra fase.")}changed();rebuild();draw()}
 else if(d.again&&!cancel)openLevelOf(d.l);
}
function drawEditorMap(){
 BW=320;BH=200;size();ctx.setTransform(K,0,0,K,0,0);ctx.imageSmoothingEnabled=false;
 ctx.fillStyle=LIGHT;ctx.fillRect(0,0,320,200);tiled("tiledbackground.png",0,0,320,200,.05);for(const r of FRAME)tiled("fundoemblocos.png",...r);
 pintaMapa(ctx);
}
function pintaMapa(ctx){
 const l=mapList();font(TABNAME[scene.list],160,18,"dark",ctx);
 if(grid){ctx.fillStyle="#051b2c33";const [a,b,c,d]=MAPBOX;for(let x=a;x<=b;x+=16)for(let y=c;y<=d;y+=16)ctx.fillRect(x,y,1,1)}
 drawWorld(ctx,l.map(x=>({id:x.id,name:x.name,pos:x.pos,next:x.next,open:true,done:true})),page,scene.sel,0,false);
 // número da saída no começo de cada caminho, quando a fase tem mais de uma
 for(const x of l){if(x.pos[0]!==page)continue;const e=Object.keys(x.next);if(e.length<2)continue;e.forEach(n=>{if(!l.some(t=>t.id===x.next[n]))return;const c=route(l,x,n)[1],X=x.pos[1]+Math.sign(c[0]-x.pos[1])*25,Y=x.pos[2]+Math.sign(c[1]-x.pos[2])*25;ctx.fillStyle=LIGHT;ctx.fillRect(X-6,Y-7,12,14);font(n,X,Y-8,"dark",ctx)})}
 const from=linking&&l.find(x=>x.id===linking.id);
 if(spot){const X=spot[1]-16,Y=spot[2]-16;ctx.fillStyle=LIGHT;ctx.fillRect(X,Y,32,32);frame(X,Y,32,32,DARK,ctx);frame(X+2,Y+2,28,28,DARK,ctx);font("+",spot[1],spot[2]-8,"dark",ctx)}
 const s=from||mapSel();if(s)font(s.name.slice(0,17),160,143,"dark",ctx);
 font(linking?"SAIDA "+linking.exit+" LEVA A...":spot?"NOVA FASE AQUI":s?"EDITAR":"TOQUE NO MAPA",160,164,"dark",ctx);
}
function validateScene(){
 if(isMap())return [];const l=current(),out=[];
 if(isLevel()){
  if(l.players.some(p=>!p))out.push("Os dois jogadores precisam de posição.");
  if(!l.doors.some(d=>d[3]))out.push("Adicione pelo menos uma porta de saída.");
  if(l.doors.some(d=>d[2]>l.buttons.length))out.push("Há uma porta que exige mais botões do que existem.");
  if(l.buttons.length>l.boxes.length)out.push("Há mais botões que caixas.");
  for(let c=0;c<4;c++){
   const has=k=>l[k].filter(a=>a[2]===c),need=Math.max(0,...has("gates").map(g=>g[3]));
   if(need>has("plates").length)out.push("O portão "+SYMBOL[c].toLowerCase()+" precisa de "+need+" botão(ões) do mesmo símbolo.");
  }
  if(l.locks.length>l.keys.length)out.push("Há mais portas com chave do que chaves.");
  if(scene.list==="levels"&&!reachable().has(l.id))out.push("Nenhuma saída leva a esta fase: ligue no mapa.");
 }else{
  if(!l.labels.some(x=>x.action!=="none"))out.push("Esta tela não possui ação de navegação.");
  if(scene.name==="start"&&!l.labels.some(x=>x.action==="start"))out.push("Sem botão Jogar.");
  if(scene.name==="start"&&!l.labels.some(x=>x.action==="create"))out.push("Sem botão Criar: o editor ficará inacessível.");
 }
 return out;
}
function wallRemove(l,x,y){const X=x*16,Y=y*16;const out=[];for(const [a,b,w,h] of l.walls){
 const c=Math.max(a,X),d=Math.max(b,Y),e=Math.min(a+w,X+16),f=Math.min(b+h,Y+16);
 if(c>=e||d>=f){out.push([a,b,w,h]);continue}
 if(d>b)out.push([a,b,w,d-b]);if(f<b+h)out.push([a,f,w,b+h-f]);if(c>a)out.push([a,d,c-a,f-d]);if(e<a+w)out.push([e,d,a+w-e,f-d])
 }l.walls=out}
function removeTile(l,x,y,keep=[]){
 wallRemove(l,x,y);const p=[x,y];
 if(isLevel()){l.players=l.players.map(a=>eq(a,p)?null:a);for(const k of LAYERS)if(!keep.includes(k))l[k]=l[k].filter(a=>!eq(a,p))}
 else{l.decor=l.decor.filter(a=>a.x!==x||a.y!==y);l.labels=l.labels.filter(a=>!(x*16>=a.x&&x*16<a.x+len(a.text)*16&&y*16>=a.y&&y*16<a.y+16))}
}
// O que pode dividir a mesma célula: caixa sobre botão ou boiando no rio; gente e chave sobre botão. O resto sai do lugar.
const CONVIVE={button:["boxes","keys"],plate:["boxes","keys"],river:["boxes","gates"],gate:["river"],box:["buttons","plates","river"],p1:["buttons","plates"],p2:["buttons","plates"],key:["buttons","plates"]};
function abre(l,t,x,y){const who=l.players.slice();removeTile(l,x,y,CONVIVE[t]||[]);if(t==="button"||t==="plate")l.players=who}
function labelAt(x,y){return current().labels.findIndex(l=>x>=l.x&&x<l.x+len(l.text)*16&&y>=l.y&&y<l.y+16)}
function apply(x,y,px,py){
 const l=current(),p=[x,y];if(y<0||y>12||x<(isLevel()?-1:0)||x>(isLevel()?20:19))return;
 if(tool==="select"){
  if(isLevel()){const i=l.doors.findIndex(a=>eq(a,p)),g=l.gates.findIndex(a=>eq(a,p));selected=null;
   if(i>=0){tool="door";exit=l.doors[i][3]||exit;selected={kind:"door",index:i}}else if(g>=0){tool="gate";symbol=l.gates[g][2];selected={kind:"gate",index:g}}}
  else {const i=labelAt(px,py);selected=i>=0?{kind:"label",index:i}:null}
  rebuild();draw();return
 }
 if(tool==="text"&&!isLevel()){
  const i=labelAt(px,py);
  if(i>=0){selected={kind:"label",index:i};rebuild();draw();return}
  l.labels.push({text:"TEXTO",x:Math.min(240,Math.max(0,x*16)),y:Math.min(184,y*16),action:"none",ink:"dark"});selected={kind:"label",index:l.labels.length-1};rebuild();draw();return
 }
 if(tool==="door"&&isLevel()){
  let i=l.doors.findIndex(a=>eq(a,p));if(i>=0){exit=l.doors[i][3]||exit;selected={kind:"door",index:i};rebuild();draw();return}
 }
 if(tool==="gate"&&isLevel()){const i=l.gates.findIndex(a=>eq(a,p)&&a[2]===symbol);if(i>=0){selected={kind:"gate",index:i};rebuild();draw();return}}
 if(isLevel()&&(NEW[tool]||tool==="door")&&(x<0||x>19)){status("Fora da fase não aparece no jogo.");return}
 const nb=isLevel()?l.buttons.length:0;
 if(tool==="erase"){removeTile(l,x,y);selected=null;}
 else if(tool==="wall"){removeTile(l,x,y);l.walls.push([x*16,y*16,16,Math.min(16,200-y*16)]);selected=null}
 else if(isLevel()){
  abre(l,tool,x,y);selected=null;
  if(tool==="p1"||tool==="p2")l.players[tool==="p1"?0:1]=p;
  if(tool==="box")l.boxes.push(p);
  if(tool==="button")l.buttons.push(p);
  if(tool==="door"){l.doors.push([x,y,l.buttons.length,exit]);selected={kind:"door",index:l.doors.length-1}}
  if(tool==="hole")l.holes.push(p);
  if(tool==="river")l.river.push([x,y,flowDir]);
  if(tool==="plate")l.plates.push([x,y,symbol]);if(tool==="key"||tool==="lock")l[NEW[tool][0]].push([x,y,0]);
  if(tool==="gate"){l.gates.push([x,y,symbol,Math.max(1,l.plates.filter(a=>a[2]===symbol).length),trava]);selected={kind:"gate",index:l.gates.length-1}}
 }else{wallRemove(l,x,y);l.decor=l.decor.filter(a=>a.x!==x||a.y!==y);if(SPR[tool])l.decor.push({sprite:SPR[tool],x,y})}
 // Porta que exigia todos os botões continua exigindo todos.
 if(isLevel()&&l.buttons.length!==nb)l.doors.forEach(d=>{if(d[3]&&d[2]===nb)d[2]=l.buttons.length});
 rebuild();draw()
}
function pointer(e){const r=cv.getBoundingClientRect(),px=Math.floor((e.clientX-r.left)*BW/r.width)-(isLevel()?16:0),py=Math.floor((e.clientY-r.top)*BH/r.height);return {x:Math.floor(px/16),y:Math.floor(py/16),px,py}}
cv.onpointerdown=e=>{if(e.button!==0)return;cv.setPointerCapture(e.pointerId);const p=pointer(e);if(isMap()){mapDown(p);return}drag=true;lastCell="";checkpoint();lastCell=keysOf([p.x,p.y]);apply(p.x,p.y,p.px,p.py)};
cv.onpointermove=e=>{const p=pointer(e);if(isMap()){mapMove(p);return}status("Célula "+p.x+", "+p.y);if(!drag||["p1","p2","select","text","door","gate"].includes(tool))return;const k=keysOf([p.x,p.y]);if(k!==lastCell){
  if(tool==="river"&&lastCell){ // a correnteza aponta para onde o dedo vai
   const [a,b]=lastCell.split(",").map(Number),dx=p.x-a,dy=p.y-b,d=Math.abs(dx)>=Math.abs(dy)?(dx>0?0:2):(dy>0?1:3);
   flowDir=d;const last=current().river.find(t=>eq(t,[a,b]));if(last)last[2]=d;
  }
  lastCell=k;apply(p.x,p.y,p.px,p.py)}};
cv.onpointerup=cv.onpointercancel=e=>{if(isMap())mapUp(e.type==="pointercancel");drag=false;lastCell=""};
function sprite(name,x,y,g=ctx){let im=imgs[name];if(im&&im.complete&&im.naturalWidth)g.drawImage(im,x,y)}
function tiled(name,x,y,w,h,alpha=1){const im=imgs[name];if(!im||!im.naturalWidth)return;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.fillStyle=ctx.createPattern(im,"repeat");ctx.fillRect(0,0,w,h);ctx.restore()}
function text(t,x,y,ink){const im=ink==="light"?lightFont:darkFont;if(!im)return;Array.from(t).forEach((c,i)=>{const k=CHAR.indexOf(c);if(k>=0)ctx.drawImage(im,(k%8)*16,Math.floor(k/8)*16,16,16,x+i*16,y,16,16)})}
function pintaPecas(l,ctx){
  l.river.forEach(p=>blit(art.river[p[2]][0],p[0]*16,p[1]*16,ctx));l.holes.forEach(p=>blit(art.hole,p[0]*16,p[1]*16,ctx));
  l.plates.forEach(p=>blit(art.plateTag[p[2]],p[0]*16,p[1]*16,ctx));l.gates.forEach(p=>{const r=l.river.find(q=>eq(q,p));blit((r?art.sluiceTag[r[2]%2]:art.gateTag)[p[2]],p[0]*16,p[1]*16,ctx)});for(const k of ["lock","key"])l[k+"s"].forEach(p=>blit(art[k],p[0]*16,p[1]*16,ctx));
l.buttons.forEach(p=>sprite(SPR.button,p[0]*16,p[1]*16,ctx));l.boxes.forEach(p=>l.river.some(q=>eq(q,p))?blit(art.float,p[0]*16,p[1]*16,ctx):sprite(SPR.box,p[0]*16,p[1]*16,ctx));l.doors.forEach(p=>{sprite(SPR.door,p[0]*16,p[1]*16,ctx);if(p[3]&&(tool==="door"||l.doors.some(d=>d[3]>1)))font(String(p[3]),p[0]*16+11,p[1]*16,"light",ctx)});l.players.forEach((p,i)=>{if(p)sprite(SPR["p"+(i+1)],p[0]*16,p[1]*16,ctx)});
}
function draw(){
 if(TELA){tela.sujo();return}
 if(isMap()){drawEditorMap();return}
 const l=current(),off=isLevel()?16:0;BW=isLevel()?352:320;BH=isLevel()?208:200;size();ctx.setTransform(K,0,0,K,0,0);ctx.imageSmoothingEnabled=false;
 ctx.fillStyle="#17364c";ctx.fillRect(0,0,BW,BH);ctx.save();ctx.translate(off,0);
 ctx.fillStyle="#8bc8fe";ctx.fillRect(0,0,320,200);tiled("tiledbackground.png",0,0,320,200,.05);
 for(const r of l.walls)tiled("fundoemblocos.png",...r);
 if(isLevel()){
  text(l.name,160-len(l.name)*8,0,"light");
  pintaPecas(l,ctx);
 }else{for(const d of l.decor)sprite(d.sprite,d.x*16,d.y*16);for(const a of l.labels)text(a.text,a.x,a.y,a.ink)}
 if(grid){ctx.fillStyle="#051b2c55";for(let x=-off;x<320+off;x+=16)ctx.fillRect(x,0,1/K,BH);for(let y=0;y<BH;y+=16)ctx.fillRect(-off,y,BW,1/K)}
 if(isLevel()){ctx.strokeStyle="#ffdf8b";ctx.lineWidth=1;ctx.strokeRect(-.5,.5,321,200)}
 if(selected){let a=selected.kind==="label"?l.labels[selected.index]:l[selected.kind+"s"][selected.index];if(a){ctx.strokeStyle="#ffdf8b";ctx.lineWidth=1;selected.kind==="label"?ctx.strokeRect(a.x+.5,a.y+.5,len(a.text)*16-1,15):ctx.strokeRect(a[0]*16+.5,a[1]*16+.5,15,15)}}
 ctx.restore()
}
function blankLevel(list){let n=project[list].length+1;const word=list==="custom"?"Minha ":"Fase ";while(project[list].some(l=>l.name===word+n))n++;return {id:newId(),next:{},pos:freeSlot(project[list]),plates:[],gates:[],keys:[],locks:[],holes:[],river:[],name:word+n,walls:[[0,0,320,16],[0,192,320,8],[0,16,16,176],[304,16,16,176]],players:[[3,5],[3,7]],boxes:[],buttons:[],doors:[]}}
$("name").onchange=e=>{if(isLevel())mutate(()=>current().name=limpaNome(e.target.value))};
$("add").onclick=()=>{ // entra no fim do caminho: a última fase passa a levar a ela
 const list=scene.list==="levels"?"levels":"custom",all=project[list],last=all[all.length-1],e=last&&freeExit(last);
 const l=createAt(list,isMap()&&scene.list===list?freeSlot(all,page):freeSlot(all),e&&!isMap()?{id:last.id,exit:e}:null);openIn(list,l);
};
const openIn=(list,l)=>switchScene({type:"level",list,index:project[list].indexOf(l)});
function duplica(list,o){checkpoint();const l=copy(o);l.name=(l.name+" copia").slice(0,20);l.id=newId();l.next={};delete l.was;const to=list==="friends"?"custom":list,i=to===list?project[list].indexOf(o)+1:project[to].length;l.pos=freeSlot(project[to]);project[to].splice(i,0,l);return [to,l]}
function mudaLista(list,l){checkpoint();const to=list==="custom"?"levels":"custom";project[list].splice(project[list].indexOf(l),1);l.next={};l.pos=freeSlot(project[to]);project[to].push(l);fixWorld(project);return [to,l]}
$("duplicate").onclick=()=>{if(isLevel())openIn(...duplica(scene.list,current()))};
$("delete").onclick=()=>{if(!isLevel()||$("delete").disabled)return;removeLevel(scene.list,scene.index)};
$("move").onclick=()=>{if(isLevel()&&!$("move").disabled)openIn(...mudaLista(scene.list,current()))};
for(const [id,delta] of [["up",-1],["down",1]])$(id).onclick=()=>{if(!isLevel())return;const a=project[scene.list],n=scene.index+delta;if(n<0||n>=a.length)return;checkpoint();[a[scene.index],a[n]]=[a[n],a[scene.index]];switchScene({type:"level",list:scene.list,index:n})};
$("undo").onclick=()=>history("undo");$("redo").onclick=()=>history("redo");$("grid").onclick=()=>{grid=!grid;$("grid").classList.toggle("active",grid);draw()};
window.addEventListener("keydown",e=>{if(mode==="editor"&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"&&!["INPUT","TEXTAREA"].includes(e.target.tagName)){e.preventDefault();history(e.shiftKey?"redo":"undo")}});
function download(name,data,type){
 if(window.App){window.App.save(name,data,type);return}
 const a=document.createElement("a"),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
function safeJSON(x){return JSON.stringify(x).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029")}
// O jogo exportado é este mesmo arquivo com o seu projeto no lugar do original.
function buildGame(){
 const p=copy(project);p.friends=[];p.id="x"+Date.now().toString(36);
 return SOURCE.replace(/(<script type="application\/json" id="project-data">)[\s\S]*?(<\/script>)/,(m,a,b)=>a+safeJSON(p)+b);
}
$("save").onclick=()=>{download("dobradinha-projeto.json",JSON.stringify(project,null,2),"application/json");status("Projeto salvo.")};
$("open").onclick=()=>pergunta("Abrir outro projeto? O atual será substituído.",()=>$("file").click());
$("file").onchange=async e=>{try{const f=e.target.files[0];if(!f)return;const p=JSON.parse(await f.text());if(!validateProject(p))throw Error("Formato de projeto inválido.");checkpoint();project=normalize(p);changed();switchScene({type:"level",list:"levels",index:0});status("Projeto aberto.")}catch(err){avisa(err.message)}finally{e.target.value=""}};
$("original").onclick=()=>pergunta(TELA?"Voltar a História ao original?":"Voltar a História e as Telas ao original? Suas fases em Minhas fases ficam.",()=>{checkpoint();const {custom,friends}=project;project=Object.assign(copy(ORIGINAL),{custom,friends});changed();switchScene({type:"level",list:"levels",index:0});status("Original restaurado.")});
$("export").onclick=()=>{if(project.levels.some(l=>!cleanLevel(l))){avisa("Todas as fases da História precisam dos dois jogadores e de uma porta de saída.");return}download("dobradinha.html",buildGame(),"text/html");status("Jogo exportado.")};
$("test").onclick=()=>{if(isMap()){const s=mapSel(),l=s&&cleanLevel(s);if(l)startTest({level:l});else avisa(s?"Esta fase ainda precisa dos dois jogadores e de uma porta de saída.":"Escolha uma fase no mapa.");return}if(!isLevel()){startTest({screen:scene.name});return}const l=cleanLevel(current());if(!l){avisa("Posicione os dois jogadores e uma porta de saída.");return}startTest({level:l})};
 // compartilhar: a fase aberta ou a escolhida no mapa
$("send").onclick=()=>{if(!shareLevel(isMap()?mapSel():current()))avisa("Posicione os dois jogadores e uma porta de saída antes de compartilhar.")};
$("scan").onclick=scanLevel;
$("menu").onclick=()=>api.leave();
// A tela do editor também só amplia por números inteiros de pixels físicos.
function size(){
 const r=window.devicePixelRatio||1,w=$("wrap").clientWidth;if(!w)return;
 K=Math.max(1,Math.floor(Math.min(w*r/BW,Math.max(innerHeight*.72,260)*r/BH)));
 cv.width=BW*K;cv.height=BH*K;cv.style.width=cv.width/r+"px";cv.style.height=cv.height/r+"px";
 // Alinha o canto do canvas à grade de pixels físicos.
 cv.style.position="relative";cv.style.left=cv.style.top="0px";
 const b=cv.getBoundingClientRect(),off=v=>(Math.round(v*r)-v*r)/r+"px";cv.style.left=off(b.left);cv.style.top=off(b.top);
 $("editor").style.setProperty("--icon",16*Math.max(1,Math.round(1.5*r))/r+"px");
}
new ResizeObserver(()=>{if(scene)draw()}).observe($("wrap"));
/*TELA*/
const api={
 open(){
  if(!scene){if(!project.custom.length){scene={type:"level",list:"custom",index:0};project.custom.push(blankLevel("custom"))}scene={type:"level",list:"custom",index:0}}
  fixScene();rebuild();draw();
 },
 leave(){save();tela.fecha();go("start")},tela,forget(){undo=[];redo=[]},show(list,index){switchScene({type:"level",list,index})},status,buildGame,get scene(){return scene},get spot(){return spot},get linking(){return linking}
};
return api;
})();
