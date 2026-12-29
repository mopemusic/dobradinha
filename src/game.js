"use strict";
const SOURCE="<!doctype html>\n"+document.documentElement.outerHTML; // usado por "Exportar jogo"
const $=id=>document.getElementById(id);
const ASSETS=JSON.parse($("assets-data").textContent), ORIGINAL=normalize(JSON.parse($("project-data").textContent));
const TILE=16,WIDTH=320,HEIGHT=200,SPEED=100,STEP_MS=TILE/SPEED*1000,FADE_MS=1000,FLOW_MS=480,DARK="#051b2c",LIGHT="#8bc8fe";
const CHARS="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,;:?!-_~#\"'&()[]|`\\/@°+=*$£€<>";
const TOUCH=matchMedia("(pointer:coarse)").matches,TELA=TOUCH; // no toque o editor mora dentro do aparelho
const copy=o=>JSON.parse(JSON.stringify(o)), same=(a,b)=>!!a&&!!b&&a[0]===b[0]&&a[1]===b[1], keyOf=p=>p[0]+","+p[1];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem("1bit:"+k));return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem("1bit:"+k,JSON.stringify(v))}catch(e){}}};

// ===== PROJETO =====
function validateProject(p){
  return !!p&&p.format==="1bit-project"&&[1,2,3].includes(p.version)&&Array.isArray(p.levels)&&p.levels.length>0&&
    p.levels.concat(p.custom||[],p.friends||[]).every(l=>l&&typeof l.name==="string"&&["walls","players","boxes","buttons","doors"].every(k=>Array.isArray(l[k]))&&l.players.length===2)&&
    ["start","pause","end"].every(k=>p.screens&&p.screens[k]&&["walls","decor","labels"].every(a=>Array.isArray(p.screens[k][a])));
}
// Projetos salvos pelo editor antigo (versão 1) ganham os botões novos.
function normalize(p){
  for(const k of ["custom","friends"])if(!Array.isArray(p[k]))p[k]=[];
  if(p.version===1){
    for(const l of p.screens.start.labels)if(l.text==="1BIT"){l.text="DOBRADINHA";l.x=80}
    const put=(s,text,action)=>{
      const L=p.screens[s].labels;if(L.some(l=>l.action===action))return;
      const y=[136,160,112,88,64,40,16].find(y=>L.every(l=>Math.abs(l.y-y)>=16));
      L.push({text,x:160-text.length*8,y:y===undefined?168:y,action,ink:"dark"});
    };
    const L=p.screens.pause.labels,old={none:[40,24],resume:[80,56],restart:[112,80],title:[144,152]};
    if(L.length===4&&L.every(l=>old[l.action]&&old[l.action][0]===l.y)){
      L.forEach(l=>l.y=old[l.action][1]);
      L.push({text:"FASES",x:120,y:104,action:"map",ink:"dark"},{text:"OPCOES",x:112,y:128,action:"options",ink:"dark"});
    }else{put("pause","FASES","map");put("pause","OPCOES","options")}
    put("start","CRIAR","create");put("start","OPCOES","options");
  }
  const old=p.version<3;p.version=3;
  return fixWorld(p,old);
}
// Fases que chegam pela internet: só passa o que o jogo sabe desenhar.
function cleanLevel(l){
  if(!l||typeof l!=="object")return null;
  // limites: [mín, máx] de cada número; faltando os últimos, usa o padrão
  const list=(a,max,lim,def=[])=>{
    if(a===undefined)return [];if(!Array.isArray(a)||a.length>max)return null;const out=[];
    for(const p of a){
      if(!Array.isArray(p)||p.length>lim.length||p.length+def.length<lim.length)return null;
      const q=p.concat(def.slice(def.length-(lim.length-p.length)));if(p.length===lim.length)q.length=lim.length;
      if(!q.every((v,i)=>Number.isInteger(v)&&v>=lim[i][0]&&v<=lim[i][1]))return null;out.push(q);
    }
    return out;
  };
  const X=[-1,20],Y=[0,12],IN=[0,19],C=[0,3],W=[-64,512];
  const o={name:cleanName(l.name),players:list(l.players,2,[X,Y]),walls:list(l.walls,1200,[W,W,W,W]),boxes:list(l.boxes,260,[X,Y]),buttons:list(l.buttons,260,[X,Y]),
    doors:list(l.doors,260,[X,Y,[-1,99],[0,4]],[0]),goals:list(l.goals,260,[X,Y,[1,4]],[1]),plates:list(l.plates,260,[IN,Y,C]),gates:list(l.gates,260,[IN,Y,C,[1,99],[0,1]]),
    keys:list(l.keys,60,[IN,Y,C]),locks:list(l.locks,260,[IN,Y,C]),holes:list(l.holes,260,[IN,Y]),river:list(l.river,260,[IN,Y,C])};
  return Object.values(o).every(Boolean)&&o.players.length===2&&portasDeSaida(o).doors.some(d=>d[3])?o:null;
}
const cleanName=n=>Array.from(String(n||"Fase")).filter(c=>c===" "||CHARS.includes(c)).join("").slice(0,20)||"Fase";
const PID=ORIGINAL.id||"original";
let project=store.get("projeto:"+PID,null);
project=validateProject(project)?addNewLevels(normalize(project)):copy(ORIGINAL);
// Versão nova do jogo com fases novas: entram na História salva sem mexer no que a pessoa mudou.
function addNewLevels(p){
  const from=p.rev||0,to=ORIGINAL.rev||0;if(from>=to)return p;
  const fresh=ORIGINAL.levels.filter(l=>(l.rev||0)>from&&!p.levels.concat(p.custom,p.friends).some(x=>x.id===l.id)).map(copy);
  for(const l of fresh){if(!freeAt(p.levels,l.pos))l.pos=freeSlot(p.levels,l.pos[0]);p.levels.push(l)}
  for(const o of ORIGINAL.levels){const l=p.levels.find(x=>x.id===o.id);if(l)for(const e in o.next)if(!l.next[e]&&fresh.some(x=>x.id===o.next[e]))l.next[e]=o.next[e]}
  // Se a pessoa apagou a fase de ligação, o caminho novo começa na última fase dela.
  const first=fresh[0],old=p.levels.filter(l=>!fresh.includes(l));
  if(first&&!p.levels.some(l=>Object.values(l.next).includes(first.id))){const l=old.reverse().find(x=>EXITS.some(e=>goalExits(x).includes(e)&&!x.next[e]));if(l)l.next[goalExits(l).find(e=>!l.next[e])]=first.id}
  p.rev=to;return fixWorld(p);
}
let progress=store.get("progresso:"+PID,{}), settings=Object.assign({ctl:"swipe",sound:true,contrast:100,rot:"auto",bezel:"dupla"},store.get("opcoes",{}));

if(typeof progress==="number"){const n=progress;progress={};project.levels.slice(0,n).forEach(l=>progress[l.id]=[1])}
function recordExits(id,used){progress[id]=[...new Set((progress[id]||[]).concat(used))];store.set("progresso:"+PID,progress)}

// ===== MOTOR ===== (grade lógica; animação e rede não mexem nas regras)
// Caixa: [x,y] ou [x,y,1] quando tapou um buraco. Chave: -1 no chão, 0/1 com quem está, 2 usada.
class Puzzle{
  constructor(def){
    this.def=def;this.walls=new Set();
    for(const [x,y,w,h] of def.walls)
      for(let cx=Math.floor(x/TILE);cx<Math.ceil((x+w)/TILE);cx++)
        for(let cy=Math.floor(y/TILE);cy<Math.ceil((y+h)/TILE);cy++)this.walls.add(cx+","+cy);
    this.holes=new Set(def.holes.map(keyOf));this.river=new Map(def.river.map(r=>[keyOf(r),r[2]]));
    this.reset();
  }
  reset(){
    const d=this.def,no=a=>a.map(()=>false);
    this.state={players:d.players.slice(),boxes:d.boxes.slice(),escaped:[false,false],last:0,doors:no(d.doors),gates:no(d.gates),locks:no(d.locks),keys:d.keys.map(()=>-1)};
    this.history=[];this.updateDoors();
  }
  // Posições nunca são alteradas no lugar, então copiar as listas basta.
  static snap(s){const o={};for(const k in s)o[k]=k==="last"?s[k]:s[k].slice();return o}
  get won(){return this.state.escaped[0]&&this.state.escaped[1]}
  exitAt(p){return this.def.doors.find(d=>d[3]&&same(d,p))} // a porta aberta é a saída
  // Saídas usadas pelos dois; a do último a sair decide para onde o mapa vai.
  get exits(){const e=this.state.players.map(p=>(this.exitAt(p)||[0,0,0,1])[3]);return {last:e[this.state.last],all:[...new Set(e)]}}
  inside(p){return p[0]>=0&&p[0]<WIDTH/TILE&&p[1]>=0&&p[1]<Math.ceil(HEIGHT/TILE)}
  water(p){return this.river.has(keyOf(p))}
  openHole(p){return this.holes.has(keyOf(p))&&!this.state.boxes.some(b=>b[2]&&same(b,p))}
  hasKey(i){return this.state.keys.includes(i)} // qualquer chave serve em qualquer porta
  blocked(p,who){ // who: 0/1 personagem, -1 caixa
    if(this.walls.has(keyOf(p))||(!this.inside(p)&&(who<0||!this.exitAt(p))))return true;
    const d=this.def,s=this.state;
    return d.doors.some((q,i)=>(!s.doors[i]||(who<0&&q[3]))&&same(q,p))||d.gates.some((q,i)=>!s.gates[i]&&same(q,p))||
      d.locks.some((q,i)=>!s.locks[i]&&same(q,p)&&(who<0||!this.hasKey(who)));
  }
  boxAt(p){return this.state.boxes.findIndex(b=>!b[2]&&same(b,p))}
  otherAt(p,i){return !this.state.escaped[1-i]&&same(p,this.state.players[1-i])}
  someoneAt(p){return this.boxAt(p)!==-1||this.state.players.some((q,i)=>!this.state.escaped[i]&&same(p,q))}
  updateDoors(){
    const d=this.def,s=this.state;
    if(d.doors.length){const n=d.buttons.filter(p=>this.boxAt(p)!==-1).length;d.doors.forEach((q,i)=>{if(n>=q[2])s.doors[i]=true})}
    if(d.gates.length){
      const n=[0,0,0,0];for(const p of d.plates)if(this.someoneAt(p))n[p[2]]++;
      // Portão fecha quando soltam o botão, a não ser que fique travado ou haja algo no vão.
      d.gates.forEach((q,i)=>{s.gates[i]=n[q[2]]>=q[3]||(s.gates[i]&&(q[4]===1||this.someoneAt(q)))});
    }
  }
  move(i,dx,dy,boxFree){
    const s=this.state,p=s.players[i];
    if(!p||Math.abs(dx)+Math.abs(dy)!==1||this.won||s.escaped[i])return false;
    const target=[p[0]+dx,p[1]+dy];
    if(this.blocked(target,i)||this.otherAt(target,i)||this.openHole(target))return false;
    const chain=[];
    if(this.water(target)){if(this.boxAt(target)===-1)return false} // na água, só em cima de uma caixa
    else{
      // Fila de caixas na direção do movimento: ou todas andam, ou nenhuma.
      let cursor=target,front;
      while((front=this.boxAt(cursor))!==-1){
        if(this.water(cursor)||(boxFree&&!boxFree(front)))return false;
        chain.push(front);cursor=[cursor[0]+dx,cursor[1]+dy];
      }
      if(chain.length&&(this.blocked(cursor,-1)||this.otherAt(cursor,i)))return false;
    }
    this.history.push(Puzzle.snap(s));if(this.history.length>3000)this.history.shift();
    for(const k of chain.reverse()){const b=[s.boxes[k][0]+dx,s.boxes[k][1]+dy];s.boxes[k]=this.openHole(b)?[b[0],b[1],1]:b}
    s.players[i]=target;
    this.def.locks.forEach((q,j)=>{
      if(s.locks[j]||!same(q,target))return;
      s.locks[j]=true;s.keys[s.keys.indexOf(i)]=2; // uma chave, uma porta
    });
    this.def.keys.forEach((k,j)=>{if(s.keys[j]===-1&&same(k,target))s.keys[j]=i});
    if(this.exitAt(target)){s.escaped[i]=true;s.last=i}
    this.updateDoors();
    return true;
  }
  // Correnteza: cada caixa na água anda uma célula, levando quem estiver em cima. Se der num buraco aberto, ela cai e tapa.
  drift(k){
    const b=this.state.boxes[k];if(b[2])return null;const d=this.river.get(keyOf(b));if(d===undefined)return null;
    const to=[b[0]+DIRS[d][0],b[1]+DIRS[d][1]];
    return (this.water(to)||this.openHole(to))&&this.boxAt(to)===-1&&!this.blocked(to,-1)?to:null;
  }
  get flowing(){return this.river.size>0&&this.state.boxes.some((b,k)=>this.drift(k))}
  flow(){
    const s=this.state,left=new Set(s.boxes.keys());let any=false,again=true;
    while(again){
      again=false;
      for(const k of left){
        const to=this.drift(k);if(!to)continue;
        s.players.forEach((p,i)=>{if(!s.escaped[i]&&same(p,s.boxes[k]))s.players[i]=to});
        s.boxes[k]=this.openHole(to)?[to[0],to[1],1]:to;left.delete(k);any=again=true;
      }
    }
    if(any)this.updateDoors();
    return any;
  }
  undo(){if(!this.history.length)return false;this.state=this.history.pop();return true}
  apply(op,boxFree){
    if(op.k==="m")return this.move(op.i,op.x,op.y,boxFree);
    if(op.k==="t")return this.flow();
    if(op.k==="u")return !this.won&&this.undo();
    if(op.k==="r"){this.reset();return true}
    return false;
  }
}

