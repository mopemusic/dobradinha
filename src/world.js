// ===== MAPA DE FASES =====
// Cada fase guarda id, pos [página,x,y] e next {saída: id da fase seguinte}.
const PER=10, EXITS=[1,2,3,4];
const newId=()=>"x"+Math.random().toString(36).slice(2,9);
const slot=i=>{const k=i%PER,r=k<5?0:1,c=k%5;return [Math.floor(i/PER),48+(r?4-c:c)*56,r?122:78]};
const MAPBOX=[48,272,74,122]; // onde o centro de uma fase pode ficar
const near=(a,b)=>a[0]===b[0]&&Math.abs(a[1]-b[1])<40&&Math.abs(a[2]-b[2])<40;
const freeAt=(list,pos,except)=>!list.some(l=>l!==except&&l.pos&&near(l.pos,pos));
function freeSlot(list,page=0){
  for(let i=page*PER;i<2000;i++)if(freeAt(list,slot(i)))return slot(i);
  return slot(0);
}
const snapPos=(page,x,y)=>[page,clamp(Math.round(x/4)*4,MAPBOX[0],MAPBOX[1]),clamp(74+Math.round((y-74)/4)*4,MAPBOX[2],MAPBOX[3])];
const goalExits=l=>EXITS.filter(e=>l.doors.some(d=>d[3]===e));
// Porta: [x, y, caixas nos botões para abrir, número da saída]. Até a 1.10 a saída era um ponto à parte, fora da tela;
// aqui ela vira a porta que estava na frente, ou uma porta já aberta no vão. Número 0: porta antiga que é só passagem.
function portasDeSaida(l){
  l.doors.forEach(d=>{if(d.length<4)d.push(0)});
  const goals=l.goals;delete l.goals;if(!Array.isArray(goals)||!goals.length)return l;
  const wall=(x,y)=>l.walls.some(([a,b,w,h])=>a<x*16+16&&a+w>x*16&&b<y*16+16&&b+h>y*16);
  const door=(x,y)=>l.doors.find(d=>d[0]===x&&d[1]===y);
  for(const [x,y,e] of goals){
    const nx=x<0?0:x>19?19:x;if(wall(nx,y))continue; // ninguém chegava lá
    const d=door(x,y)||door(nx,y);if(d){if(!d[3])d[3]=e||1;continue}
    const busy=["boxes","buttons","plates","keys","gates","locks","holes","river","players"].some(k=>(l[k]||[]).some(p=>p&&p[0]===nx&&p[1]===y));
    l.doors.push([busy?x:nx,y,0,e||1]);
  }
  l.doors=l.doors.filter(d=>d[3]||(d[0]>=0&&d[0]<20));return l;
}
// Completa o que faltar em projetos antigos e apaga ligações para fases que não existem.
function fixWorld(p,chain){
  const seen=new Set();
  for(const [name,prefix] of [["levels","f"],["custom","m"],["friends","c"]]){
    const list=p[name];
    list.forEach((l,i)=>{
      for(const k of ["plates","gates","keys","locks","holes","river"])if(!Array.isArray(l[k]))l[k]=[];
      portasDeSaida(l);
      if(typeof l.id!=="string"||seen.has(l.id)){l.id=prefix+(i+1);if(seen.has(l.id))l.id=newId()}
      seen.add(l.id);
      if(!l.next||typeof l.next!=="object")l.next={};
    });
    list.forEach((l,i)=>{if(!Array.isArray(l.pos)||l.pos.length!==3||!l.pos.every(Number.isInteger))l.pos=freeAt(list,slot(i))?slot(i):freeSlot(list)});
    if(chain&&name==="levels")list.forEach((l,i)=>{if(list[i+1])l.next[1]=list[i+1].id});
    list.forEach(l=>{for(const e in l.next)if(!EXITS.includes(+e)||!list.some(t=>t.id===l.next[e]))delete l.next[e]});
  }
  return p;
}
// Progresso: {id da fase: [saídas já usadas]}. A primeira fase está sempre aberta.
function openSet(list,progress){
  const open=new Set(list.length?[list[0].id]:[]);
  for(const l of list)if(progress[l.id]){open.add(l.id);for(const e of progress[l.id])if(l.next[e])open.add(l.next[e])}
  return open;
}
// Cantos do caminho entre duas fases: em L, pelo lado que não atravessa outra fase nem repete a direção de outra saída.
function route(nodes,n,e){
  const by=id=>nodes.find(x=>x.id===id),to=by(n.next[e]),[p,x,y]=n.pos,[q,a,b]=to.pos;
  if(p!==q)return [[x,y],[q>p?304:16,y]];
  if(x===a||y===b)return [[x,y],[a,b]];
  const legs=c=>[[x,y],c,[a,b]],cost=c=>{
    let k=0;const hit=(x0,y0,x1,y1,m)=>Math.min(x0,x1)<m.pos[1]+17&&Math.max(x0,x1)>m.pos[1]-17&&Math.min(y0,y1)<m.pos[2]+17&&Math.max(y0,y1)>m.pos[2]-17;
    for(const m of nodes)if(m!==n&&m!==to&&m.pos[0]===p&&(hit(x,y,c[0],c[1],m)||hit(c[0],c[1],a,b,m)))k+=2;
    for(const o in n.next){const t=o!==String(e)&&by(n.next[o]);if(t&&t.pos[0]===p&&(c[1]===y?t.pos[2]===y&&Math.sign(t.pos[1]-x)===Math.sign(a-x):t.pos[1]===x&&Math.sign(t.pos[2]-y)===Math.sign(b-y)))k++}
    return k;
  };
  return legs(cost([a,y])<=cost([x,b])?[a,y]:[x,b]);
}
// nodes: [{id,name,pos,next,open,done}]. Usado pelo jogo e pelo editor.
function drawWorld(g,nodes,page,selId,now,walk){
  const by=new Map(nodes.map(n=>[n.id,n]));g.fillStyle=DARK;
  const line=(x0,y0,x1,y1,gap)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0)),dx=Math.sign(x1-x0),dy=Math.sign(y1-y0);for(let t=0;t<=n;t+=gap)g.fillRect(x0+dx*t-1,y0+dy*t-1,2,2)};
  for(const n of nodes)for(const e in n.next){
    const to=by.get(n.next[e]);if(!to)continue;
    const gap=n.done===true||(n.done&&n.done.includes(+e))?4:8;
    if(n.pos[0]===page){const c=route(nodes,n,e);for(let i=1;i<c.length;i++)line(...c[i-1],...c[i],gap)}
    else if(to.pos[0]===page)line(page>n.pos[0]?16:304,to.pos[2],to.pos[1],to.pos[2],gap);
  }
  nodes.forEach((n,i)=>{
    if(n.pos[0]!==page)return;
    const x=n.pos[1],y=n.pos[2],X=x-16,Y=y-16;
    g.fillStyle=LIGHT;g.fillRect(X-1,Y-1,34,34);
    if(n.open){g.fillStyle=DARK;g.fillRect(X+1,Y,30,32);g.fillRect(X,Y+1,32,30);font(String(i+1),x,Y+8,"light",g);if(n.done&&n.done.length)image("botao-animation 2-000.png",x+6,y+6,g)}
    else{frame(X,Y,32,32,DARK,g);image("porta-animation 1-000.png",X+8,Y+8,g)}
  });
  const n=by.get(selId);
  if(n&&n.pos[0]===page){
    const X=n.pos[1]-16,Y=n.pos[2]-16;frame(X-2,Y-2,36,36,DARK,g);frame(X-3,Y-3,38,38,DARK,g);
    if(walk){const b=Math.floor(now/400)%2;for(const [dx,dy] of DIRS){blit(art.halo[0],X-1+dx,Y-18-b+dy,g);blit(art.halo[1],X+17+dx,Y-19+b+dy,g)}image("p1-animation 1-000.png",X-1,Y-18-b,g);image("p2-animation 1-000.png",X+17,Y-19+b,g)}
  }
}
