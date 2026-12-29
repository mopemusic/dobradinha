// ===== APARELHO ===== (a moldura de portátil em volta da fase)
// O aparelho só ocupa a sobra: nunca entra na conta do tamanho do pixel (S) nem cobre a fase.
// Cada um mora num arquivo src/bezel-NOME.js e se inscreve com BEZEL.novo({id,nome,desenha}).
// Para ligar mais um no jogo, basta pôr o NOME na lista APARELHOS do build.js.
//   layout = desenha(g, info)
//   g     contexto 2D do tamanho da tela: em pixels do jogo ou, com fisico:true, em pixels do aparelho
//   info  {VW,VH,OX,OY,S, jogo, emote, alvo}
//           jogo   false (menus, mapa) deixa o corpo sem os botões
//           emote  linhas 9×7 do primeiro emote, para o balão do botão
//           alvo   44 px CSS em pixels do jogo (44*dpr/S)
//   layout, tudo em coordenadas DA FASE:
//     hud      [{a:"undo"|"restart"|"emote"|"pause",x,y,w,h,pad}]
//     roda     {x,y,w,h,toque:[x,y,w,h]} do contraste, ou null (fica na parede da fase)
//     bandeja  {x,y} da bandeja de emotes
//     swipe    [[x,y,w,h]] áreas do corpo reservadas para o polegar
//     (separado:true no novo() diz que o corpo tem um lado para cada personagem: no single, cada metade da tela comanda o seu)
//     naFase   true: não há sobra para botões; o jogo desenha os pequenos por cima da fase
// Os de duas cores só usam pixels inteiros do jogo e deixam a fase transparente.
const BEZEL=(()=>{
// ---------- KIT ----------
const FW=320,FH=200,RODA_W=14,RODA_H=66;
// Letras da spritefont do jogo, ponto a ponto. O título usa 2×2 (igual à fonte do jogo); as etiquetas, 1×1.
const LETRAS={A:"..##.. .#..#. #....# #....# ###### #....#",B:"####.. #...#. #####. #....# #....# #####.",C:".##### #..... #..... #..... #..... .#####",D:"#####. .#...# .#...# .#...# .#...# #####.",E:"###### #..... ###... #..... #..... ######",F:"###### #..... ###... #..... #..... #.....",G:".####. #..... #..### #....# #....# .####.",H:"#....# #....# ###### #....# #....# #....#",I:"### .#. .#. .#. .#. ###",J:"..### ...#. ...#. ...#. #..#. .##..",K:"#..#. #..#. ###.. #..#. #...# #...#",L:"#... #... #... #... #... ####",M:"#....# ##..## #.##.# #....# #....# #....#",N:"#....# ##...# #.#..# #..#.# #...## #....#",O:".####. #....# #....# #....# #....# .####.",P:"#####. #....# #####. #..... #..... #.....",Q:".####. #....# #....# #....# #..##. .##.##",R:"#####. #....# #####. #..#.. #...#. #....#",S:".##### #..... .####. .....# .....# #####.",T:"##### ..#.. ..#.. ..#.. ..#.. ..#..",U:"#....# #....# #....# #....# #....# .####.",V:"#.....# #.....# .#...#. .#...#. ..#.#.. ...#...",W:"#.....# #.....# #.....# .#.#.#. .##.##. .#...#.",X:"#....# .#..#. ..##.. ..##.. .#..#. #....#",Y:"#...# #...# .#### ....# #...# .###.",Z:"###### .....# ...##. .##... #..... ######"};
for(const k in LETRAS)LETRAS[k]=LETRAS[k].split(" ");
const ICONE={
  undo:["...#.....","..##.....",".#######.","..##....#","...#....#","........#","........#","..######."],
  restart:["..####.#.",".#....##.","#....###.","#........","#.......#","#.......#",".#.....#.","..#####.."],
  pause:[".##...##.",".##...##.",".##...##.",".##...##.",".##...##.",".##...##.",".##...##.",".##...##."]};
const CORACAO=[".##...##.","####.####","#########",".#######.","..#####..","...###...","....#...."];
// Sprites do jogo (# escuro, o claro, . transparente).
const ARTE={
  nori:[".....######.....","....########....","....########....","....#o#oo#o#....","....#oooooo#....",".....#oooo#.....","...##########...","..#####oo#####..",".##############.",".#oo##oooo##oo#.",".#oo########oo#.","..##o######o##..","....#oooooo#....","...##########...","...##oo##oo##...","....###..###...."],
  caju:["...##########...","..#oo#o#o#o#o#..","..#oooooooooo#..","..#o#o#oo#o#o#..","..#o#ooo#oo#o#..","..#oo#oooo#oo#..","...##########...","......#oo#......","...##########...","...#o#oooo#o#...","...#o######o#...","...#o######o#...","....#oooooo#....","...##########...","...##oo##oo##...","....###..###...."],
  caixa:[".##############.","##oooooooooooo##","#o#o###o###o##o#","#oooooooooooooo#","#o############o#","#o##oo####oo##o#","#o#oooo##oooo#o#","#oooooooooooooo#","#oooooooooooooo#","#oooooooooooooo#","#o#oooooooooo#o#","#o##oooooooo##o#","#o###oooooo###o#","#o####oooo####o#","#oooooooooooooo#",".##############."],
  porta:["###o#o#o#o#o#o##","#oooooooooooooo#","oo#o########o#oo","#oo##########oo#","ooo##########ooo","#o############o#","oo############oo","#o############o#","oo############oo","#o############o#","oo############oo","#o############o#","oo############oo","#o############o#","oo############oo","#o############o#"]};
const hachura=(x,y)=>((x+y)&7)===3?1:0;           // a parede do jogo
const xadrez=(x,y)=>(x+y)&1;
const pontos=(n,on=1,off=0)=>(x,y)=>y%n===0&&(x+(y/n&1?n>>1:0))%n===0?on:off; // pontilhado em quincôncio
const inteiro=(v)=>Math.round(v);
// Recuo de cada linha num canto redondo; r=1 é o canto de 1 px "comido" do jogo.
const canto=(r,j)=>j>=r?0:r-Math.floor(Math.sqrt(r*r-(r-j)*(r-j)+r*.8));
function folha(info){
  const W=info.VW,H=info.VH,OX=info.OX,OY=info.OY,B=new Uint8Array(W*H);
  const T={W,H,OX,OY,jogo:info.jogo!==false,emote:info.emote||CORACAO,alvo:info.alvo||44,CT:info.CT||0};
  // cor: 0 escuro, 1 claro, ou função (x,y) → 0, 1 ou -1 (não pinta)
  const p=T.p=(x,y,c)=>{if(x<0||y<0||x>=W||y>=H)return;if(typeof c==="function"){c=c(x,y);if(c<0)return}B[y*W+x]=c};
  T.ret=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)p(x+i,y+j,c)};
  T.cheio=(x,y,w,h,r,c)=>{r=Math.min(r,w>>1,h>>1);for(let j=0;j<h;j++){const a=canto(r,Math.min(j,h-1-j));for(let i=a;i<w-a;i++)p(x+i,y+j,c)}};
  // Contorno de espessura t acompanhando o canto redondo.
  T.linha=(x,y,w,h,r,c,t=1)=>{
    r=Math.min(r,w>>1,h>>1);const R=Math.max(0,r-t);
    for(let j=0;j<h;j++){const a=canto(r,Math.min(j,h-1-j)),k=j-t,n=h-2*t,b=k<0||k>=n?-1:t+canto(R,Math.min(k,n-1-k));
      for(let i=a;i<w-a;i++)if(b<0||i<b||i>=w-b)p(x+i,y+j,c)}
  };
  T.disco=(cx,cy,r,c)=>{for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y+r*.8));for(let x=-w;x<=w;x++)p(cx+x,cy+y,c)}};
  T.arte=(rows,x,y,um,zero)=>rows.forEach((l,j)=>{for(let i=0;i<l.length;i++)if(l[i]==="#")p(x+i,y+j,um);else if(l[i]==="o")p(x+i,y+j,zero===undefined?1-um:zero)});
  // Sprite com 1 px claro em volta, para aparecer sobre fundo escuro.
  T.halo=(rows,x,y)=>{rows.forEach((l,j)=>{for(let i=0;i<l.length;i++)if(l[i]!==".")T.ret(x+i-1,y+j-1,3,3,1)});T.arte(rows,x,y,0)};
  T.largura=(s,k=1)=>[...s].reduce((n,c)=>n+(c===" "?3:LETRAS[c][0].length+1)*k,-k);
  // Texto com o canto esquerdo em x; k=2 é o tamanho da fonte do jogo, k=1 a etiqueta.
  T.texto=(s,x,y,c,k=1)=>{for(const l of s){if(l===" "){x+=3*k;continue}const g=LETRAS[l];g.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==="#")T.ret(x+i*k,y+j*k,k,k,c)});x+=(g[0].length+1)*k}};
  T.meio=(s,cx,y,c,k=1)=>T.texto(s,inteiro(cx-T.largura(s,k)/2),y,c,k);
  // Miolo do botão: ícone de 9×8 ou o balão com o primeiro emote.
  T.icone=(a,cx,cy,um,r=14)=>{ // em botão pequeno (r<12) o emote vai sem balão
    if(a==="emote"&&!ICONE.emote&&r<12){T.arte(T.emote,cx-4,cy-3,um);return}
    if(a!=="emote"||ICONE.emote){T.arte(ICONE[a],cx-4,cy-4,um);return}
    T.cheio(cx-7,cy-7,15,11,1,um);T.ret(cx-1,cy+4,3,1,um);T.p(cx,cy+5,um);T.arte(T.emote,cx-4,cy-5,1-um);
  };
  T.parafuso=(cx,cy,um,k=1)=>{T.disco(cx,cy,4,um);T.disco(cx,cy,3,1-um);for(let i=-2;i<=2;i++){T.p(cx+i,cy-i*k,um);if(i<2)T.p(cx+i+1,cy-i*k,um)}};
  T.fim=(g)=>{
    const d=document.createElement("canvas");d.width=W;d.height=H;const q=d.getContext("2d"),im=q.createImageData(W,H),D=im.data;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      if(x>=OX&&x<OX+FW&&y>=OY&&y<OY+FH)continue;
      const k=(y*W+x)*4,c=B[y*W+x];D[k]=c?0x8b:5;D[k+1]=c?0xc8:0x1b;D[k+2]=c?0xfe:0x2c;D[k+3]=255;
    }
    q.putImageData(im,0,0);g.drawImage(d,0,0);
  };
  return T;
}
// Textura discreta de descanso do polegar: pontinhos centrados na área, borda pontilhada opcional.
function almofada(T,x,y,w,h,n,cor,borda=true){
  if(w<16||h<20)return;const c=cor,a=((w-1)%n)>>1,b=((h-1)%n)>>1;
  T.cheio(x+3,y+3,w-6,h-6,7,(X,Y)=>{const i=X-x-a,j=Y-y-b;if(i%n||j%n||((i+j)/n&1))return -1;return typeof c==="function"?c(X,Y):c});
  if(borda)T.linha(x,y,w,h,9,(X,Y)=>(X-x+Y-y)&1?-1:typeof c==="function"?c(X,Y):c);
}
// No editor os mesmos quatro botões têm outro papel; o desenho do corpo é um só.
const EDICAO={undo:ICONE.undo,restart:[".....#...",".....##..",".#######.","#....##..","#....#...","#........","#........","######..."],
  emote:[".........","#########",".........",".........","#########",".........",".........","#########"],pause:["..##.....","..####...","..######.","..#######","..#######","..######.","..####...","..##....."]};