// ===== TELA =====
// O canvas tem a resolução física da tela (1 para 1) e cada pixel do jogo é
// desenhado como um bloco de S×S pixels físicos, com S sempre INTEIRO.
const root=$("game"),board=$("board"),ctx=board.getContext("2d",{alpha:false}),bg=document.createElement("canvas"),bgx=bg.getContext("2d",{alpha:false});
let CT=0,CB=0; // linhas da parede de fora escondidas em cima e embaixo
let S=1,VW=WIDTH,VH=HEIGHT,OX=0,OY=0,dirty=true,bgKey="",hud=[];
// ===== ROTAÇÃO ===== A posição escolhida fica presa ao corpo do aparelho. Quem puder travar a tela trava
// (app Android, navegador em tela cheia); no resto o próprio jogo gira o desenho e os toques.
const ROTS=["auto","land","land2","port"],ROTNAME={auto:"AUTO",land:"DEITADA 1",land2:"DEITADA 2",port:"EM PE"};
let turn=0,rawW=0,rawH=0; // turn: quartos de volta no sentido horário
function turnFor(w,h){
  const wide=w>h,want=settings.rot,flat=want==="land"||want==="land2";
  if(!ROTS.includes(want)||want==="auto"||((window.App||!flat)&&flat===wide))return 0;
  const o=screen.orientation,angle=((o&&typeof o.angle==="number"?o.angle:window.orientation||0)+360)%360;
  const wideDevice=wide===(angle%180===0); // tablet ou PC: a posição natural já é deitada
  const goal=want==="port"?(wideDevice?270:0):(wideDevice?0:90)+(want==="land2"?180:0);
  const t=((goal-angle)/90+8)%4|0;
  return (t%2===1)===(flat!==wide)?t:flat!==wide?1:0;
}
function lockScreen(){
  if(window.App){if(window.App.rotate)window.App.rotate(settings.rot);return}
  const o=screen.orientation;if(!o||!o.lock)return;
  try{
    if(settings.rot==="auto")o.unlock();
    else if(document.fullscreenElement)o.lock({land:"landscape-primary",land2:"landscape-secondary",port:"portrait-primary"}[settings.rot]).catch(()=>{});
  }catch(e){}
}
const refit=()=>fit(rawW,rawH);
// Posição do dedo já no sentido em que o jogo está desenhado.
function at(e){
  const r=window.devicePixelRatio||1,W=rawW/r,H=rawH/r,x=e.clientX,y=e.clientY;
  return turn===1?{x:y,y:W-x}:turn===2?{x:W-x,y:H-y}:turn===3?{x:H-y,y:x}:{x,y};
}
function fit(w,h){
  if(!w||!h)return;
  rawW=w;rawH=h;turn=turnFor(w,h);board.width=w;board.height=h;
  const r=window.devicePixelRatio||1;board.style.width=w/r+"px";board.style.height=h/r+"px";
  if(turn%2)[w,h]=[h,w];
  if(sheet)fitSheet();
  S=Math.max(1,Math.floor(Math.min(w/WIDTH,h/HEIGHT)));CT=CB=0;
  // Se esconder até 8 linhas da parede de fora faz o pixel crescer um inteiro, vale: até 6 embaixo, depois até 2 em cima.
  const maior=Math.floor(Math.min(w/WIDTH,h/(HEIGHT-8)));
  if(maior>S){S=maior;const falta=Math.max(0,Math.ceil(HEIGHT-h/S));CB=Math.min(6,falta);CT=falta-CB}
  VW=Math.ceil(w/S);VH=Math.ceil(h/S);OX=Math.floor((w/S-WIDTH)/2);OY=CT+CB?-CT:Math.floor((h/S-HEIGHT)*(h>w?.38:.5));
  bg.width=VW;bg.height=VH;ctx.imageSmoothingEnabled=bgx.imageSmoothingEnabled=false;
  bgKey=pintado="";bezels={};dirty=true;layoutHud();touches.clear();
  if(ready)render(performance.now());
}
// ===== APARELHO ===== O corpo de portátil em volta da fase vem pronto de bezel.js e fica guardado:
// só é redesenhado quando muda a tela, o modelo ou o emote do botão. S não depende dele.
let bezel=null,bezels={}; // bezel: posição dos botões, da roda e da bandeja
const modelo=()=>BEZEL.acha(settings.bezel);
function casco(jogo){
  const ap=modelo(),ed=mode==="editor",k=ed?"editor":ap.fisico?"unico":(ap.sempre||jogo)+":"+emoteAt(0); // o realista não mostra o emote no botão
  if(bezels.de!==ap)bezels={de:ap};
  return bezels[k]||(bezels[k]=BEZEL.cria(ap,{VW,VH,OX,OY,S,CT,CB,editor:ed,jogo:ap.sempre||jogo,emote:EMOTES[emoteAt(0)],alvo:44*(window.devicePixelRatio||1)/S}));
}
function nextBezel(){
  const ids=BEZEL.lista.map(a=>a.id).concat("sem");settings.bezel=ids[(ids.indexOf(settings.bezel)+1)%ids.length];store.set("opcoes",settings);refit();
}
const sprites={};let darkFont,lightFont,ready=false;
function image(name,x,y,c=ctx){const im=sprites[name];if(im)c.drawImage(im,Math.round(x),Math.round(y))}
function font(text,cx,y,ink="light",g=ctx){
  const im=ink==="dark"?darkFont:lightFont,x0=Math.round(cx-text.length*8);let i=0;
  for(const c of text){const k=CHARS.indexOf(c);if(k>=0)g.drawImage(im,(k%8)*16,(k>>3)*16,16,16,x0+i*16,y,16,16);i++}
}
function tile(name,x,y,w,h,alpha=1){
  bgx.save();bgx.globalAlpha=alpha;bgx.fillStyle=bgx.createPattern(sprites[name],"repeat");bgx.translate(x,y);bgx.fillRect(0,0,w,h);bgx.restore();
}
// O cenário fixo é desenhado uma vez só e depois copiado pronto.
// O que está em volta da fase não muda: é pintado uma vez e fica na tela. A cada quadro só a fase é redesenhada.
let pintado="",inteiro=true,fora=false;const cena=document.createElement("canvas");cena.width=cena.height=1;
function backdrop(key,walls,sobe=0){
  const ap=modelo(),ed=mode==="editor";let corpo=ap&&casco(mode==="play"||ed);if(ap&&ed)corpo=editor.tela.corpo(corpo);if(ap)key+=":"+ap.id+(mode==="play")+emoteAt(0);
  if(bgKey!==key){
    bgKey=key;bgx.fillStyle=DARK;bgx.fillRect(0,0,VW,VH);bgx.save();bgx.translate(OX,OY);
    bgx.beginPath();bgx.rect(0,0,WIDTH,HEIGHT);bgx.clip();
    bgx.fillStyle=LIGHT;bgx.fillRect(0,0,WIDTH,HEIGHT);tile("tiledbackground.png",0,0,WIDTH,HEIGHT,.05);
    for(const [x,y,w,h] of walls)tile("fundoemblocos.png",x,y-sobe,w,h);
    bgx.restore();
    if(ap&&!ap.fisico)bgx.drawImage(corpo.canvas,0,0);
    if(!ap&&ed){bgx.save();bgx.translate(OX,OY);editor.tela.pintaTeclas(bgx);bgx.restore()}
    if(ap&&ap.fisico){ // fundo da fase já no tamanho final, com o reflexo do vidro: a cada quadro é só copiar
      if(cena.width!==WIDTH*S)cena.width=WIDTH*S;if(cena.height!==HEIGHT*S)cena.height=HEIGHT*S;
      const g=cena.getContext("2d",{alpha:false}),y=Math.max(0,-OY),h=Math.min(HEIGHT,VH-OY)-y;
      g.setTransform(S,0,0,S,0,0);g.imageSmoothingEnabled=false;g.drawImage(bg,OX,OY+y,WIDTH,h,0,y,WIDTH,h);if(corpo.vidro)corpo.vidro(g);
    }
  }
  ctx.setTransform(...[[S,0,0,S,0,0],[0,S,-S,0,rawW,0],[-S,0,0,-S,rawW,rawH],[0,-S,S,0,0,rawH]][turn]);
  if(inteiro){ctx.fillStyle=DARK;ctx.drawImage(ap&&ap.fisico?corpo.canvas:bg,0,0,VW,VH)}
  ctx.translate(OX,OY);
  if(!inteiro){ctx.beginPath();ctx.rect(0,0,WIDTH,HEIGHT);ctx.clip()}
  if(ap&&ap.fisico)ctx.drawImage(cena,0,0,WIDTH,HEIGHT);
  else if(!inteiro){const y=Math.max(0,-OY),h=Math.min(HEIGHT,VH-OY)-y;ctx.drawImage(bg,OX,OY+y,WIDTH,h,0,y,WIDTH,h)}

}
const ICONS={
  undo:["...#.....","..##.....",".#######.","..##....#","...#....#","........#","........#","..######."],
  redo:["..####.#.",".#....##.","#....###.","#........","#.......#","#.......#",".#.....#.","..#####.."],
  pause:[".##...##.",".##...##.",".##...##.",".##...##.",".##...##.",".##...##.",".##...##.",".##...##."],
  back:["....##...","...##....","..##.....",".##......",".##......","..##.....","...##....","....##..."]};
