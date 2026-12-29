// ===== APARELHO ===== O corpo do console: alumínio escovado, Nori e Caju, botões de contato que acendem.
// Um só, no jogo e no editor, sempre deitado. As peças vêm prontas de aparelho.json (feito por arte/aparelho/assa.js);
// o metal é riscado na hora, no tamanho exato da tela, e as artes são "impressas" nele. Tudo é pintado uma vez por tela.
// Medidas em dp do desenho original (780×360); u = quantos pixels da tela vale 1 dp. A telinha é a âncora de tudo.
const APARELHO=(()=>{
const DADOS=JSON.parse($("aparelho-data").textContent),IMG={},P=DADOS.pos;
const LUZ="#8bc8fe",AZUL="#1d2f5e",EY=140/3; // EY: onde começa a telinha no desenho
const TECLAS=[["p1","nori"],["p2","caju"],["box","caixa"],["wall","parede"],["hole","buraco"],["river","rio"],["button","botao"],["plate","placa"],["key","chave"],["door","saida"],["gate","portao"],["lock","tranca"]];
const FERRAMENTAS=[["select","move"],["erase","apaga"],["fases","fases"]];
const BOTOES={undo:["b-volta",44.33,0,51],restart:["b-refaz",92.33,0,104],pause:["b-pausa",44.33,1,51],emote:["b-fala",92.33,1,104]}; // imagem, distância da borda, lado, altura
const NIVEL={pulso:{perto:.55,longe:1.55,L:33.3,alc:113},mantido:{perto:.30,longe:.42,L:22,alc:80}};
const folha=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const lin=(g,x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([t,c])=>q.addColorStop(t,c));return q};
const redondo=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const suave=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

// ---- Tamanho do pixel: o maior inteiro que ainda deixa a moldura aparecer (8% em cima e embaixo) e os botões alcançáveis.
function escala(w,h,dpr){const m=177*(TOUCH?.8:.4)*Math.min(dpr,h/360);return Math.max(1,Math.floor(Math.min(h*.84/HEIGHT,(w-2*m)/WIDTH)))}
let A=null; // o aparelho desta tela: medidas, metal e o que já foi pintado
function mede(w,h,S,OX,OY){
  const sx=OX*S,sy=OY*S,sw=WIDTH*S,sh=HEIGHT*S,lado=Math.min(sx,w-sx-sw),baixo=h-sy-sh,u=Math.max(.3,Math.min(lado/176.67,h/360,S*.95)),folga=Math.max(0,lado/u-190);
  A={w,h,S,OX,OY,sx,sy,sw,sh,u,baixo,z:u/3,W:Math.ceil(w/S)*S,H:Math.ceil(h/S)*S,corpos:{},
    esq:x=>(x+folga)*u,dir:x=>w-(x+folga)*u,topo:y=>sy+(y-EY)*u,x:v=>v/S-OX,y:v=>v/S-OY};
  A.roda={x:Math.round(sx-36.67*u),y:Math.round(A.topo(33)),w:Math.round(22*u),h:Math.round(89*u)};
  const lt=Math.round(45*u);A.lt=lt;A.teclas={};
  TECLAS.forEach(([k],i)=>A.teclas[k]=[Math.round(A.esq(21+49*(i%3))),Math.round(A.topo([142,190,242,294][i/3|0])),lt]);
  FERRAMENTAS.forEach(([k],i)=>A.teclas[k]=[Math.round(A.dir(164-49*i)),Math.round(A.topo(142)),lt]);
  const k=Math.max(1,Math.floor(145*u/108)),v=A.visor={k,w:108*k,h:72*k};v.x=Math.round(A.dir(92.33)-v.w/2);v.y=Math.round(A.topo(195));
  return A;
}
// Posição de botões, roda, teclas e visor em pixels do jogo, com 0,0 no canto da fase: é o que o toque usa.
function layout(ed){
  const {u,S,x,y}=A,lado=28*u,alvo=Math.max(44*u,Math.min(56*u,44*(window.devicePixelRatio||1))),caixa=([a,b,w,h])=>({x:x(a),y:y(b),w:w/S,h:(h||w)/S});
  const hud=Object.keys(BOTOES).filter(a=>ed||a!=="restart").map(a=>{const [cx,cy]=centro(a);return Object.assign({a,pad:(alvo-lado)/2/S},caixa([cx-lado/2,cy-lado/2,lado]))});
  const r=A.roda,t=44*u,L={hud,bandeja:{x:170,y:20},dupla:true,roda:Object.assign(caixa([r.x,r.y,r.w,r.h]),{toque:[x(r.x+r.w/2-t/2),y(r.y),t/S,r.h/S],topo:r.h*.16/S,curso:r.h*.68/S})};
  if(ed){const v=A.visor;L.teclas={};for(const k in A.teclas)L.teclas[k]=caixa(A.teclas[k]);L.visor=Object.assign(caixa([v.x,v.y,v.w,v.h]),{k:v.k/S})}
  return L;
}
const centro=a=>{const [,d,lado,alt]=BOTOES[a];return [Math.round(lado?A.dir(d):A.esq(d)),Math.round(A.topo(alt))]};

// ---- Metal: degradê claro, um risco fino por linha e reflexo diagonal. A.risco guarda o grão para as tintas.
function metal(){
  const {W,H}=A,c=folha(W,H),g=c.getContext("2d"),G=A.risco=new Float32Array(W*H);
  g.fillStyle=lin(g,0,0,W*.35,H,[0,"#e9e7e1"],[.3,"#cfcdc7"],[.55,"#dddbd5"],[.8,"#bebcb6"],[1,"#aaa8a3"]);g.fillRect(0,0,W,H);
  const im=g.getImageData(0,0,W,H),d=im.data;let s=7,k=0,i=0;
  for(let y=0;y<H;y++){
    s=s*16807%2147483647;const base=(s/2147483647-.5)*.9;let v=0;
    for(let x=-60;x<W;x++){
      s=(s*1103515+12345)&0x7fffffff;v=v*.965+(s/2147483648-.5)*.32;if(x<0)continue;
      const a=(v+base)*.2;G[k++]=a*62;
      if(a>0){d[i]+=(255-d[i])*a;d[i+1]+=(255-d[i+1])*a;d[i+2]+=(255-d[i+2])*a}else{d[i]+=d[i]*a;d[i+1]+=d[i+1]*a;d[i+2]+=d[i+2]*a}i+=4;
    }
  }
  g.putImageData(im,0,0);
  g.fillStyle=lin(g,0,0,W,H*.4,[0,"rgba(255,255,255,0)"],[.38,"rgba(255,255,255,.26)"],[.7,"rgba(255,255,255,0)"],[.9,"rgba(255,255,255,.18)"],[1,"rgba(0,0,0,.08)"]);g.fillRect(0,0,W,H);
  return c;
}
// Tinta quase opaca: o risco do metal aparece de leve, com um fio de relevo e o reflexo passando por cima. Dentro da telinha não há risco.
function imprime(g,arte,x,y,w,h,relevo=0){ // relevo: só a marca tem, com um fio de sombra
  const {W,H,z,sx,sy,sw,sh,risco}=A,X=Math.floor(x)-4,Y=Math.floor(y)-4,L=Math.ceil(w)+8,M=Math.ceil(h)+8,c=folha(L,M),q=c.getContext("2d");
  q.imageSmoothingQuality="high";q.drawImage(arte,x-X,y-Y,w,h);const im=q.getImageData(0,0,L,M),d=im.data,al=new Uint8Array(L*M);for(let i=0;i<al.length;i++)al[i]=d[i*4+3];
  const brilho=new Float32Array(2048);for(let i=0;i<2048;i++){const t=i/1024-.5;brilho[i]=7.2*Math.exp(-((t-.02)**2)/.02)+5.6*Math.exp(-((t-.72)**2)/.006)}
  for(let j=2;j<M-2;j++){const py=Y+j;if(py<0||py>=H)continue;for(let i=2;i<L-2;i++){
    const k=j*L+i;if(!al[k])continue;const px=X+i;if(px<0||px>=W)continue;
    const longe=Math.max(0,sx-px,px-sx-sw,sy-py,py-sy-sh)/(40*z); // o risco some perto da telinha
    const v=risco[py*W+px]*(relevo?.55:.8*Math.min(1,longe))+(al[k+2*L+2]-al[k-2*L-2])*(relevo?.102*relevo:.0275)+brilho[((px-py*.55)/W+.5)*1024|0];
    d[k*4]+=v;d[k*4+1]+=v;d[k*4+2]+=v;
  }}
  q.putImageData(im,0,0);if(!relevo){g.drawImage(c,X,Y);return}g.save();g.shadowColor="rgba(20,24,30,.42)";g.shadowBlur=2.5*z*relevo;g.shadowOffsetX=1.2*z*relevo;g.shadowOffsetY=1.6*z*relevo;g.drawImage(c,X,Y);g.restore();
}
// Tinta rala: some um pouco na crista de cada risco.
function carimba(g,c,x,y){
  const q=c.getContext("2d"),im=q.getImageData(0,0,c.width,c.height),d=im.data;
  for(let j=0,i=3;j<c.height;j++)for(let k=0;k<c.width;k++,i+=4)if(d[i]){const r=A.risco[(y+j)*A.W+x+k]||0;d[i]*=Math.max(.5,Math.min(.92,.76-r*.026))}
  q.putImageData(im,0,0);g.drawImage(c,x,y);
}
// Pictogramas vazados num selo azul. Desenhados num quadrado de 36.
const SETA=g=>{g.lineWidth=4;g.lineCap="butt";g.beginPath();g.moveTo(-5,-4);g.lineTo(3.5,-4);g.arc(3.5,2,6,-Math.PI/2,Math.PI/2);g.lineTo(-7,8);g.stroke();g.beginPath();g.moveTo(-12.5,-4);g.lineTo(-4,-11);g.lineTo(-4,3);g.closePath();g.fill()};
const SELOS={
  volta:SETA,refaz:g=>{g.scale(-1,1);SETA(g)},pausa:g=>{for(const x of [-8,2]){redondo(g,x,-9,6,18,1.5);g.fill()}},
  testa:g=>{g.lineWidth=3;g.beginPath();g.moveTo(-6,-9.5);g.lineTo(10,0);g.lineTo(-6,9.5);g.closePath();g.fill();g.stroke()},menu:g=>{for(const y of [-9,-2,5]){redondo(g,-10,y,20,4,1.2);g.fill()}},
  fala:g=>{redondo(g,-14,-13.5,28,21.5,6);g.fill();g.beginPath();g.moveTo(-7.5,7);g.lineTo(-7.5,14.5);g.lineTo(1.5,7);g.closePath();g.fill();
    g.globalCompositeOperation="source-over";g.fillStyle=g.strokeStyle=AZUL;for(const x of [-6.9,3.7]){redondo(g,x,-9.4,3.2,5.4,1.6);g.fill()}g.lineWidth=2.7;g.beginPath();g.moveTo(-6.6,-.6);g.quadraticCurveTo(0,6.6,6.6,-.6);g.stroke()},
  contraste:g=>{g.lineWidth=2.8;g.beginPath();g.arc(0,0,10.6,0,7);g.stroke();g.beginPath();g.arc(0,0,10.6,Math.PI/2,Math.PI*1.5);g.closePath();g.fill()}
};
function selo(g,nome,cx,y){ // y é o topo do selo
  const n=Math.round(12*A.u),c=folha(n,n),q=c.getContext("2d");q.scale(n/36,n/36);q.translate(18,18);q.lineCap=q.lineJoin="round";q.fillStyle=AZUL;redondo(q,-18,-18,36,36,8.5);q.fill();
  q.globalCompositeOperation="destination-out";q.fillStyle=q.strokeStyle="#000";SELOS[nome](q);carimba(g,c,Math.round(cx-n/2),Math.round(y));
}
// Desenho da peça na tecla, em quadradinhos inteiros: 20×20, selo azul com a peça vazada.
function peca(nome,luz){
  const r=DADOS.carimbo[nome],n=20,k=Math.max(1,Math.floor(A.lt*.76/n)),c=folha(n*k,n*k),g=c.getContext("2d"),a=(n-r[0].length)>>1,b=(n-r.length)>>1;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){if((x<1||x>n-2)&&(y<1||y>n-2))continue;const v=(r[y-b]||"")[x-a]==="#";if(v&&!luz)continue;g.fillStyle=v?"#c4e4ff":AZUL;g.fillRect(x*k,y*k,k,k)}
  return c;
}
function chanfro(g,x,y,w,h,v){
  const X=x+w,Y=y+h,t=(p,c)=>{g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=c;g.fill()};
  g.fillStyle="#3a3b3e";g.fillRect(x-v,y-v,w+2*v,h+2*v);
  t([[x-v,y-v],[X+v,y-v],[X,y],[x,y]],lin(g,0,y-v,0,y,[0,"#24262a"],[1,"#121316"]));t([[x-v,y-v],[x,y],[x,Y],[x-v,Y+v]],lin(g,x-v,0,x,0,[0,"#2b2d32"],[1,"#191b1f"]));
  t([[x-v,Y+v],[x,Y],[X,Y],[X+v,Y+v]],lin(g,0,Y,0,Y+v,[0,"#85878b"],[1,"#9a9ca0"]));t([[X+v,y-v],[X+v,Y+v],[X,Y],[X,y]],lin(g,X,0,X+v,0,[0,"#66686d"],[1,"#7b7d82"]));
}
// Sombra que a borda faz na tela: só escurece, mais funda no alto, à esquerda e nos cantos. É lisa: calcula pequena e amplia.
function sombra(w,h,p,f){
  const c=folha(w,h),g=c.getContext("2d"),im=g.createImageData(w,h),d=im.data,e=Math.exp,q=(u,v,k)=>{const r=Math.sqrt(u*u+v*v);return r<56?k*f*e(-r/14)*(1-r/56):0};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=(i+.5)*p,v=(j+.5)*p,a=w*p-u,b=h*p-v;let t=(1-.62*f*e(-u/4))*(1-.4*f*e(-a/2.2))*(1-.7*f*e(-v/5.2))*(1-.34*f*e(-b/2.2));
    if((v<60||b<60)&&(u<60||a<60))t*=(1-q(u,v,.62))*(1-q(a,v,.55))*(1-q(u,b,.5))*(1-q(a,b,.45));
    const k=(j*w+i)*4;d[k+1]=4;d[k+2]=10;d[k+3]=Math.max(0,(1-t)*255);
  }
  g.putImageData(im,0,0);return c;
}