function papeis(ed){Object.assign(NOMES,ed?{undo:"VOLTA",restart:"REFAZ",emote:"MENU",pause:"TESTA"}:JOGO.nomes);if(ed)Object.assign(ICONE,EDICAO);else{Object.assign(ICONE,JOGO.icones);delete ICONE.emote}}
const NOMES={undo:"VOLTA",restart:"ZERA",emote:"EMOTE",pause:"PAUSA"};
// Que tipo de corpo cabe nesta tela.
function medir(T){
  const esq=T.OX,dir=T.W-T.OX-FW,cima=Math.max(0,T.OY),baixo=Math.max(0,T.H-T.OY-FH);
  const tipo=baixo>=64?"pe":Math.min(esq,dir)>=66?"lado":Math.min(esq,dir)>=44?"estreito":Math.min(esq,dir)>=29?"fino":cima>=26?"faixa":"nada";
  return {esq,dir,cima,baixo,tipo,X:T.OX,Y:T.OY,X2:T.OX+FW,Y2:T.OY+FH,meia:T.H>>1};
}
// Fecha o layout: converte centro+raio em retângulos da fase e calcula a folga do toque.
function layout(T,m,botoes,roda,swipe,bandeja){ // botoes: [ação, cx, cy, raio]
  const f=([x,y,w,h])=>[x-T.OX,y-T.OY,w,h],hud=[];
  for(const [a,cx,cy,r] of botoes||[]){const w=2*r+1;hud.push({a,x:cx-r-T.OX,y:cy-r-T.OY,w,h:w,pad:Math.max(5,Math.ceil((T.alvo-w)/2))})}
  if(!botoes)hud.push({a:"undo",x:0,y:T.CT,w:16,h:16-T.CT,pad:12},{a:"restart",x:32,y:T.CT,w:16,h:16-T.CT,pad:10},{a:"emote",x:272,y:T.CT,w:16,h:16-T.CT,pad:10},{a:"pause",x:304,y:T.CT,w:16,h:16-T.CT,pad:12});
  return {tipo:m.tipo,naFase:!botoes,hud,swipe:(swipe||[]).map(f),bandeja:bandeja||(m.tipo==="pe"&&m.baixo>=130?{x:96,y:Math.min(T.H-T.OY-60,Math.max(...botoes.map(q=>q[2]+q[3]))-T.OY+15)}:{x:170,y:20}),
    roda:roda?{x:roda[0]-T.OX,y:roda[1]-T.OY,w:RODA_W,h:RODA_H,toque:f([roda[0]-5,roda[1]-6,Math.min(T.W-roda[0]+5,RODA_W+18),RODA_H+12])}:null};
}
// 44 a 65 px de cada lado (celular deitado com a tela no máximo): dois botões por lado, contraste na beirada direita, polegar embaixo.
function estreito(T,m,e){
  const rx=T.W-RODA_W-3,r=Math.min(14,(m.esq-6)>>1),rp=Math.min(14,(rx-m.X2-5)>>1),a=(m.esq-1)>>1,b=(m.X2+rx+1)>>1,nome=e.nome!==false;
  const y=(m.cima>14?m.Y:0)+(nome?16:7)+r,d=2*r+(e.rotulo?12:7),bs=[["undo",a,y,r],["restart",a,y+d,r],["pause",b,y,rp],["emote",b,y+d,rp]],roda=[rx,y-r+1];
  if(e.nome)e.nome(a,(m.X2+T.W)>>1,y-r-10);if(e.nicho)e.nicho(...roda);
  if(T.jogo)for(const q of bs){if(e.botao)e.botao(...q);if(e.rotulo)e.rotulo(...q)}
  const s=Math.max(m.meia,y+d+r+(e.rotulo?11:6)),h=T.H-s-4;
  return layout(T,m,bs,roda,[[3,s,m.esq-7,h],[m.X2+4,s,m.dir-7,h]],{x:170,y:20});
}
// Corpos pequenos, iguais em todas as opções na posição; o traço vem do estilo e={botao,nicho}.
function fino(T,m,e){ // 29 a 65 px de cada lado: três botões à esquerda, pausar e contraste à direita
  const r=Math.min(14,(m.esq-9)>>1),a=(m.esq-3)>>1,b=m.X2+3+((m.dir-4)>>1),y=Math.max(m.Y>16?m.Y+r+2:0,r+6),d=2*r+6;
  const bs=[["undo",a,y,r],["restart",a,y+d,r],["emote",a,y+2*d,r],["pause",b,y,r]],roda=[b-7,y+r+8];
  e.nicho(...roda);if(T.jogo)bs.forEach(q=>e.botao(...q));
  const s=Math.max(m.meia,y+2*d+r+6,roda[1]+72);
  return layout(T,m,bs,roda,[[3,s,m.esq-9,T.H-s-4],[m.X2+6,s,m.dir-9,T.H-s-4]],{x:16,y:20});
}
function faixa(T,m,e){ // só sobra em cima e embaixo (tablet deitado): botões na faixa de cima
  const r=Math.min(15,(m.cima-7)>>1),y=(m.cima-3)>>1,bs=[["undo",m.X+20,y,r],["restart",m.X+64,y,r],["emote",m.X2-65,y,r],["pause",m.X2-21,y,r]];
  if(T.jogo)bs.forEach(q=>e.botao(...q));return layout(T,m,bs,null,[]);
}