function icon(name,x,y,ink){ctx.fillStyle=ink;ICONS[name].forEach((r,j)=>{for(let i=0;i<9;i++)if(r[i]==="#")ctx.fillRect(x+i,y+j,1,1)})}
function frame(x,y,w,h,color,g=ctx){g.fillStyle=color;g.fillRect(x+1,y,w-2,1);g.fillRect(x+1,y+h-1,w-2,1);g.fillRect(x,y+1,1,h-2);g.fillRect(x+w-1,y+1,1,h-2)}
function layoutHud(){
  const spare=VH-(OY+HEIGHT),side=VW-(OX+WIDTH);
  if(spare>=60)hud=[["undo",24],["restart",104],["emote",184],["pause",264]].map(([a,x])=>({a,x,y:HEIGHT+14,w:32,h:32,pad:12}));
  else if(side>=30&&OX>=30){
    const n=Math.min(32,side-2),x=WIDTH+((side-n)>>1),l=-((OX+n)>>1),at=(a,x,y)=>({a,x,y,w:n,h:n,pad:8});
    hud=[at("pause",x,4),at("emote",x,20+n),at("undo",l,4),at("restart",l,20+n)];
  }else hud=[{a:"undo",x:0,y:CT,w:16,h:16-CT,pad:12},{a:"restart",x:32,y:CT,w:16,h:16-CT,pad:10},{a:"emote",x:272,y:CT,w:16,h:16-CT,pad:10},{a:"pause",x:304,y:CT,w:16,h:16-CT,pad:12}];
  // Bandeja de emotes: embaixo dos botões em pé; no canto da fase, deitado.
  tray=spare>=130?{x:96,y:HEIGHT+58}:{x:170,y:20};
  bezel=modelo()?casco(true).layout:null;if(bezel){hud=bezel.hud;tray=bezel.bandeja}
}
let tray={x:170,y:20};
let toastText=[],toastEnd=0;
function toast(...lines){toastText=lines;toastEnd=performance.now()+2600;dirty=true}

// ===== ANIMAÇÃO =====
// Cada peça tem uma fila de trechos; a posição lógica já é a final.
let playerTrack=[[],[]],boxTrack=[];
function trackPos(track,logical,now){
  while(track.length&&now>=track[0].end)track.shift();
  if(!track.length)return logical;
  const s=track[0],t=Math.max(0,(now-s.start)/(s.end-s.start));
  return [s.from[0]+(s.to[0]-s.from[0])*t,s.from[1]+(s.to[1]-s.from[1])*t];
}
function animate(prev,next,start,flow){
  const moved=[],put=(track,a,b)=>{if(a&&b&&!same(a,b))moved.push([track,a,b])};
  next.players.forEach((p,i)=>put(playerTrack[i],prev.players[i],p));
  next.boxes.forEach((p,i)=>put(boxTrack[i],prev.boxes[i],p));
  soundsFor(prev,next,flow);dirty=true;
  if(flow){ // correnteza: contínua, uma célula por batida
    for(const [t,from,to] of moved){const at=t.length?Math.max(start,t[t.length-1].end):start;t.push({from,to,start:at,end:Math.max(start+FLOW_MS,at+80),flow:true})}
    return start;
  }
  let at=start;
  for(const m of moved){
    const t=m[0];if(!t.length)continue;
    if(t[t.length-1].flow){m[1]=trackPos(t,m[1],start);t.length=0} // sai da jangada na hora
    else at=Math.max(at,t[t.length-1].end);
  }
  const time=at-start>STEP_MS*1.5?STEP_MS*.6:STEP_MS; // atrasado pela rede: recupera andando mais rápido
  for(const [t,from,to] of moved)t.push({from,to,start:at,end:at+time});
  next.doors.forEach((open,j)=>{if(open&&!prev.doors[j])doorTimes[j]=at});
  next.locks.forEach((open,j)=>{if(open&&!prev.locks[j])lockTimes[j]=at});
  return at+time;
}
let steps=0;
function soundsFor(prev,next,flow){
  const count=(s,list,both)=>list.filter(b=>s.boxes.some(p=>!p[2]&&same(p,b))||(both&&s.players.some(p=>same(p,b)))).length;
  const some=(k,f)=>next[k].some((v,i)=>f(v,prev[k][i]));
  if(!flow){
    if(some("boxes",(a,b)=>a[2]&&!b[2]))sound("hole");
    else if(next.boxes.some((b,i)=>!same(b,prev.boxes[i])&&game.water(b)))sound("splash");
    else if(some("boxes",(a,b)=>!same(a,b)))sound("push");
    else if(some("players",(a,b)=>!same(a,b))&&steps++%2===0)sound("step"); // uma passada a cada dois tiles
  }
  else if(some("boxes",(a,b)=>a[2]&&!b[2]))setTimeout(()=>sound("hole"),FLOW_MS*.6); // levada pela água, demora mais a chegar na beira
  if(some("doors",(a,b)=>a&&!b))sound("door");
  else if(count(next,game.def.buttons)>count(prev,game.def.buttons))sound("button");
  if(some("locks",(a,b)=>a&&!b))sound("unlock");
  if(some("keys",(a,b)=>a!==b&&a<2))sound("key");
  if(some("gates",(a,b)=>a&&!b))sound("gate");else if(some("gates",(a,b)=>!a&&b))sound("shut");
  if(some("escaped",(a,b)=>a&&!b))sound(next.escaped[0]&&next.escaped[1]?"win":"exit");
}
function clearTracks(){playerTrack=[[],[]];boxTrack=game.state.boxes.map(()=>[]);nextMoveAt.fill(-Infinity)}
const moving=()=>playerTrack[0].length||playerTrack[1].length||boxTrack.some(t=>t.length);

// ===== PARTIDA =====
let mode="start",game=null,auth=null,cur=null,doorTimes=[],lockTimes=[],nextFlow=0,levelStarted=0,nextTimer=null,finishing=false,epoch=0;
let play="solo",me=0,active=0,test=null; // play: solo | local | online
let guesses=[],guessId=0;                // jogadas do visitante ainda não confirmadas
const nextMoveAt=[-Infinity,-Infinity],pending=[null,null],keys=new Map(),touches=new Map();let keyOrder=0;
const KEYS={KeyW:[0,0,-1],KeyA:[0,-1,0],KeyS:[0,0,1],KeyD:[0,1,0],ArrowUp:[1,0,-1],ArrowLeft:[1,-1,0],ArrowDown:[1,0,1],ArrowRight:[1,1,0]};
const guest=()=>play==="online"&&!net.host;
const owner=d=>play==="local"?d:play==="online"?me:active;
// Aparelho com um lado para cada um: no single, a metade esquerda comanda Nori e a direita Caju, ao mesmo tempo.
const separado=()=>play==="solo"&&!!bezel&&!!bezel.dupla;
let porToque=TOUCH; // última entrada foi o dedo? (nos lados separados, a seta de "quem está ativo" só serve ao teclado)
function dono(half){ // quem este dedo comanda; se um já saiu, os dois lados ficam com quem sobrou
  if(!separado())return ()=>owner(half);
  const i=game.state.escaped[half]?1-half:half;return ()=>i;
}
function clearInput(){keys.clear();touches.clear();pending.fill(null)}
function dicaLados(...antes){toast(...antes,"ESQUERDA: NORI","DIREITA: CAJU");if(!settings.lados){settings.lados=true;store.set("opcoes",settings)}}
function openLevel(def,from){
  clearTimeout(nextTimer);clearInput();cur=Object.assign({def},from);mode="play";finishing=false;
  game=new Puzzle(def);auth=guest()?new Puzzle(def):null;guesses=[];active=0;
  freshStart();sound("start");bubbles.fill(null);tray.open=false;
  // Quem já jogava fica sabendo uma vez dos lados separados e do gesto do emote.
  if(TOUCH&&from.i!==0){
    if(separado()&&!settings.lados)dicaLados();
    else if(!settings.gesto){toast("EMOTE: SEGURE UM","DEDO E TOQUE","COM OUTRO");settings.gesto=true;store.set("opcoes",settings)}
  }
  if(TOUCH&&from.list==="levels"&&from.i===0){
    const s=settings.ctl==="swipe"?"ARRASTE E SEGURE":"USE O JOYSTICK";
    separado()?dicaLados(s):play==="solo"?toast(s,"TOQUE PARA TROCAR"):play==="local"?toast("ESQUERDA: NORI","DIREITA: CAJU"):toast(s);
  }else if(!TOUCH&&play==="solo"&&from.i===0)toast("ESPACO: TROCAR","1 A 8: EMOTES");
}
function freshStart(){levelStarted=performance.now();doorTimes=game.def.doors.map(()=>levelStarted);lockTimes=game.def.locks.map(()=>levelStarted);nextFlow=levelStarted+FADE_MS+FLOW_MS;clearTracks();dirty=true}
// Toda ação passa por aqui. No online, quem hospeda decide a ordem oficial.
function act(op,start=performance.now(),boxFree){
  if(!game||finishing)return false;
  if(guest()){
    if(op.k==="m"){
      const prev=Puzzle.snap(game.state);
      if(!game.apply(op))return false; // prevê na hora; a confirmação vem depois
      guesses.push({id:++guessId,op});net.send({t:"op",ep:epoch,id:guessId,op});return animate(prev,game.state,start);
    }
    net.send({t:"op",ep:epoch,id:++guessId,op});return true;
  }
  const prev=Puzzle.snap(game.state);
  if(!game.apply(op,boxFree))return false;
  if(play==="online")net.send({t:"op",ep:epoch,op});
  return shown(op,prev,start);
}
function shown(op,prev,start){
  if(op.k==="r"){sound("restart");clearInput();freshStart();return true}
  if(op.k==="u"){sound("undo");clearInput();clearTracks();doorTimes.fill(-9999);lockTimes.fill(-9999);nextFlow=performance.now()+FLOW_MS+300;dirty=true;return true}
  const end=animate(prev,game.state,start,op.k==="t");
  // Caixa recém-caída na água espera um pouco antes de ir embora: dá tempo de subir.
  if(op.k==="m"&&game.state.boxes.some((b,i)=>!same(b,prev.boxes[i])&&game.water(b)))nextFlow=Math.max(nextFlow,performance.now()+FLOW_MS+300);
  if(play==="solo"&&game.state.escaped[active]&&!game.won){active=1-active;if(!separado())clearInput()}
  if(game.won){finishing=true;clearInput();nextTimer=setTimeout(win,Math.max(0,end-performance.now()))}
  return end;
}
function win(){
  finishing=false;
  if(test){leaveTest("Fase concluída.");return}
  const list=project[cur.list],l=list&&list.find(x=>x.id===cur.id);
  if(l){
    const used=game.exits,to=l.next[used.last]||used.all.map(e=>l.next[e]).find(Boolean);
    if(cur.list==="levels")recordExits(l.id,used.all);
    map.tab=cur.list;map.sel=Math.max(0,list.indexOf(to?list.find(x=>x.id===to):l));
    if(cur.list==="levels"&&!Object.keys(l.next).length){if(play==="online")net.send({t:"end"});go("end");return}
  }
  go("map");
}
function attempt(i,now,fromFrame){
  if(mode!=="play"||finishing||!game||game.state.escaped[i]||(play==="online"&&net.stale))return;
  if(now<levelStarted+FADE_MS||now+1e-6<nextMoveAt[i])return;
  const fresh=pending[i],d=fresh||heldDir(i);if(!d)return;
  pending[i]=null;lastMover=i;
  // Direção mantida continua no instante exato em que a célula anterior acaba.
  const start=fromFrame&&now-nextMoveAt[i]<=55?nextMoveAt[i]:now;
  const free=j=>!boxTrack[j].length||start+1e-6>=boxTrack[j][boxTrack[j].length-1].end;
  const end=act({k:"m",i,x:d[0],y:d[1]},start,free);
  if(!end&&fresh)sound("bump");
  nextMoveAt[i]=end||-Infinity;
}
function runRiver(now){
  if(!game||finishing||guest()||!game.river.size||now<nextFlow||now<levelStarted+FADE_MS||(mode!=="play"&&(play!=="online"||!["pause","options"].includes(mode))))return;
  nextFlow=now+FLOW_MS;if(game.flowing)act({k:"t"},now);
}
function heldDir(i){
  for(const t of touches.values())if(t.dir&&t.who()===i)return t.dir;
  let best=0,dir=null;
  for(const [code,n] of keys)if(n>best&&owner(KEYS[code][0])===i){best=n;dir=KEYS[code]}
  return dir&&[dir[1],dir[2]];
}
function swap(){if(play==="solo"&&mode==="play"&&!game.state.escaped[1-active]){active=1-active;pending.fill(null);dirty=true;sound("swap")}}