// ---- Corpo sem as artes: metal, parafusos, faixinha, botões, roda, selos, teclas, luz da telinha e chanfro.
function base(ed){
  const {W,H,w,h,u,z,sx,sy,sw,sh,roda}=A;if(!A.metal)A.metal=metal();
  const c=folha(W,H),g=c.getContext("2d");g.drawImage(A.metal,0,0);g.imageSmoothingQuality="high";
  const poe=(n,cx,cy,l)=>{if(IMG[n])g.drawImage(IMG[n],cx-l/2,cy-l/2,l,l)};
  [[14,14],[w/u-14,14],[14,h/u-14],[w/u-14,h/u-14]].forEach(([x,y],i)=>poe("parafuso"+i,x*u,y*u,12*u));
  const fita=(x,y,w)=>{const f=folha(w,Math.ceil(14*u)),q=f.getContext("2d");[["#ea5b2c",0,13],["#1f8063",21,8],["#eaa050",37,5]].forEach(([k,y,a])=>{q.fillStyle=k;q.fillRect(0,Math.round(y*z),w,Math.max(1,Math.round(a*z)))});imprime(g,f,x,Math.round(y),w,f.height)};
  fita(0,A.topo(155),W);if(ed&&A.baixo>58*u)fita(sx,sy+sh+46*u,sw); // tela alta: os dois do editor saem de trás de uma faixinha

  for(const a in BOTOES)if(ed||a!=="restart"){const [cx,cy]=centro(a);poe(BOTOES[a][0],cx,cy,32*u);selo(g,{undo:"volta",restart:"refaz",pause:ed?"testa":"pausa",emote:ed?"menu":"fala"}[a],cx,cy+20.2*u)}
  // roda: só o poço; o cilindro gira, então é desenhado à parte
  const r=roda;g.fillStyle=lin(g,r.x,r.y,r.x+r.w,r.y+r.h,[0,"rgba(50,50,52,.6)"],[.5,"rgba(130,130,130,.25)"],[1,"rgba(255,255,255,.9)"]);redondo(g,r.x-2*z,r.y-2*z,r.w+4*z,r.h+4*z,11*z);g.fill();
  g.fillStyle="#0b0c0f";redondo(g,r.x,r.y,r.w,r.h,9*z);g.fill();selo(g,"contraste",r.x+r.w/2,r.y+r.h+3*u);
  if(ed){
    for(const [k,n] of TECLAS.concat(FERRAMENTAS)){ // a faixinha passa por trás das teclas
      const [x,y,l]=A.teclas[k];g.save();redondo(g,x,y,l,l,l*.133);g.clip();g.drawImage(A.metal,0,0);g.restore();tecla(g,k,n,false);
    }
    g.fillStyle=AZUL;g.globalAlpha=.76;for(let i=0;i<3;i++){const x=Math.round(A.esq(43.5+49*i)),y=A.topo(287)+1.6*u;g.beginPath();g.moveTo(x-3.7*u,y);g.lineTo(x+3.7*u,y);g.lineTo(x,y+4.3*u);g.closePath();g.fill()}g.globalAlpha=1;
  }
  // luz da telinha no metal em volta
  g.save();g.beginPath();g.rect(0,0,W,H);g.rect(sx,sy,sw,sh);g.clip("evenodd");g.globalCompositeOperation="soft-light";g.shadowOffsetX=2*W;
  for(const [b,a] of [[26,.55],[70,.42]]){g.shadowBlur=2*b*z;g.shadowColor="rgba(96,176,255,"+a+")";g.fillStyle="#000";g.fillRect(sx-14*z-2*W,sy-10*z,sw+28*z,sh+20*z)}g.restore();
  chanfro(g,sx,sy,sw,sh,Math.round(3*u));if(ed)chanfro(g,A.visor.x,A.visor.y,A.visor.w,A.visor.h,Math.round(2*u));
  return c;
}
function tecla(g,k,nome,luz){
  const [x,y,l]=A.teclas[k],m=l*8/135;
  if(luz){ // a luz que escapa em volta tinge o metal
    g.save();g.beginPath();g.rect(0,0,A.W,A.H);g.rect(A.sx-3*A.u,A.sy,A.sw+6*A.u,A.sh);g.clip("evenodd");g.shadowOffsetX=2*A.W;g.fillStyle="#000";
    for(const [b,a] of [[5,.5],[20,.55]]){g.shadowBlur=b*2*A.z;g.shadowColor="rgba(139,200,254,"+a+")";redondo(g,x-2*A.W,y,l,l,l*.13);g.fill()}g.restore();
  }
  const n=IMG[luz?"tecla-on":"tecla"];if(n)g.drawImage(n,x-m,y-m,l+2*m,l+2*m);
  const c=peca(nome,luz),X=Math.round(x+(l-c.width)/2),Y=Math.round(y+(l-c.height)/2);luz?g.drawImage(c,X,Y):carimba(g,c,X,Y);
}
// ---- Artes: [nome, âncora x, encaixa?]. Quando a fase tem saída ou chão onde a mão encosta, a figura recua e solta a borda.
function artes(ed,recuo){
  const {u,sx,sy,sw,sh,baixo}=A,out=[],m=ed?"-editor":"-jogo",yb=sy+sh;
  const poe=(n,x0,k,dx,dy,solta)=>{const [x,y,w,h]=P[n+m],a=P[n+m+"-apoio"];
    if(!solta)out.push({apoio:true,img:IMG[n+m+"-apoio"],x:x0+a[0]*k+dx,y:yb+a[1]*k+dy,w:a[2]*k,h:a[3]*k});out.push({img:IMG[n+m],x:x0+x*k+dx,y:yb+y*k+dy,w:w*k,h:h*k})};
  const kt=Math.min(u,baixo/(ed?33:41),ed?(sw-196*u)/190:9e9);poe("titulo",sx+sw/2,recuo.b?kt*.86:kt,0,recuo.b?11*kt:0,recuo.b);
  if(ed){for(const [n,x] of [["nori",sx],["caju",sx+sw]])poe(n,x,u,0,recuo.b?13*u:0,recuo.b)}
  else{const sobe=-Math.max(0,41.5*u-baixo);poe("nori",sx,u,recuo.e?-21*u:0,sobe,recuo.e);poe("caju",sx+sw,u,recuo.d?19*u:0,sobe,recuo.d)}
  return out.filter(a=>a.img);
}
// Até onde, em pixels do jogo, a mão de cada um cobre a coluna da ponta (para saber quando recuar).
const alturaDaMao=()=>HEIGHT-(35*A.u+Math.max(0,41.5*A.u-A.baixo))/A.S;
const chave=(ed,r)=>(ed?"ed":"jogo")+(r.e?"e":"")+(r.d?"d":"")+(r.b?"b":"");
// O corpo pronto: {canvas, layout, sombra: faixas que vão por cima da tela, vidro}
function corpo(ed,recuo){
  const n=chave(ed,recuo);if(A.corpos[n])return A.corpos[n];
  const {W,H,S,z,u,sx,sy,sw,sh}=A,b=ed?"_ed":"_jogo",c=folha(W,H),g=c.getContext("2d");if(!A[b])A[b]=base(ed);
  const L=folha(W,H),l=L.getContext("2d"),lista=artes(ed,recuo);l.imageSmoothingQuality="high";
  // silhueta da borda com os apoios: uma sombra só, projetada na tela
  const O=folha(sw,sh),o=O.getContext("2d");for(const a of lista)if(a.apoio)l.drawImage(a.img,a.x,a.y,a.w,a.h);
  const F=folha(sw,sh),f=F.getContext("2d"),dx=7*z,dy=8*z;f.fillStyle="#000";f.fillRect(0,0,dx,sh);f.fillRect(0,0,sw,dy);f.drawImage(L,dx-sx,dy-sy);f.globalCompositeOperation="source-in";f.fillStyle="#020a18";f.fillRect(0,0,sw,sh);
  o.imageSmoothingQuality="high";o.drawImage(sombra(320,200,S/(5*z),.42),0,0,sw,sh);o.globalAlpha=.42;o.drawImage(F,0,0);o.globalAlpha=1;
  for(const a of lista)if(!a.apoio)imprime(l,a.img,a.x,a.y,a.w,a.h);
  if(IMG.marca){const m=P.marca;l.globalAlpha=.8;imprime(l,IMG.marca,A.w+m[0]*u,A.h+m[1]*u,m[2]*u,m[3]*u,.3);l.globalAlpha=1}
  o.drawImage(L,-sx,-sy);g.drawImage(A[b],0,0);g.drawImage(L,0,0);
  const faixas=[[0,0,320,32],[0,32,56,24],[264,32,56,24],[0,56,24,88],[308,56,12,88],[0,144,56,44],[264,144,56,44],[0,188,320,12]].map(([x,y,w,h])=>{const t=folha(w*S,h*S);t.getContext("2d").drawImage(O,-x*S,-y*S);return [t,x,y,w,h]});
  return A.corpos[n]={canvas:c,layout:layout(ed),sombra:faixas,vidro};
}
function vidro(g){ // reflexo muito leve; vai pintado no fundo da fase, não a cada quadro. g em pixels do jogo
  const w=WIDTH,h=HEIGHT;g.save();g.fillStyle=lin(g,0,0,w*.62,h*.7,[0,"rgba(255,255,255,.075)"],[.55,"rgba(255,255,255,.012)"],[1,"rgba(255,255,255,0)"]);g.beginPath();g.moveTo(0,0);g.lineTo(w*.6,0);g.lineTo(w*.3,h);g.lineTo(0,h);g.fill();
  g.fillStyle="rgba(255,255,255,.022)";g.beginPath();g.moveTo(w*.64,0);g.lineTo(w*.7,0);g.lineTo(w*.4,h);g.lineTo(w*.34,h);g.fill();g.restore();
}
// ---- Rodinha: o cilindro com o dente pintado, girado conforme o contraste (k de 0 a 1). Guardado até mudar.
let giro=null;
function cilindro(k){
  if(giro&&giro.k===k&&giro.A===A)return giro;
  const {roda:r,z}=A,bx=8*z,by=7*z,K=3,N=30,w=Math.round(r.w-2*bx),h=Math.round(r.h-2*by),R=h/2+2*z,c=folha(w,h*K),g=c.getContext("2d");
  const f=t=>Math.asin(Math.max(-1,Math.min(1,(t*h-h/2)/R)))/Math.PI*N,m=f(.12+.76*k),passo=m-Math.floor(m)-.5,dente=Math.floor(m); // os dentes andam junto com a marca
  for(let j=0;j<h*K;j++){
    const a=Math.asin(((j+.5)/K-h/2)/R),x=a/Math.PI*N-passo,id=Math.floor(x),q=x-id,lit=.16+.84*Math.pow(Math.max(0,Math.cos(a+.5)),1.3);
    const p=q<.26?.13:q<.38?1.55:q<.74?1-.25*(q-.38)/.36:q<.86?.6:.3,v=78*lit*p;g.fillStyle="rgb("+[v+5,v*1.02+6,v*1.08+8].map(Math.round)+")";g.fillRect(0,j,w,1);
    if(id===dente&&q>=.2&&q<.92){const e=lit*(p>1?1.28:Math.max(.6,p))+.12;g.fillStyle="rgb("+[Math.min(255,226*e),70*e,48*e].map(Math.round)+")";g.fillRect(6*z,j,w-12*z,1)}
  }
  g.fillStyle=lin(g,0,0,w,0,[0,"rgba(0,0,0,.6)"],[.1,"rgba(0,0,0,.12)"],[.2,"rgba(0,0,0,0)"],[.93,"rgba(0,0,0,0)"],[1,"rgba(0,0,0,.35)"]);g.fillRect(0,0,w,h*K);
  g.fillStyle=lin(g,0,0,0,h*K,[0,"rgba(0,0,0,.85)"],[.07,"rgba(0,0,0,.25)"],[.16,"rgba(0,0,0,0)"],[.9,"rgba(0,0,0,0)"],[1,"rgba(0,0,0,.6)"]);g.fillRect(0,0,w,h*K);
  const p=folha(w,h),q=p.getContext("2d");q.imageSmoothingQuality="high";q.drawImage(c,0,0,w,h);return giro={k,A,canvas:p,x:Math.round(r.x+bx),y:Math.round(r.y+by)};
}
// ---- Luz dos botões. Cada botão fecha um contato: acende forte no toque, baixa enquanto o dedo fica e apaga ao soltar.
const acesos=new Map(),recortes=new Map(),BAIXA=250,APAGA=180,MINIMO=90;let ultimo=null;
function acende(a,id,now){acesos.set(a,{id,em:now,fim:0})}
function solta(id,now){for(const l of acesos.values())if(!l.fim&&(id===undefined||l.id===id))l.fim=Math.max(now,l.em+MINIMO)}
function recorte(a,nivel,cv){ // pedaço do corpo já tingido pela luz, com o botão aceso no meio
  const V=NIVEL[nivel],{u,W,H,sx,sy,sw,sh}=A,[cx,cy]=centro(a),R=Math.ceil(V.alc*u),c=folha(2*R,2*R),g=c.getContext("2d"),x=cx-R,y=cy-R;
  const x0=Math.max(0,x),y0=Math.max(0,y),x1=Math.min(W,x+2*R),y1=Math.min(H,y+2*R),puxa=()=>g.drawImage(cv,x0,y0,x1-x0,y1-y0,x0-x,y0-y,x1-x0,y1-y0);
  puxa();g.globalCompositeOperation="lighter";g.globalAlpha=.26;puxa();g.globalAlpha=1;g.globalCompositeOperation="multiply";g.fillStyle=LUZ;g.fillRect(0,0,2*R,2*R);
  g.globalCompositeOperation="destination-in";const q=g.createRadialGradient(R,R,0,R,R,R);
  for(let i=0;i<=40;i++){const d=V.alc*i/40,s=Math.max(0,d-14.1),I=(V.perto/(1+(s/3)**2)+V.longe*Math.exp(-s/V.L))*(1-suave(V.alc*.5,V.alc,d));q.addColorStop(i/40,"rgba(0,0,0,"+(1-Math.exp(-I*1.25)).toFixed(3)+")")}
  g.fillStyle=q;g.fillRect(0,0,2*R,2*R);g.globalCompositeOperation="source-over";g.clearRect(sx-x,sy-y,sw,sh);
  const im=IMG[BOTOES[a][0]+"-"+nivel],l=32*u;g.imageSmoothingQuality="high";if(im)g.drawImage(im,R-l/2,R-l/2,l,l);return {canvas:c,x,y,R};
}
const pega=(a,n,cv,v)=>{const k=a+n,r=recortes.get(k);if(r&&r.cv===cv&&r.v===v)return r;const q=Object.assign(recorte(a,n,cv),{cv,v});recortes.set(k,q);return q};
function preparaLuz(cv){for(const a in BOTOES)if(a!=="restart")for(const n in NIVEL)pega(a,n,cv,0)}
// Pinta a luz por cima do corpo; g já está em pixels da tela. inteiro: o corpo acabou de ser repintado. Devolve se ainda há luz.
function luz(g,cv,v,k,now,inteiro){
  if(!acesos.size)return false;const {W,H,sx,sy,sw,sh}=A;
  g.save();g.beginPath();g.rect(0,0,W,sy);g.rect(0,sy+sh,W,H-sy-sh);g.rect(0,sy,sx,sh);g.rect(sx+sw,sy,W-sx-sw,sh);g.clip();
  for(const [a,l] of acesos){
    const f=l.fim&&now>l.fim?Math.min(1,(now-l.fim)/APAGA):0,p=pega(a,"pulso",cv,v),m=pega(a,"mantido",cv,v),x0=Math.max(0,p.x),y0=Math.max(0,p.y),w=Math.min(W,p.x+2*p.R)-x0,h=Math.min(H,p.y+2*p.R)-y0;
    if(!inteiro){g.drawImage(cv,x0,y0,w,h,x0,y0,w,h);cilindroEm(g,k)}
    if(f>=1){acesos.delete(a);continue}
    const forte=1-Math.max(0,Math.min(1,(now-l.em-60)/BAIXA));
    if(forte<1){g.globalAlpha=1-f;g.drawImage(m.canvas,m.x,m.y)}if(forte>0){g.globalAlpha=(1-f)*forte;g.drawImage(p.canvas,p.x,p.y)}g.globalAlpha=1;
  }
  g.restore();return acesos.size>0;
}
function cilindroEm(g,k){const c=cilindro(k);g.drawImage(c.canvas,c.x,c.y)}
return {IMG,DADOS,TECLAS,FERRAMENTAS,escala,mede,layout,corpo,tecla,alturaDaMao,sombra,cilindroEm,acende,solta,luz,preparaLuz,get acesos(){return acesos.size},get A(){return A}};
})();
