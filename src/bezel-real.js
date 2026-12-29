// ===== PEÇAS DOS APARELHOS REALISTAS ===== (não é um modelo: entra na lista antes deles)
// Desenha na resolução do aparelho, com g em pixels do jogo fracionados: 1 unidade = S pixels físicos. Luz do alto, à esquerda.
BEZEL.real=(()=>{
const {FW,FH,ARTE,CORACAO,medir,layout,estreito,fino,faixa}=BEZEL.kit;
// Letra de um traço só, como a de serigrafia: [largura, traço] numa grade de 4×6.
const TRACO={A:[4,"M0 6L2 0L4 6M.7 4H3.3"],B:[4,"M2.3 3Q4 3 4 4.5Q4 6 2.3 6H0V0H2.3Q3.7 0 3.7 1.5Q3.7 3 2.3 3H0"],C:[4,"M4 1Q3.4 0 2 0Q0 0 0 3Q0 6 2 6Q3.4 6 4 5"],D:[4,"M0 0H1.8Q4 0 4 3Q4 6 1.8 6H0Z"],E:[3.6,"M3.6 0H0V6H3.6M0 3H3"],F:[3.6,"M3.6 0H0V6M0 3H3"],G:[4,"M4 1Q3.4 0 2 0Q0 0 0 3Q0 6 2 6Q4 6 4 3.3H2.3"],H:[4,"M0 0V6M4 0V6M0 3H4"],I:[0,"M0 0V6"],J:[3,"M3 0V4.3Q3 6 1.5 6Q0 6 0 4.5"],L:[3.4,"M0 0V6H3.4"],M:[4.6,"M0 6V0L2.3 3.8L4.6 0V6"],K:[3.8,"M0 0V6M3.6 0L0 3.4M1.4 2.2L3.8 6"],N:[4,"M0 6V0L4 6V0"],O:[4,"M2 0Q4 0 4 3Q4 6 2 6Q0 6 0 3Q0 0 2 0Z"],P:[4,"M0 6V0H2.3Q4 0 4 1.7Q4 3.4 2.3 3.4H0"],Q:[4,"M2 0Q4 0 4 3Q4 6 2 6Q0 6 0 3Q0 0 2 0ZM2.6 4.4L4.2 6.4"],R:[4,"M0 6V0H2.3Q4 0 4 1.7Q4 3.4 2.3 3.4H0M2.2 3.4L4 6"],S:[4,"M3.8 .9Q3.2 0 2 0Q.2 0 .2 1.5Q.2 2.8 2 3Q4 3.2 4 4.6Q4 6 2 6Q.6 6 0 5"],T:[4,"M0 0H4M2 0V6"],U:[4,"M0 0V4Q0 6 2 6Q4 6 4 4V0"],V:[4,"M0 0L2 6L4 0"],W:[5,"M0 0L1.2 6L2.5 2L3.8 6L5 0"],X:[4,"M0 0L4 6M4 0L0 6"],Y:[4,"M0 0L2 3L4 0M2 3V6"],Z:[4,"M0 0H4L0 6H4"]," ":[2,""]};
const largura=(s,h)=>{let n=-1.6;for(const c of s)n+=TRACO[c][0]+1.6;return n*h/6};
function texto(g,s,cx,y,h,cor,o){ // centrado em cx; o={peso,inclina}
  o=o||{};const k=h/6;g.save();g.translate(cx-largura(s,h)/2,y);g.transform(k,0,-(o.inclina||0)*k,k,(o.inclina||0)*3*k,0);g.strokeStyle=cor;g.lineWidth=o.peso||.95;g.lineCap=g.lineJoin="round";
  for(const c of s){g.stroke(new Path2D(TRACO[c][1]));g.translate(TRACO[c][0]+1.6,0)}g.restore();
}
// Figuras do jogo impressas no corpo. cores: [traço, miolo]; k = tamanho do quadradinho.
function figura(g,rows,cx,y,k,cores){const w=rows[0].length*k;rows.forEach((l,j)=>{for(let i=0;i<l.length;i++){const c=l[i]==="#"?cores[0]:l[i]==="o"?cores[1]:null;if(c){g.fillStyle=c;g.fillRect(cx-w/2+i*k,y+j*k,k+.02,k+.02)}}})}
let semente=7;const acaso=()=>(semente=(semente*16807)%2147483647)/2147483647;
// Grão fino (n=1) ou metal escovado (risco comprido), somado por cima da cor.
function grao(g,x,y,w,h,S,forca,risco){
  semente=7;const W=Math.min(4096,Math.ceil(w*S)),H=Math.min(risco?320:192,Math.ceil(h*S)),L=risco?W:Math.min(192,W),c=document.createElement("canvas");c.width=L;c.height=H;const q=c.getContext("2d"),im=q.createImageData(L,H),D=im.data;
  for(let j=0;j<H;j++){let v=0,base=risco?(acaso()-.5)*.9:0;for(let i=0;i<L;i++){const r=acaso()-.5;v=risco?v*.965+r*.32:r*1.6;const a=v+base,k=(j*L+i)*4;D[k]=D[k+1]=D[k+2]=a>0?255:0;D[k+3]=Math.min(255,Math.abs(a)*forca*255)}}
  q.putImageData(im,0,0);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.scale(1/S,1/S);g.fillStyle=g.createPattern(c,"repeat");g.fillRect(0,0,w*S,h*S);g.restore();
}
function ret(g,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
const linear=(g,x0,y0,x1,y1,c)=>{const q=g.createLinearGradient(x0,y0,x1,y1);c.forEach(([p,k])=>q.addColorStop(p,k));return q};
const radial=(g,x,y,r,X,Y,R,c)=>{const q=g.createRadialGradient(x,y,r,X,Y,R);c.forEach(([p,k])=>q.addColorStop(p,k));return q};
// Rebaixo: sombra por dentro em cima e à esquerda, fio de luz embaixo e à direita.
function rebaixo(g,x,y,w,h,r,S,cor,fundo){
  ret(g,x-.5,y-.5,w+1,h+1,r+.5);ret2(g,x,y,w,h,r);g.fillStyle=linear(g,x,y,x+w*.3,y+h,[[0,"rgba(0,0,0,.45)"],[.5,"rgba(0,0,0,.12)"],[1,"rgba(255,255,255,.75)"]]);g.fill("evenodd");
  g.save();ret(g,x,y,w,h,r);if(cor){g.fillStyle=cor;g.fill()}g.clip();if(fundo)fundo();
  g.shadowColor="rgba(0,0,0,.55)";g.shadowBlur=3*S;g.shadowOffsetX=1.1*S;g.shadowOffsetY=1.6*S;g.beginPath();g.rect(x-30,y-30,w+60,h+60);ret2(g,x,y,w,h,r);g.fillStyle="#000";g.fill("evenodd");g.restore();
}
function ret2(g,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
// Desenhos dos botões, em traço, dentro de um círculo de raio 1.
const SINAL={undo:"M-.12 -.62L-.55 -.25L-.12 .12M-.5 -.25H.1Q.58 -.25 .58 .18Q.58 .58 .1 .58H-.3",restart:"M.5 -.28A.58 .58 0 1 0 .58 .12M.56 -.68V-.24H.12",pause:"M-.24 -.45V.45M.24 -.45V.45",emote:"M-.35 -.62H.35Q.68 -.62 .68 -.3V.08Q.68 .38 .35 .38H.12L-.12 .72L-.16 .38H-.35Q-.68 .38 -.68 .08V-.3Q-.68 -.62 -.35 -.62ZM-.24 -.32V-.24M.24 -.32V-.24M-.3 -.02Q0 .24 .3 -.02"};
const SINAL_ED={undo:SINAL.undo,restart:"M.12 -.62L.55 -.25L.12 .12M.5 -.25H-.1Q-.58 -.25 -.58 .18Q-.58 .58 -.1 .58H.3",pause:"M-.3 -.5L.5 0L-.3 .5Z",emote:"M-.5 -.4H.5M-.5 0H.5M-.5 .4H.5"};
function sinal(g,a,cx,cy,r,cor,peso){g.save();g.translate(cx,cy);g.scale(r,r);g.strokeStyle=cor;g.lineWidth=(a==="pause"&&!BEZEL.kit.ICONE.emote?1.7:1)*(peso||.15);g.lineCap=g.lineJoin="round";g.stroke(new Path2D((BEZEL.kit.ICONE.emote?SINAL_ED:SINAL)[a]));g.restore()}
// Botão redondo de borracha ou plástico. e={cap:[claro,meio,escuro], sinal, luz (0 a 1), poco}
function botao(g,a,cx,cy,r,S,e){
  const R=r+1.5;g.beginPath();g.arc(cx,cy,R+.6,0,7);g.fillStyle=linear(g,cx-R,cy-R,cx+R,cy+R,[[0,"rgba(0,0,0,.55)"],[.5,"rgba(0,0,0,.1)"],[1,"rgba(255,255,255,.7)"]]);g.fill();
  g.beginPath();g.arc(cx,cy,R,0,7);g.fillStyle=e.poco||"#14161a";g.fill();
  g.save();g.shadowColor="rgba(0,0,0,.6)";g.shadowBlur=2.2*S;g.shadowOffsetX=.8*S;g.shadowOffsetY=1.3*S;g.beginPath();g.arc(cx,cy,r-.2,0,7);g.fillStyle=e.cap[1];g.fill();g.restore();
  g.beginPath();g.arc(cx,cy,r-.2,0,7);g.fillStyle=radial(g,cx-r*.4,cy-r*.5,r*.1,cx,cy,r*1.25,[[0,e.cap[0]],[.45,e.cap[1]],[1,e.cap[2]]]);g.fill();
  const d=r*.78;g.beginPath();g.arc(cx,cy,d,0,7);g.fillStyle=linear(g,cx-d,cy-d,cx+d,cy+d,[[0,"rgba(0,0,0,.2)"],[.5,"rgba(0,0,0,.02)"],[1,"rgba(255,255,255,.16)"]]);g.fill(); // prato onde o dedo assenta
  g.beginPath();g.arc(cx,cy,r-.7,3.5,5.2);g.strokeStyle="rgba(255,255,255,"+(e.luz===undefined?.5:e.luz)+")";g.lineWidth=.7;g.lineCap="round";g.stroke();
  sinal(g,a,cx+.35,cy+.45,r*.62,"rgba(255,255,255,.25)",e.peso);sinal(g,a,cx,cy,r*.62,e.sinal,e.peso);
}
function parafuso(g,cx,cy,r,S,ang){
  g.beginPath();g.arc(cx,cy,r+.5,0,7);g.fillStyle="rgba(0,0,0,.45)";g.fill();g.beginPath();g.arc(cx,cy,r,0,7);g.fillStyle=linear(g,cx-r,cy-r,cx+r,cy+r,[[0,"#f4f4f2"],[.5,"#a5a7aa"],[1,"#5d6066"]]);g.fill();
  g.save();g.translate(cx,cy);g.rotate(ang||.6);g.strokeStyle="#2b2d31";g.lineWidth=r*.34;g.beginPath();g.moveTo(-r*.7,0);g.lineTo(r*.7,0);g.moveTo(0,-r*.7);g.lineTo(0,r*.7);g.stroke();g.restore();
}
function furos(g,x,y,c,l,p,r,S){for(let j=0;j<l;j++)for(let i=0;i<c;i++){const X=x+i*p+(j&1?p/2:0),Y=y+j*p*.87;g.beginPath();g.arc(X+.25,Y+.35,r,0,7);g.fillStyle="rgba(255,255,255,.5)";g.fill();g.beginPath();g.arc(X,Y,r,0,7);g.fillStyle=linear(g,X,Y-r,X,Y+r,[[0,"#000"],[1,"#2a2c30"]]);g.fill()}}
// Área do polegar: covinhas quase invisíveis, sem cara de botão.
function covinhas(g,[x,y,w,h],passo,r,claro,escuro,vao){ // vao: [cx,cy,raio] sem covinhas, para a figura
  const c=Math.floor((w-6)/passo),l=Math.floor((h-6)/passo),a=x+(w-(c-1)*passo)/2,b=y+(h-(l-1)*passo)/2;
  for(let j=0;j<l;j++)for(let i=0;i<c;i++){if((i<1||i>c-2)&&(j<1||j>l-2))continue;const X=a+i*passo,Y=b+j*passo;if(vao&&Math.hypot(X-vao[0],Y-vao[1])<vao[2])continue;g.beginPath();g.arc(X+r*.35,Y+r*.45,r,0,7);g.fillStyle=claro;g.fill();g.beginPath();g.arc(X,Y,r,0,7);g.fillStyle=escuro;g.fill()}
}
// Encaixe da tela: chanfro fino que desce até o vidro. Tudo por fora da fase.
function encaixe(g,X,Y,v,cima,esq,baixo,dir){
  const x=X-v,y=Y-v,w=FW+2*v,h=FH+2*v,t=(p,c)=>{g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=c;g.fill()};
  t([[x,y],[x+w,y],[X+FW,Y],[X,Y]],cima);t([[x,y],[X,Y],[X,Y+FH],[x,y+h]],esq);t([[x,y+h],[X,Y+FH],[X+FW,Y+FH],[x+w,y+h]],baixo);t([[x+w,y],[x+w,y+h],[X+FW,Y+FH],[X+FW,Y]],dir);
}
// Sombra que a borda faz na tela: só escurece, mais funda nos cantos. Some antes do meio da tela.
function sombra(info,forca){
  // É lisa: calcula com 2 pontos por pixel do jogo e amplia uma vez só; a cada quadro é copiada no tamanho exato.
  const S=Math.min(2,info.S),W=FW*S,H=FH*S,c=document.createElement("canvas");c.width=W;c.height=H;const q=c.getContext("2d"),im=q.createImageData(W,H),D=im.data,x0=new Float32Array(W),y0=new Float32Array(H),ct=info.CT||0,cb=info.CB||0;
  // cima e esquerda pesam mais: a luz vem de lá e a borda tapa
  for(let i=0;i<W;i++){const u=(i+.5)/S;x0[i]=(1-.62*forca*Math.exp(-u/4))*(1-.4*forca*Math.exp(-(FW-u)/2.2))}
  for(let j=0;j<H;j++){const u=(j+.5)/S-ct,v=FH-ct-cb-u;y0[j]=(1-.7*forca*Math.exp(-Math.max(0,u)/5.2))*(1-.34*forca*Math.exp(-Math.max(0,v)/2.2))}
  semente=11;const canto=(u,v,k)=>{const r=Math.sqrt(u*u+v*v);return r<56?k*forca*Math.exp(-r/14)*(1-r/56):0};
  for(let j=0;j<H;j++){const v=(j+.5)/S-ct,b=FH-ct-cb-v,perto=v<60||b<60;for(let i=0;i<W;i++){const u=(i+.5)/S;let t=x0[i]*y0[j];
    if(perto&&(u<60||u>FW-60)){const e=Math.max(0,u),d=FW-u,V=Math.max(0,v),B=Math.max(0,b);t*=(1-canto(e,V,.62))*(1-canto(d,V,.55))*(1-canto(e,B,.5))*(1-canto(d,B,.45))}
    const k=(j*W+i)*4;D[k+1]=4;D[k+2]=10;D[k+3]=Math.min(205,Math.max(0,(1-t)*255+acaso()-.5))}}
  q.putImageData(im,0,0);
  // Cada faixa vira uma imagem pequena, já no tamanho final: [imagem,x,y,largura,altura].
  return faixas(info).map(([x,y,w,h])=>{const G=document.createElement("canvas"),K=info.S;G.width=w*K;G.height=h*K;const z=G.getContext("2d");z.imageSmoothingEnabled=K!==S;z.drawImage(c,-x*K,-y*K,FW*K,FH*K);return [G,x,y,w,h]});
}
// Reflexo de vidro muito leve. Vai pintado uma vez no fundo da fase, não a cada quadro.
const vidro=forca=>g=>{for(const [a,w,f] of [[36,58,1],[104,16,.7]]){g.beginPath();g.moveTo(a+120,0);g.lineTo(a+120+w,0);g.lineTo(a+w-80,FH);g.lineTo(a-80,FH);g.closePath();g.fillStyle=linear(g,0,0,0,FH,[[0,"rgba(255,255,255,"+forca*f+")"],[.75,"rgba(255,255,255,0)"]]);g.fill()}};
// Onde a sombra existe: faixas nas bordas e cantos. O miolo da tela não tem sombra e nem é tocado.
const faixas=info=>{const t=info.CT||0,b=FH-(info.CB||0),A=t+32,B=t+56,C=b-56,D=b-12;return [[0,0,FW,A],[0,A,56,B-A],[FW-56,A,56,B-A],[0,B,24,C-B],[FW-12,B,12,C-B],[0,C,56,D-C],[FW-56,C,56,D-C],[0,D,FW,FH-D]]};
// Rodinha serrilhada do contraste; k de 0 (cheio) a 1. Só ela é desenhada a cada quadro.
const rodinha=e=>(ctx,x,y,k,S)=>{
  const X=x+2,Y=y+19,w=10,h=45;ctx.fillStyle="#050608";ctx.fillRect(X-1,Y-1,w+2,h+2);ctx.fillStyle=e.base;ctx.fillRect(X,Y,w,h);
  for(let i=-1;i<20;i++){const f=(i*2.6+k*36)%52-2;if(f<-2||f>h)continue;const a=Math.max(0,f),b=Math.min(h,f+1.3);if(b>a){ctx.fillStyle=e.dente;ctx.fillRect(X,Y+a,w,(b-a)*.6);ctx.fillStyle="rgba(0,0,0,.45)";ctx.fillRect(X,Y+a+(b-a)*.6,w,(b-a)*.4)}}
  const g=ctx.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,"rgba(0,0,0,.85)");g.addColorStop(.3,"rgba(0,0,0,.05)");g.addColorStop(.42,"rgba(255,255,255,.16)");g.addColorStop(.7,"rgba(0,0,0,.1)");g.addColorStop(1,"rgba(0,0,0,.8)");ctx.fillStyle=g;ctx.fillRect(X,Y,w,h);
  ctx.fillStyle=e.marca;ctx.fillRect(X+1,Y+2+k*36,w-2,2.4);
};
// Símbolo de contraste e fenda, impressos no corpo.
function fenda(g,x,y,S,cor){
  g.beginPath();g.arc(x+7,y+9,4,0,7);g.strokeStyle=cor;g.lineWidth=.9;g.stroke();g.beginPath();g.arc(x+7,y+9,4,-Math.PI/2,Math.PI/2);g.fillStyle=cor;g.fill();
  rebaixo(g,x+.4,y+17.4,13.2,48.2,2.4,S,"#08090b");
}
// Monta um aparelho a partir do estilo e. Posições iguais às dos modelos de duas cores.
function monta(g,info,e){
  const S=info.S,T={W:info.VW,H:info.VH,OX:info.OX,OY:info.OY,alvo:info.alvo,CT:info.CT||0,jogo:true},m=medir(T),{X,Y,X2,Y2}=m;let W=T.W,H=T.H,L,fig=null;
  g.setTransform(S,0,0,S,0,0);g.imageSmoothingEnabled=true;const F={g,S,W,H,X,Y,X2,Y2,m};e.corpo(F);
  const pe=m.tipo==="pe",largo=m.tipo==="lado",bs=[];F.tela=()=>encaixe(g,X,Y,e.chanfro||1.6,...e.borda);
  const q={botao:(a,x,y,r)=>bs.push([a,x+.5,y+.5,r]),nicho:()=>{},nome:false};
  if(pe){
    const grande=m.baixo>=150,cy=Y2+(grande?40:31),r=16;["undo","restart","emote","pause"].forEach((a,i)=>q.botao(a,X+40+80*i,cy,r));
    const roda=m.cima>=92?[Math.min(X2-18,W-24),Y-92]:null,t=cy+(grande?42:34),sw=grande?[[6,t,W-12,H-t-14]]:[];
    L=layout(T,m,bs.map(([a,x,y,r])=>[a,x-.5,y-.5,r]),roda,sw,{x:170,y:20});if(m.cima>=40)fig={y0:8,y1:Y-10,roda:!!roda};
  }else if(largo||m.tipo==="estreito"){q.nome=(a,b,y)=>{F.nomes=[a+.5,b,y]};q.rotulo=largo?()=>{}:null;L=estreito(T,m,q)}
  else if(m.tipo==="fino")L=fino(T,m,q);else if(m.tipo==="faixa")L=faixa(T,m,q);else L=layout(T,m,null,null);
  F.tipo=m.tipo;F.fig=fig;F.sw=L.swipe.map(([x,y,w,h])=>[x+X,y+Y,w,h]);
  if(e.fundo)e.fundo(F);F.tela();if(e.polegar)F.sw.forEach((s,i)=>e.polegar(F,s,i));
  if(L.roda)fenda(g,L.roda.x+X,L.roda.y+Y,S,e.tinta(L.roda.x+X,F));
  for(const [a,x,y,r] of bs){botao(g,a,x,y,r-.5,S,e.botao(a,x,F));if(pe||largo)texto(g,BEZEL.kit.NOMES[a],x,y+r+4.5,4.6,e.tinta(x,F),{peso:.9})}
  if(F.nomes&&e.nomes)e.nomes(F,...F.nomes);if(e.frente)e.frente(F);
  L.sombra=sombra(info,e.forca||1);L.vidro=e.reflexo?vidro(e.reflexo):null;return L;
}
return {texto,largura,figura,acaso,grao,ret,linear,radial,rebaixo,botao,parafuso,furos,covinhas,encaixe,sombra,rodinha,monta,sinal,zera:n=>{semente=n}};
})();