// ===== EMOTES =====
const bubbles=[null,null];let lastMover=0;
function showEmote(who,e){bubbles[who]={e,at:performance.now()};sound("emote");dirty=true}
function sendEmote(who,e=emoteAt(0)){
  if(!(mode==="play"||(mode==="map"&&play==="online"))||(bubbles[who]&&bubbles[who].e===e&&performance.now()-bubbles[who].at<300))return;
  showEmote(who,e);if(play==="online")net.send({t:"em",e});
}
// Ordem da bandeja, que o jogador arruma arrastando: os quatro primeiros são os do gesto, com 1, 2, 3 e 4 toques.
{
  const all=EMOTES.map((_,i)=>i),o=Array.isArray(settings.emotes)?settings.emotes:[settings.emote];
  settings.emotes=[...new Set(o.filter(e=>all.includes(e)).concat(all))];delete settings.emote;
}
const emoteAt=n=>settings.emotes[clamp(n,0,EMOTES.length-1)];
function moveEmote(from,to){const o=settings.emotes;o.splice(to,0,o.splice(from,1)[0]);store.set("opcoes",settings);sound("move");dirty=true}
let held=null; // emote sendo tocado ou arrastado na bandeja: {id, n, x, y, sx, sy, on}
function trayCell(x,y){const p=trayPos(),a=Math.floor((x-p.x)/CELL[0]),b=Math.floor((y-p.y)/CELL[1]);return a>=0&&a<4&&b>=0&&b<2?b*4+a:-1}
const emoteWho=()=>play==="online"?me:play==="solo"?active:lastMover;

// ===== ONLINE =====
let door=1,sou=0,hostMap={tab:"levels",sel:0,nodes:[]},suggestions=[];
function connect(){
  me=sou;play="online";suggestions=[];hostMap={tab:"levels",sel:0,nodes:[]};map.sent="";go("wait");
  net.start(sou,door,{
    pair(host){clearInput();map.tab=host?"levels":"host";map.sel=0;selectNewest();mode="";go("map");sound("pair");toast(sou?"NORI CHEGOU!":"CAJU CHEGOU!",host?"VOCE HOSPEDA":"VOCE E VISITA")},
    message:onMessage,
    end(why){if(why==="desistiu"){go("wait");return}play="solo";clearTimeout(nextTimer);clearInput();sound("lost");go("lost")}
  });
}
function hangUp(){net.stop();play="solo"}
// Fase que eu também tenho no meu jogo: vencer como visita vale para o meu progresso.
function creditGuest(){
  if(!cur||!auth||!auth.won||cur.list!=="levels")return;
  const l=project.levels.find(x=>x.id===cur.id);
  if(l&&openSet(project.levels,progress).has(l.id)&&JSON.stringify(cleanLevel(l))===JSON.stringify(cur.def))recordExits(l.id,auth.exits.all);
}
function onMessage(m){
  if(m.t==="em"){if(Number.isInteger(m.e)&&m.e>=0&&m.e<EMOTES.length)showEmote(1-me,m.e);return}
  if(net.host){
    if(m.t==="op"&&m.op&&m.ep===epoch&&game&&!finishing){
      const op={k:m.op.k,i:me?0:1,x:m.op.x|0,y:m.op.y|0},prev=Puzzle.snap(game.state);
      if(op.k!=="t"&&game.apply(op)){net.send({t:"op",ep:epoch,id:m.id,op});shown(op,prev,performance.now())}else net.send({t:"no",ep:epoch,id:m.id});
    }
    if(m.t==="sug"){
      const l=cleanLevel(m.level);if(!l)return;
      const k=suggestions.findIndex(s=>s.name===l.name);if(k>=0)suggestions[k]=l;else if(suggestions.length<30)suggestions.push(l);
      map.sent="";dirty=true;toast("NOVA SUGESTAO:",l.name);sound("msg");
    }
    return;
  }
  if(m.t==="map"){
    const nodes=(Array.isArray(m.nodes)?m.nodes:[]).slice(0,300).map((n,i)=>{
      const p=Array.isArray(n.p)&&n.p.length===3&&n.p.every(Number.isInteger)?snapPos(clamp(n.p[0],0,99),n.p[1],n.p[2]):slot(i),next={};
      for(const e of EXITS)if(n.x&&typeof n.x[e]==="string")next[e]=n.x[e];
      return {id:String(n.i),name:cleanName(n.n),pos:p,next,open:!!n.o,done:Array.isArray(n.d)?n.d.filter(e=>EXITS.includes(e)):[]};
    });
    hostMap={tab:["levels","custom","friends","sug"].includes(m.tab)?m.tab:"levels",sel:m.sel|0,nodes};
    if(m.won===true)creditGuest();
    if(m.enter){cur=null;if(mode!=="map"){map.tab="host";go("map")}}dirty=true;
  }
  if(m.t==="sel"){hostMap.sel=m.sel|0;dirty=true}
  if(m.t==="level"){const def=cleanLevel(m.def);if(def){epoch=m.ep;collect(def);openLevel(def,{list:m.list==="levels"?"levels":"x",i:m.i|0,id:String(m.id)})}}
  if(m.t==="end"){creditGuest();go("end")}
  if((m.t==="op"||m.t==="no")&&m.ep===epoch&&game&&auth){
    const prev=Puzzle.snap(game.state);
    if(m.id)guesses=guesses.filter(g=>g.id>m.id);
    if(m.t==="op"&&m.op)auth.apply(m.op);
    // Estado visível = oficial + jogadas minhas que ainda estão a caminho.
    game.state=Puzzle.snap(auth.state);guesses.forEach(g=>game.apply(g.op));game.history.length=0;
    if(m.t==="op"&&m.op.k!=="m"){if(m.op.k==="r")guesses=[],game.reset();shown(m.op,prev,0)}
    else animate(prev,game.state,performance.now(),m.t==="op"&&m.op.k==="t");
  }
}