// Tela larga demais: o aparelho acaba a LADO px da fase, com cantos redondos, em vez de esticar.
const JOGO={nomes:Object.assign({},NOMES),icones:Object.assign({},ICONE)};
const LADO=112,lista=[];
function cria(ap,info){papeis(info.editor);try{return corpo(ap,info)}finally{papeis(false)}}
function corpo(ap,info){
  const corta=Math.max(0,info.OX-LADO),k=ap.fisico?info.S:1,q=document.createElement("canvas"),W=info.VW*k,H=info.VH*k;
  q.width=W;q.height=H;const g=q.getContext("2d");
  const pronto=L=>(L.dupla=typeof ap.separado==="function"?ap.separado(L):!!ap.separado,{canvas:q,layout:L,sombra:L.sombra||null,vidro:L.vidro});
  if(!corta)return pronto(ap.desenha(g,info));
  const m=Object.assign({},info,{VW:FW+2*LADO,OX:LADO}),c=document.createElement("canvas"),w=c.width=m.VW*k;c.height=H;
  const L=ap.desenha(c.getContext("2d"),m);
  if(ap.fisico){g.fillStyle="#0b0d10";g.fillRect(0,0,W,H);ap.ponta?ap.ponta(g,c,corta*k,w,H,k):g.drawImage(c,corta*k,0);return pronto(L)}
  g.fillStyle="#051b2c";g.fillRect(0,0,W,H);g.drawImage(c,corta,0);const r=16;
  for(let j=0;j<H;j++){const a=canto(r,Math.min(j,H-1-j)),b=j?canto(r,Math.min(j-1,H-1-j)):w>>1,n=j===0||j===H-1?(w>>1)-a:Math.max(1,Math.abs(canto(r,Math.max(0,Math.min(j,H-1-j)-1))-a));
    g.fillStyle="#051b2c";g.fillRect(corta,j,a,1);g.fillRect(corta+w-a,j,a,1);g.fillStyle="#8bc8fe";g.fillRect(corta+a,j,n,1);g.fillRect(corta+w-a-n,j,n,1)}
  return pronto(L);
}
return {lista,novo:ap=>{lista.push(ap)},acha:id=>lista.find(a=>a.id===id)||null,cria,
  kit:{EDICAO,FW,FH,RODA_W,RODA_H,LETRAS,ICONE,CORACAO,ARTE,NOMES,hachura,inteiro,canto,folha,almofada,medir,layout,estreito,fino,faixa}};
})();