// ===== MAPA DE FASES =====
const map={tab:"levels",sel:0,sent:""};
const TABNAME={levels:"HISTORIA",custom:"MINHAS",friends:"COLECAO",sug:"SUGESTOES",host:"HOST"};
const tabs=()=>play!=="online"?["levels","custom","friends"]:net.host?["levels","custom","friends","sug"]:["host","custom","friends"];
function mapList(){
  if(map.tab==="host")return hostMap.nodes;
  if(map.tab==="sug")return suggestions.map((l,i)=>({id:"s"+i,name:l.name,pos:slot(i),next:{},open:true,done:[]}));
  const l=project[map.tab],hist=map.tab==="levels",open=hist?openSet(l,progress):null;
  return l.map(x=>({id:x.id,name:x.name,pos:x.pos,next:x.next,open:!hist||open.has(x.id),done:hist&&progress[x.id]||[]}));
}
const mapSel=()=>map.tab==="host"?hostMap.sel:map.sel;
// Abre na fase liberada mais nova que ainda não foi vencida.
function selectNewest(){const n=mapList();let k=0;n.forEach((x,i)=>{if(x.open&&!x.done.length)k=i});map.sel=map.tab==="levels"?k:0}
function shareMap(enter){
  if(play!=="online"||!net.host)return;
  const nodes=mapList().map(n=>({i:n.id,n:n.name,p:n.pos,x:n.next,o:n.open?1:0,d:n.done})),k=JSON.stringify([map.tab,nodes]);
  if(enter||k!==map.sent){map.sent=k;net.send({t:"map",enter:!!enter,won:!!enter&&!!game&&game.won,tab:map.tab,sel:map.sel,nodes})}
  else net.send({t:"sel",sel:map.sel});
}
function mapSelect(i){const n=mapList().length;if(map.tab==="host"||!n)return;map.sel=clamp(i,0,n-1);sound("move");dirty=true;shareMap()}
function mapTab(d){const t=tabs();map.tab=t[(t.indexOf(map.tab)+d+t.length)%t.length];selectNewest();sound("move");dirty=true;shareMap()}
const pageSides=(l,page)=>{const p=l.map(n=>n.pos[0]);return [Math.max(...p.filter(x=>x<page)),Math.min(...p.filter(x=>x>page))]};
function mapPage(d){
  const l=mapList(),n=l[mapSel()];if(!n||map.tab==="host")return;
  const to=pageSides(l,n.pos[0])[d>0?1:0];if(!isFinite(to))return;
  let k=-1;l.forEach((x,i)=>{if(x.pos[0]===to&&(k<0||(d>0?x.pos[1]<l[k].pos[1]:x.pos[1]>l[k].pos[1])))k=i});mapSelect(k);
}
// Setas: vai para a fase mais próxima naquela direção; sem nenhuma, muda de página ou de aba.
function mapMove(dx,dy){
  const l=mapList(),c=l[mapSel()];let best=-1,cost=1e9;
  if(c&&map.tab!=="host")l.forEach((n,i)=>{
    if(n.pos[0]!==c.pos[0]||n===c)return;const a=(n.pos[1]-c.pos[1])*dx+(n.pos[2]-c.pos[2])*dy,b=Math.abs((n.pos[1]-c.pos[1])*dy)+Math.abs((n.pos[2]-c.pos[2])*dx);
    if(a>0&&a>=b*.5&&a+b*2<cost){cost=a+b*2;best=i}
  });
  if(best>=0)mapSelect(best);else dx?mapPage(dx):mapTab(dy);
}
function mapPlay(){
  const n=mapList(),i=map.sel;
  if(map.tab==="host"){toast("O HOST ESCOLHE","SUGIRA EM MINHAS");return}
  if(!n.length){map.tab==="friends"?scanLevel():toast("USE CRIAR NO MENU","PARA FAZER FASES");return}
  if(!n[i].open){toast("FASE BLOQUEADA");sound("bump");return}
  const src=(map.tab==="sug"?suggestions:project[map.tab])[i],ok=cleanLevel(src),id=n[i].id;
  if(!ok){toast("FASE INCOMPLETA","FALTA SAIDA OU PAR");return}
  if(guest()){net.send({t:"sug",level:ok});toast("SUGESTAO ENVIADA");sound("msg");return}
  if(play==="online")net.send({t:"level",ep:++epoch,def:ok,list:map.tab,i,id});
  if(map.tab==="sug")collect(ok); // fase de amigo entra na coleção
  openLevel(ok,{list:map.tab,i,id});
}
const mapButtons=()=>[{x:32,art:"scan",f:scanLevel}].concat(map.tab!=="host"&&mapList()[map.sel]?[{x:264,art:"share",f:shareSelected}]:[]);
function shareSelected(){const l=(map.tab==="sug"?suggestions:project[map.tab])[map.sel];if(!shareLevel(l))toast("FASE INCOMPLETA","FALTA SAIDA OU PAR")}
function drawMap(now){
  for(const b of mapButtons()){ctx.fillStyle=DARK;ctx.fillRect(b.x+1,161,22,22);ctx.fillRect(b.x,162,24,20);blit(art[b.art],b.x+6,166)}
  const l=mapList(),sel=l[mapSel()]||l[0],page=sel?sel.pos[0]:0;
  font("<",40,18,"dark");font(map.tab==="host"?"HOST:"+TABNAME[hostMap.tab]:TABNAME[map.tab],160,18,"dark");font(">",280,18,"dark");
  if(!sel){font("NENHUMA FASE",160,80,"dark");font(map.tab==="sug"?"PECA AO SEU PAR":map.tab==="host"?"AGUARDE...":map.tab==="friends"?"LEIA UM QR":"CRIE NO EDITOR",160,104,"dark");return}
  drawWorld(ctx,l,page,sel.id,now,true);
  const [a,b]=pageSides(l,page);for(const [on,t,X] of [[isFinite(a),"<",0],[isFinite(b),">",304]])if(on){ctx.fillStyle=DARK;ctx.fillRect(X,90,16,20);font(t,X+8,92)}
  font(sel.name.slice(0,17),160,143,"dark");
  [[0,sel.pos[1]-9],[1,sel.pos[1]+9]].forEach(([i,x])=>drawBubble(i,x,sel.pos[2]-35,now));
}

// ===== MENUS =====
const FRAME=[[0,0,320,16],[0,184,320,16],[0,16,16,168],[304,16,16,168]];
const L=(text,cx,y,action,hit)=>({text,x:cx-text.length*8,y,action:action||"none",ink:"dark",hit});
const SCREENS={
  mode:()=>[L("COMO JOGAR?",160,32),L("SINGLE PLAYER",160,72,"solo"),L("MULTI LOCAL",160,104,"local"),L("MULTI ONLINE",160,136,"online")],
  options:()=>[L("OPCOES - V"+VERSAO,160,18),L("CONTROLE TOUCH:",160,40),L(settings.ctl==="swipe"?"[SWIPE]":"SWIPE",160,58,"swipe"),L(settings.ctl==="joy"?"[JOYSTICK]":"JOYSTICK",160,76,"joy"),L(settings.sound?"SOM: LIGADO":"SOM: DESLIGADO",160,96,"sound"),L("APARELHO: "+(modelo()?modelo().nome:"SEM"),160,114,"bezel"),L("TELA: "+(ROTNAME[settings.rot]||"AUTO"),160,132,"rot"),L("VOLTAR",160,160,"back")],
  gender:()=>[L("QUEM E VOCE?",160,32),L("CAJU",88,112,"girl",[24,56,128,96]),L("NORI",232,112,"boy",[168,56,128,96])],
  door:()=>[L("ESCOLHA A PORTA",160,28),...[1,2,3,4,5].map(n=>L(""+n,16+n*48,56,"door"+n,[n*48-8,48,48,72])),L("SEU PAR ENTRA NA",160,136),L("MESMA PORTA",160,156)],
  wait:()=>[L("PORTA "+door,160,32),L(net.online?"ESPERANDO":"CONECTANDO",160,64),L(net.online?(sou?"O NORI...":"A CAJU..."):(net.on&&net.waited()>8000?"SEM INTERNET?":"..."),160,84),L("CANCELAR",160,152,"back")],
  lost:()=>[L("SEU PAR SAIU",160,56),L("PORTAS",160,104,"online"),L("INICIO",160,136,"title")],
  map:()=>[Object.assign(L(guest()?(map.tab==="host"?"":"SUGERIR"):"JOGAR",160,164,"play"),{hit:[80,136,160,48]})]
};
let chosen=0,optionsFrom="start";
const screen=()=>SCREENS[mode]?{walls:FRAME,decor:[],labels:SCREENS[mode]()}:project.screens[mode];
const menuItems=()=>{const s=screen();return s?s.labels.filter(l=>l.action!=="none"&&l.text).sort((a,b)=>a.y-b.y||a.x-b.x):[]};
function go(m){
  clearInput();held=null;if(m==="editor"){mode=m;tray.open=false;bgKey="";root.hidden=!TELA;$("editor").hidden=TELA;editor.open();if(TELA&&!settings.criar){settings.criar=true;store.set("opcoes",settings);toast("ESCOLHA UMA PECA","E TOQUE NA FASE")}return}
  const entering=m==="map"&&mode!=="map";mode=m;chosen=0;bgKey="";dirty=true;tray.open=false;if(m==="end"&&!test)sound("end");root.hidden=false;$("editor").hidden=true;
  if(m==="map"){if(!tabs().includes(map.tab))map.tab=tabs()[0];if(entering)shareMap(true);else shareMap()}
  if(m==="door")chosen=door-1;
}
function activate(a){
  if(test&&test.screen){leaveTest("Botão: "+a);return}
  if(!["play","back","restart"].includes(a))sound("ok");
  if(a==="sound"){settings.sound=!settings.sound;store.set("opcoes",settings);wakeAudio();setTimeout(()=>sound("ok"),60);dirty=true}
  if(a==="rot"){settings.rot=ROTS[(ROTS.indexOf(settings.rot)+1)%ROTS.length];store.set("opcoes",settings);lockScreen();refit()}
  if(a==="bezel")nextBezel();
  if(a==="start"){if(TOUCH&&!window.App&&root.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});go("mode")}
  if(a==="create")go("editor");
  if(a==="options"){optionsFrom=mode;go("options")}
  if(a==="swipe"||a==="joy"){settings.ctl=a;store.set("opcoes",settings);dirty=true}
  if(a==="solo"||a==="local"){play=a;map.tab="levels";selectNewest();go("map")}
  if(a==="online"){hangUp();go("gender")}
  if(a==="girl"||a==="boy"){sou=a==="girl"?1:0;go("door")}
  if(a.startsWith("door")){door=+a[4];connect()}
  if(a==="play")mapPlay();
  if(a==="back")back();
  if(a==="resume"&&game){mode="play";bgKey="";clearInput();dirty=true}
  if(a==="restart"){mode="play";bgKey="";act({k:"r"})}
  if(a==="map"){if(test)leaveTest("");else if(guest())toast("O HOST ESCOLHE");else go("map")}
  if(a==="title"){if(test){leaveTest("");return}if(mode==="end"&&play==="online"){net.host?go("map"):toast("ESPERE O HOST");return}clearTimeout(nextTimer);hangUp();go("start")}
}
// Devolve false só quando não há para onde voltar (o app Android então fecha).
function back(){
  if(sheet){closeSheet();return true}
  if(mode==="editor"){if(!TELA||!editor.tela.volta())editor.leave();return true}
  if(test&&(test.screen||mode==="pause")){leaveTest("");return true}
  if(mode==="start")return false;
  sound("back");
  if(mode==="play"){if(!finishing)go("pause")}
  else if(mode==="pause")activate("resume");
  else if(mode==="options")go(optionsFrom);
  else if(mode==="door")go("gender");
  else if(mode==="wait"){hangUp();go("door")}
  else if(mode==="map"){if(play==="online"){hangUp();go("gender")}else go("mode")}
  else if(mode==="gender"||mode==="lost")go("mode");
  else {hangUp();go("start")}
  return true;
}
window.onAppBack=back;
// O app baixou uma versão nova: avisa se estiver na tela inicial e troca quando voltarem a ele por ali.
window.podeTrocar=()=>mode==="start";
window.novaVersao=()=>{if(mode==="start")toast("VERSAO NOVA PRONTA!","FECHE E ABRA O JOGO")};
function startTest(scene){
  test=scene;hangUp();play=TOUCH?"solo":"local";
  if(scene.screen){const n=scene.screen;mode="";go(n);return}
  root.hidden=false;$("editor").hidden=true;bgKey="";openLevel(scene.level,{list:"test",i:-1});
}
function leaveTest(msg){test=null;clearTimeout(nextTimer);finishing=false;game=null;go("editor");editor.status(msg)}

// ===== DESENHO =====
function drawMenu(now){
  const s=screen(),opts=menuItems();backdrop("menu:"+mode,s.walls);
  for(const d of s.decor)image(d.sprite,d.x*16,d.y*16);
  if(mode==="map")drawMap(now);
  if(mode==="gender"){image("p2-animation 1-000.png",80,80-(chosen===0?Math.floor(now/300)%2:0));image("p1-animation 1-000.png",224,80-(chosen===1?Math.floor(now/300)%2:0))}
  if(mode==="door")for(let n=1;n<=5;n++){image(n-1===chosen?"porta-open-004.png":"porta-animation 1-000.png",8+n*48,80);if(n-1===chosen)image(sou?"p2-animation 1-000.png":"p1-animation 1-000.png",8+n*48,98-Math.floor(now/300)%2)}
  if(mode==="wait"){const t=now/20%352;image("porta-open-004.png",152,112);image(sou?"p2-animation 1-000.png":"p1-animation 1-000.png",152+(Math.abs(t-176)-88),t%16<8?127:128)}
  for(const l of s.labels){
    if(!l.text)continue;
    font(l.text,l.x+l.text.length*8,l.y,l.ink||"dark");
    if(l===opts[chosen]||(opts[chosen]&&l.action===opts[chosen].action&&l.action!=="none"&&mode!=="gender"&&mode!=="door"&&SCREENS[mode])){
      if(l.x>=16)font(">",l.x-8,l.y,l.ink||"dark");
      else{ctx.fillStyle=l.ink==="light"?LIGHT:DARK;ctx.fillRect(l.x,l.y+15,l.text.length*16,1)}
    }
  }
  if(test||(mode!=="start"&&mode!=="end")){ctx.fillStyle=DARK;ctx.fillRect(0,0,20,16);icon("back",5,4,LIGHT)}
}
const aberta=def=>{if(aberta.de!==def){aberta.de=def;aberta.sim=false;for(let x=0;x<20;x++)if(!game.walls.has(x+",12"))aberta.sim=true}return aberta.sim};
function drawPlay(now){
  const def=game.def,st=game.state,f=Math.floor(now/200),flow=Math.floor(now/100)%8;
  // Fase com passagem ou chão na última fileira, onde a tela maior corta: o cenário sobe para mostrar tudo.
  const sobe=CB&&aberta(def)?CB:0;backdrop("play"+sobe,def.walls,sobe);
  ctx.save();ctx.beginPath();ctx.rect(0,0,WIDTH,HEIGHT);ctx.clip();ctx.translate(0,-sobe); // quem sai some na borda da fase
  if(!sobe)font(def.name,WIDTH/2,CT?CT-1:0); // antes das peças: porta na parede de cima fica na frente do nome
  for(const r of def.river){
    const x=r[0]*16,y=r[1]*16;blit(art.river[r[2]][flow],x,y);ctx.fillStyle=LIGHT; // margem clara, para o rio não sumir entre paredes
    DIRS.forEach(([a,b])=>{if(!game.water([r[0]+a,r[1]+b]))ctx.fillRect(x+(a>0?15:0),y+(b>0?15:0),a?1:16,b?1:16)});
  }
  for(const h of def.holes)blit(art.hole,h[0]*16,h[1]*16);
  for(const b of def.buttons)image(game.boxAt(b)!==-1?"botao-animation 2-00"+f%8+".png":"botao-animation 1-000.png",b[0]*16,b[1]*16);
  for(const p of def.plates)blit(game.someoneAt(p)?art.plateOn:art.plate,p[0]*16,p[1]*16);
  def.keys.forEach((k,i)=>{if(st.keys[i]===-1)blit(art.key,k[0]*16,k[1]*16-(f>>1)%2)});
  const opening=(t)=>"porta-open-00"+clamp(Math.floor((now-t)/200),0,4)+".png";
  def.doors.forEach((d,i)=>image(st.doors[i]?opening(doorTimes[i]):"porta-animation 1-000.png",d[0]*16,d[1]*16));
  def.locks.forEach((d,i)=>st.locks[i]?image(opening(lockTimes[i]),d[0]*16,d[1]*16):blit(art.lock,d[0]*16,d[1]*16));
  def.gates.forEach((d,i)=>{ // em cima do rio, o portão é uma comporta
    const agua=game.river.get(keyOf(d)),k=agua===undefined?-1:agua%2;
    blit(st.gates[i]?(k<0?art.gateOpen:art.sluiceOpen[k]):k<0?art.gate:art.sluice[k],d[0]*16,d[1]*16);
  });
  const wet=p=>game.water(p),ridden=b=>st.players.some((p,i)=>!st.escaped[i]&&same(p,b));
  st.boxes.forEach((b,i)=>{ // primeiro as que já viraram chão
    if(!b[2]||boxTrack[i].length)return;ctx.fillStyle=LIGHT;ctx.fillRect(b[0]*16,b[1]*16,16,16);blit(art.filled,b[0]*16,b[1]*16);
  });
  st.boxes.forEach((b,i)=>{
    if(b[2]&&!boxTrack[i].length)return;const p=trackPos(boxTrack[i],b,now);if(b[2]&&!boxTrack[i].length){dirty=true;return}
    // A caixa é vazada (deixa ver o botão embaixo), menos por cima de um buraco, aberto ou tapado.
    const over=def.holes.some(h=>Math.abs(h[0]-p[0])<1&&Math.abs(h[1]-p[1])<1);
    wet(b)?blit(ridden(b)?art.raft:art.float,p[0]*16,p[1]*16+(boxTrack[i].length?0:(f>>1)%2)):over?blit(art.float,p[0]*16,p[1]*16):image("caixa-animation 1-000.png",p[0]*16,p[1]*16);
  });
  const heads=[];
  st.players.forEach((b,i)=>{
    const p=trackPos(playerTrack[i],b,now),x=Math.round(p[0]*16),y=Math.round(p[1]*16)-(b&&wet(b)?3:0);heads.push([x+8,y]);
    if(!b||(st.escaped[i]&&!playerTrack[i].length))return;
    image(i?"p2-animation 1-000.png":"p1-animation 1-000.png",x,y);
    let n=0;def.keys.forEach((k,j)=>{if(st.keys[j]===i)blit(art.miniKey,x+11+4*n++,y+4)});
    if(!talking(i,now)&&((play==="solo"&&i===active&&!(separado()&&porToque))||(play==="online"&&i===me&&now-levelStarted<5000))){ // seta de quem está sendo controlado
      const Y=y-7-Math.floor(now/400)%2;ctx.fillStyle=LIGHT;ctx.fillRect(x+4,Y-1,8,3);ctx.fillRect(x+5,Y+2,6,1);ctx.fillRect(x+6,Y+3,4,1);ctx.fillRect(x+7,Y+4,2,1);
      ctx.fillStyle=DARK;ctx.fillRect(x+5,Y,6,1);ctx.fillRect(x+6,Y+1,4,1);ctx.fillRect(x+7,Y+2,2,1);
    }
  });
  if(sobe){ // o nome desce até onde a tela começa, com fundo
    ctx.fillStyle=DARK;const w=Math.min(20,def.name.length)*16;ctx.fillRect(160-w/2,16,w,CT+sobe-1);font(def.name,WIDTH/2,sobe+(CT?CT-1:0));
  }
  heads.forEach(([x,y],i)=>drawBubble(i,x,y,now));
  const fade=1-(now-levelStarted)/FADE_MS;
  if(fade>0){ctx.fillStyle="rgba(5,27,44,"+fade+")";ctx.fillRect(0,0,WIDTH,HEIGHT)}
  ctx.restore();
  if(!bezel||bezel.naFase)for(const h of hud)drawHud(h);
  if(settings.ctl==="joy")for(const t of touches.values())drawJoystick(t);
}
function drawHud(h){
  ctx.fillStyle=DARK;ctx.fillRect(h.x,h.y,h.w,h.h);if(h.w>16)frame(h.x,h.y,h.w,h.h,LIGHT);
  const x=h.x+((h.w-9)>>1),y=h.y+((h.h-8)>>1);
  if(mode==="editor"){ctx.fillStyle=LIGHT;BEZEL.kit.EDICAO[h.a].forEach((r,j)=>{for(let i=0;i<9;i++)if(r[i]==="#")ctx.fillRect(x+i,y+j,1,1)});return}
  if(h.a!=="emote"){icon(h.a==="restart"?"redo":h.a,x,y,LIGHT);return}
  // Balãozinho com o emote padrão dentro: mostra o que o gesto manda com um toque.
  if(h.w>16){speech(h.x+(h.w>>1),h.y+(h.h>>1)+7);blit(art.emote[emoteAt(0)],x,h.y+(h.h>>1)-6)}else{ctx.fillStyle=LIGHT;ctx.fillRect(h.x+1,h.y+1,14,11);ctx.fillRect(h.x+6,h.y+12,3,1);ctx.fillRect(h.x+7,h.y+13,1,1);blit(art.emote[emoteAt(0)],h.x+3,h.y+3)}
}
// Balão de fala 15×12 com rabicho; (x,y) é a ponta.
function speech(x,y){
  const X=x-7,Y=y-14;
  ctx.fillStyle=LIGHT;ctx.fillRect(X-1,Y,17,11);ctx.fillRect(X,Y-1,15,13);ctx.fillRect(x-2,Y+12,5,2);ctx.fillRect(x-1,Y+14,3,1);
  frame(X,Y,15,11,DARK);ctx.fillStyle=DARK;ctx.fillRect(x-2,Y+11,1,1);ctx.fillRect(x+2,Y+11,1,1);ctx.fillRect(x-1,Y+12,1,1);ctx.fillRect(x+1,Y+12,1,1);ctx.fillRect(x,Y+13,1,1);
  ctx.fillStyle=LIGHT;ctx.fillRect(x-1,Y+10,3,2);ctx.fillRect(x,Y+12,1,1);
}
const EMOTE_MS=2400,talking=(i,now)=>!!bubbles[i]&&now-bubbles[i].at<EMOTE_MS;
function drawBubble(i,x,y,now){
  if(!talking(i,now))return;
  const X=clamp(x,9,WIDTH-9),Y=Math.max(16,y-1)+(now-bubbles[i].at<100?2:0);
  speech(X,Y);blit(art.emote[bubbles[i].e],X-4,Y-12);
}
const CELL=[32,28];
const mapEmote={a:"emote",x:304,y:0,w:16,h:16,pad:12};
const trayPos=()=>mode==="map"?{x:170,y:20}:tray;
function drawTray(){
  const {x,y}=trayPos();ctx.fillStyle=LIGHT;ctx.fillRect(x-3,y-3,134,62);frame(x-2,y-2,132,60,DARK);
  settings.emotes.forEach((e,n)=>{
    const X=x+(n%4)*CELL[0],Y=y+(n>>2)*CELL[1],on=held&&held.n===n;
    if(on){ctx.fillStyle=DARK;ctx.fillRect(X+3,Y+2,26,24)}
    if(!on||!held.on)blit((on?art.emoteLight:art.emote)[e],X+12,Y+(n<4?6:10));
    if(n<4){ctx.fillStyle=on?LIGHT:DARK;for(let k=0;k<=n;k++)ctx.fillRect(X+15-n*3+k*6,Y+18,3,4)} // quantos toques
  });
  if(held&&held.on)speech(held.x,held.y-2),blit(art.emote[emoteAt(held.n)],held.x-4,held.y-14);
}
// ===== CONTRASTE ===== (roda lateral de Game Boy: menos contraste = o escuro some no claro e a tela perde um pouco de brilho)
const WHEEL={x:305,w:14,h:66,top:26,len:36};
const wheelX=()=>bezel&&bezel.roda?bezel.roda.x:WHEEL.x;
const wheelBox=()=>bezel&&bezel.roda?bezel.roda.toque:[mode==="play"?298:294,wheelY(),50,WHEEL.h+4];
function wheelY(){ // no aparelho; sem ele, na parede direita, o mais alto que der sem cobrir uma passagem
  if(bezel&&bezel.roda)return bezel.roda.y;
  if(mode!=="play"||!game)return 18;
  for(let y=18;y<=122;y+=8){let k=Math.floor(y/16);const end=(y+WHEEL.h-1)/16;while(k<=end&&game.walls.has("19,"+k))k++;if(k>end)return y}
  return 18;
}
function drawWheel(){
  const y=wheelY(),x=wheelX(),k=(100-settings.contrast)/75,ap=modelo();
  if(ap&&ap.roda&&bezel&&bezel.roda){ap.roda(ctx,x,y,k,S);return}
  ctx.fillStyle=DARK;ctx.fillRect(x,y,WHEEL.w,WHEEL.h);frame(x,y,WHEEL.w,WHEEL.h,LIGHT);
  blit(art.contrast,x+3,y+4);
  ctx.fillStyle=LIGHT;ctx.fillRect(x+6,y+WHEEL.top-6,1,WHEEL.len+6);ctx.fillRect(x+7,y+WHEEL.top-6,1,WHEEL.len+6);
  for(let i=0;i<=4;i++)ctx.fillRect(x+3,y+WHEEL.top-4+i*9,2,1);
  const K=y+WHEEL.top-6+Math.round(k*(WHEEL.len));ctx.fillStyle=DARK;ctx.fillRect(x+2,K-1,10,7);ctx.fillStyle=LIGHT;ctx.fillRect(x+3,K,8,5);ctx.fillStyle=DARK;ctx.fillRect(x+4,K+2,6,1);
}
function setContrast(v){v=clamp(Math.round(v),25,100);if(v===settings.contrast)return;settings.contrast=v;store.set("opcoes",settings);dirty=true}
// Um véu só faz os dois efeitos: puxa o escuro para o claro (a) e depois tudo um pouco para o escuro (b).
function veil(c){
  const a=.65*(100-c)/75,b=.24*(100-c)/75,A=1-(1-a)*(1-b),mix=(l,d)=>Math.round((l*a*(1-b)+d*b)/A);
  return "rgba("+mix(139,5)+","+mix(200,27)+","+mix(254,44)+","+A.toFixed(4)+")";
}
let wheeling=null; // {id, y do dedo, contraste no início, já arrastou}
const wheelTo=y=>setContrast(100-75*(y-wheelY()-WHEEL.top+4)/WHEEL.len);

function disc(cx,cy,r,color){ctx.fillStyle=color;for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y+r*.8));ctx.fillRect(cx-w,cy+y,w*2+1,1)}}
function drawJoystick(t){
  const u=(window.devicePixelRatio||1)/S,x=Math.floor(t.ax*u)-OX,y=Math.floor(t.ay*u)-OY,R=Math.round(44*u),k=Math.round(18*u);
  disc(x,y,R,LIGHT);disc(x,y,R-1,DARK);
  const a=(t.x-t.ax)*u,b=(t.y-t.ay)*u,m=Math.max(1,Math.hypot(a,b)/Math.max(1,R-k));disc(Math.round(x+a/m),Math.round(y+b/m),k,LIGHT);
}
function render(now){
  if((mode==="editor"&&!TELA)||!ready)return;
  const lines=play==="online"&&net.stale?["RECONECTANDO..."]:now<toastEnd?toastText:null;
  const solto=(!!lines&&lines.some(l=>l.length>18))||tray.open||!!wheeling||(settings.ctl==="joy"&&touches.size>0),chave=[mode==="play",mode==="editor"&&editor.tela.versao,settings.bezel,settings.contrast,emoteAt(0),mode==="play"?"":play].join();
  inteiro=solto||fora||pintado!==chave;fora=solto;pintado=chave;ctx.save();
  if(mode==="play")drawPlay(now);else if(mode==="editor")editor.tela.desenha();else drawMenu(now);
  if(mode==="map"&&play==="online")drawHud(mapEmote);
  if(tray.open)drawTray();
  if(mode!=="editor"||(bezel&&bezel.roda))drawWheel();
  if(lines){
    const w=Math.max(...lines.map(l=>l.length))*16+16,h=lines.length*18+8,x=160-w/2,y=mode==="play"?HEIGHT-h-12:80-h/2;
    ctx.fillStyle=LIGHT;ctx.fillRect(x-1,y-1,w+2,h+2);ctx.fillStyle=DARK;ctx.fillRect(x,y,w,h);lines.forEach((l,i)=>font(l,160,y+5+i*18));
  }
  const ap=modelo(),real=ap&&ap.fisico; // no aparelho realista o contraste mexe só na tela, e a borda faz sombra nela
  if(settings.contrast<100){ctx.fillStyle=veil(settings.contrast);real?ctx.fillRect(0,0,WIDTH,HEIGHT):ctx.fillRect(-OX,-OY,VW,VH)}
  if(real){for(const f of casco(true).sombra)ctx.drawImage(...f)}
  ctx.restore();
}
let lastBeat=-1,avisoVisto=0;
function tick(now){
  requestAnimationFrame(tick);
  if(mode==="editor"){if(TELA&&(dirty||wheeling||toastEnd>avisoVisto)){if(now>toastEnd)avisoVisto=toastEnd;dirty=false;render(now)}return}
  if(mode==="play"){attempt(0,now,true);attempt(1,now,true)}
  runRiver(now);
  // Parado, redesenha só 10x por segundo; em movimento, na taxa máxima da tela.
  const beat=Math.floor(now/100),live=mode==="wait"||(mode==="play"&&(moving()||wheeling||now-levelStarted<FADE_MS+50));
  if(dirty||live||beat!==lastBeat){dirty=false;lastBeat=beat;render(now)}
}

// ===== TECLADO =====
addEventListener("keydown",e=>{
  if(sheet){if(e.code==="Escape"){e.preventDefault();closeSheet()}return}
  if(mode==="editor"&&TELA&&e.code==="Escape"){e.preventDefault();back();return}
  if(mode==="editor"||e.ctrlKey||e.metaKey||e.altKey)return;
  const c=e.code,dir=KEYS[c];
  const num=/^(Digit|Numpad)[1-8]$/.test(c)?+c.slice(-1):0;
  if(c==="Minus"||c==="Equal"){setContrast(settings.contrast+(c==="Equal"?5:-5));return}
  if(dir||num||["Space","Enter","Escape","KeyZ","KeyR","KeyE","KeyC","KeyL","Tab"].includes(c))e.preventDefault();else return;
  if(e.repeat&&!(mode==="map"&&dir))return;
  if(c==="Escape"){if(tray.open){tray.open=false;dirty=true}else back();return}
  if(num){sendEmote(emoteWho(),emoteAt(num-1));return}
  if(c==="KeyE"){sendEmote(play==="local"?0:emoteWho());return}
  if(mode==="play"){
    if(c==="Tab"||(c==="Space"&&play==="solo")){porToque=false;swap()}
    else if(c==="KeyR"||(c==="Space"&&play==="local"))act({k:"r"});
    else if(c==="Enter")sendEmote(play==="local"?1:emoteWho());
    else if(c==="KeyZ")act({k:"u"});
    else if(dir){porToque=false;keys.set(c,++keyOrder);const i=owner(dir[0]);pending[i]=[dir[1],dir[2]];attempt(i,performance.now())}
    return;
  }
  if(mode==="map"&&!dir&&(c==="KeyC"||c==="KeyL")){const b=mapButtons().find(b=>b.art===(c==="KeyC"?"share":"scan"));if(b)b.f();return}
  if(mode==="map"&&dir){mapMove(dir[1],dir[2]);return}
  const o=menuItems();dirty=true;
  if(dir&&o.length)sound("move");
  if(dir&&o.length)chosen=(chosen+o.length+(dir[1]+dir[2]))%o.length;
  if((c==="Enter"||c==="Space")&&o[chosen])activate(o[chosen].action);
});
addEventListener("keyup",e=>keys.delete(e.code));
addEventListener("blur",clearInput);
document.addEventListener("visibilitychange",()=>{if(document.hidden)clearInput();dirty=true});

// ===== TOQUE =====
const inBox=(x,y,b)=>x>=b[0]&&x<b[0]+b[2]&&y>=b[1]&&y<b[1]+b[3];
// Um dedo joga: deslizar anda, e um toque troca de personagem na hora em que solta.
// Emote: um dedo fica na tela (parado ou andando) e outro toca 1 a 4 vezes. Fala o personagem do dedo que ficou.
const TOQUE=350,CONTA=700; // até quanto dura um toque; pausa que recomeça a conta
const when=e=>e.timeStamp||performance.now(); // hora do toque, não a de quando o jogo conseguiu atender
const junto=(a,b)=>!(play==="local"||separado())||a.half===b.half;
function apoio(t){ // o dedo que ficou na tela. No local, o outro lado é de outra pessoa.
  const l=[...touches.values()];return l.find(o=>junto(o,t))||(play==="local"?null:l[0])||null;
}
let falando=0,ultimoEmote=null; // o par só recebe o emote final, não os que passaram na contagem
function falaPar(){clearTimeout(falando);if(ultimoEmote===null)return;const e=ultimoEmote;ultimoEmote=null;if(play==="online")net.send({t:"em",e})}
function conta(o,now){
  o.n=o.n&&now-o.falou<CONTA?Math.min(o.n+1,4):1;o.falou=now;const i=o.who();if(separado())active=i;
  showEmote(i,ultimoEmote=emoteAt(o.n-1));clearTimeout(falando);falando=setTimeout(falaPar,CONTA/2);
}
board.addEventListener("pointerdown",e=>{
  if(!ready||e.button)return;e.preventDefault();
  const c=at(e);
  const r=(window.devicePixelRatio||1)/S,x=c.x*r-OX,y=c.y*r-OY;dirty=true;
  // Outro dedo do mesmo toque múltiplo: não vale como botão nem slider.
  const fresh=mode==="play"&&[...touches.values()].some(t=>!t.used&&when(e)-t.at<150&&junto(t,{half:x<WIDTH/2?0:1}));
  if(!wheeling&&!fresh&&(mode!=="editor"||(bezel&&bezel.roda))&&inBox(x,y,wheelBox())){
    wheeling={id:e.pointerId,x,y,from:settings.contrast,used:false};try{board.setPointerCapture(e.pointerId)}catch(x){}return;
  }
  if(mode==="editor"){if(editor.tela.desce(x,y,e.pointerId))try{board.setPointerCapture(e.pointerId)}catch(x){}return}
  if(tray.open){
    const p=trayPos(),n=trayCell(x,y);if(held)return;
    if(n>=0){held={id:e.pointerId,n,x,y,sx:x,sy:y,on:false};try{board.setPointerCapture(e.pointerId)}catch(x){}return}
    tray.open=inBox(x,y,[p.x-6,p.y-6,140,68]);return;
  }
  if(mode==="map"&&play==="online"&&inBox(x,y,[288,-20,60,38])){tray.open=true;return}
  if(mode==="play"){
    const hits=hud.filter(h=>inBox(x,y,[h.x-h.pad,h.y-h.pad,h.w+2*h.pad,h.h+2*h.pad])).sort((a,b)=>Math.hypot(a.x+a.w/2-x,a.y+a.h/2-y)-Math.hypot(b.x+b.w/2-x,b.y+b.h/2-y));
    if(hits.length&&!fresh){const a=hits[0].a;a==="pause"?back():a==="emote"?tray.open=true:act({k:a==="undo"?"u":"r"});return}
    const half=x<WIDTH/2?0:1;porToque=true;
    touches.set(e.pointerId,{half,who:dono(half),ax:c.x,ay:c.y,x:c.x,y:c.y,dir:null,used:false,at:when(e),n:0,falou:0});
    try{board.setPointerCapture(e.pointerId)}catch(x){}
    return;
  }
  if(bezel&&modelo().sempre&&hud.some(h=>h.a==="undo"&&inBox(x,y,[h.x-h.pad,h.y-h.pad,h.w+2*h.pad,h.h+2*h.pad]))){back();return} // botão de verdade: VOLTA também volta de menu
  if((test||(mode!=="start"&&mode!=="end"))&&inBox(x,y,[-40,-24,84,46])){back();return}
  if(mode==="map"){
    const tool=mapButtons().find(b=>inBox(x,y,[b.x-10,154,44,40]));if(tool){sound("ok");tool.f();return}
    if(y>=16&&y<44){mapTab(x<160?-1:1);return}
    const l=mapList(),sel=l[mapSel()],page=sel?sel.pos[0]:0,[a,b]=pageSides(l,page);
    // A fase mais próxima do dedo ganha; as setas de página ficam nas beiradas.
    let k=-1,best=27;l.forEach((n,i)=>{const q=Math.max(Math.abs(x-n.pos[1]),Math.abs(y-n.pos[2]));if(n.pos[0]===page&&q<best){best=q;k=i}});
    if(k>=0){k===map.sel&&map.tab!=="host"?mapPlay():mapSelect(k);return}
    if(isFinite(a)&&inBox(x,y,[-20,70,52,60])){mapPage(-1);return}
    if(isFinite(b)&&inBox(x,y,[288,70,52,60])){mapPage(1);return}
  }
  const o=menuItems(),d=l=>Math.abs(y-l.y-8);
  const hit=o.filter(l=>inBox(x,y,l.hit||[l.x-24,l.y-8,l.text.length*16+48,32])).sort((a,b)=>d(a)-d(b))[0];
  if(hit){chosen=o.indexOf(hit);activate(hit.action)}
});
board.addEventListener("pointermove",e=>{
  const c=at(e);
  if(wheeling&&e.pointerId===wheeling.id){
    const r=(window.devicePixelRatio||1)/S,dx=c.x*r-OX-wheeling.x,dy=c.y*r-OY-wheeling.y;
    if(!wheeling.used&&mode==="play"&&Math.abs(dx)>6&&Math.abs(dx)>Math.abs(dy)){ // era um swipe que começou em cima do slider
      const half=1;porToque=true;touches.set(e.pointerId,{half,who:dono(half),ax:c.x-dx/r,ay:c.y-dy/r,x:c.x,y:c.y,dir:null,used:false,at:performance.now(),n:0,falou:0});wheeling=null;
    }else{if(Math.abs(dy)>3)wheeling.used=true;if(wheeling.used)setContrast(wheeling.from-75*dy/WHEEL.len);return}
  }
  if(held&&held.id===e.pointerId){
    const r=(window.devicePixelRatio||1)/S;held.x=Math.round(c.x*r-OX);held.y=Math.round(c.y*r-OY);dirty=true;
    if(Math.hypot(held.x-held.sx,held.y-held.sy)>7)held.on=true;
    if(held.on){const n=trayCell(held.x,held.y);if(n>=0&&n!==held.n){moveEmote(held.n,n);held.n=n}}
    return;
  }
  if(mode==="editor"){const r=(window.devicePixelRatio||1)/S;editor.tela.anda(c.x*r-OX,c.y*r-OY,e.pointerId);return}
  const t=touches.get(e.pointerId);if(!t)return;
  t.x=c.x;t.y=c.y;let dx=t.x-t.ax,dy=t.y-t.ay;const joy=settings.ctl==="joy",dist=Math.hypot(dx,dy);
  if(joy){
    dirty=true;if(dist>56){t.ax+=dx*(1-56/dist);t.ay+=dy*(1-56/dist)}  // a base acompanha o dedo
    if(dist<12){t.dir=null;return}
  }else if(dist<(t.dir?20:12))return;
  // Quem está no meio do gesto treme mais: só anda se deslizar para valer.
  if(!t.dir&&dist<30){
    const now=when(e),outro=[...touches.values()].some(o=>o!==t&&!o.used&&junto(o,t));
    if((outro&&(t.n||now-t.at<250))||(t.n&&now-t.falou<CONTA))return;
  }
  const ax=Math.abs(dx),ay=Math.abs(dy);
  if(t.dir&&Math.max(ax,ay)<1.3*Math.min(ax,ay))return; // diagonal: mantém a direção
  const d=ax>ay?[Math.sign(dx),0]:[0,Math.sign(dy)];
  if(!joy){t.ax=t.x;t.ay=t.y}
  if(!same(d,t.dir)){t.dir=d;t.used=true;const i=t.who();if(separado())active=i;pending[i]=d;attempt(i,performance.now())}
});
const lift=e=>{
  if(wheeling&&e.pointerId===wheeling.id){if(!wheeling.used&&e.type==="pointerup")wheelTo(wheeling.y);wheeling=null;dirty=true;return}
  if(held&&held.id===e.pointerId){const h=held;held=null;dirty=true;if(!h.on&&e.type==="pointerup"){tray.open=false;sendEmote(emoteWho(),emoteAt(h.n))}return}
  if(mode==="editor"){editor.tela.sobeDedo(e.pointerId,e.type!=="pointerup");return}
  const c=at(e),t=touches.get(e.pointerId);if(!t)return;touches.delete(e.pointerId);dirty=true;
  if(t.n)falaPar();
  const now=when(e);if(t.used||t.n||e.type!=="pointerup"||now-t.at>=TOQUE)return;
  const o=apoio(t);if(o)conta(o,now);else if(play==="solo"&&!separado())swap();
};
board.addEventListener("pointerup",lift);board.addEventListener("pointercancel",lift);
board.addEventListener("contextmenu",e=>e.preventDefault());

// ===== INÍCIO =====
function boot(){
  refreshShipped();
  lockScreen();document.addEventListener("fullscreenchange",lockScreen);
  addEventListener("orientationchange",()=>{if(rawW&&turnFor(rawW,rawH)!==turn)refit()}); // virar de ponta-cabeça não muda o tamanho da tela
  let espera=0,medida=null;const mede=()=>{espera=0;if(medida){const m=medida;medida=null;if(m[0]!==rawW||m[1]!==rawH)fit(m[0],m[1])}};
  new ResizeObserver(es=>{
    const b=es[es.length-1].devicePixelContentBoxSize,r=window.devicePixelRatio||1,w=root.clientWidth*r,h=root.clientHeight*r;
    // Medida exata do navegador, conferida contra a estimativa por DPR.
    b&&Math.abs(b[0].inlineSize-w)<=r+1&&Math.abs(b[0].blockSize-h)<=r+1?medida=[b[0].inlineSize,b[0].blockSize]:medida=[Math.round(w),Math.round(h)];
    // A primeira medida vale na hora; enquanto a tela ainda está mudando de tamanho (barra do navegador, janela), espera ela parar.
    if(!rawW)mede();else{clearTimeout(espera);espera=setTimeout(mede,120)}
  }).observe(root,"devicePixelContentBoxSize" in ResizeObserverEntry.prototype?{box:"device-pixel-content-box"}:{});
  Promise.all(Object.entries(ASSETS).map(([name,src])=>new Promise((ok,no)=>{const im=sprites[name]=new Image();im.onload=ok;im.onerror=()=>no(new Error(name));im.src=src}))).then(()=>{
    const tint=color=>{const s=sprites["spritefont.png"],c=document.createElement("canvas");c.width=s.naturalWidth;c.height=s.naturalHeight;const g=c.getContext("2d");g.drawImage(s,0,0);g.globalCompositeOperation="source-in";g.fillStyle=color;g.fillRect(0,0,c.width,c.height);return c};
    darkFont=tint(DARK);lightFont=tint(LIGHT);makeArt();ready=true;dirty=true;requestAnimationFrame(tick);
    if(window.App&&App.pronto)requestAnimationFrame(()=>requestAnimationFrame(()=>App.pronto())); // já desenhou sem erro: o app pode confiar nesta versão
  }).catch(console.error);
}
window.jogo={get tela(){return editor.tela.estado},get mode(){return mode},get state(){return game&&copy(game.state)},get cur(){return cur},get play(){return play},get active(){return active},get scale(){return {S,VW,VH,OX,OY,CT,CB}},get map(){return Object.assign({},map,{list:mapList()})},get progress(){return progress},activate,mapSelect,act,get turn(){return turn},get bezel(){return bezel&&Object.assign({id:modelo().id},bezel)},get wheel(){return {x:wheelX(),y:wheelY(),w:WHEEL.w,h:WHEEL.h}},encodeLevel,decodeLevel,qrMatrix,shareLevel,scanLevel,receiveLevel,collect,get sheet(){return !!sheet},get suggestions(){return suggestions},get bubbles(){return bubbles},get tray(){return Object.assign({open:!!tray.open},trayPos())},get settings(){return settings},openLevel,Puzzle,cleanLevel,get hud(){return hud},get host(){return net.host},get p2p(){return net.p2p},get project(){return project},net};
