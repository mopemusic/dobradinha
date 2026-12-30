// ===== APARELHO ===== O corpo do console: alumínio escovado ao anoitecer, Nori e Caju, botões de contato que acendem.
// Um só, no jogo e no editor, sempre deitado. As peças vêm prontas de aparelho.json (feito por arte/aparelho/assa.js);
// o metal é riscado e iluminado na hora, no tamanho exato da tela. Tudo é pintado uma vez por tela; depois só muda a opacidade.
// Medidas em dp do desenho original (780×360); u = quantos pixels da tela vale 1 dp. A telinha é a âncora de tudo.
// Luz: a cor de cada ponto é "material". Duas luzes caem nele: a do ambiente, fraca, e a da telinha, que some com a distância.
// O corpo é guardado duas vezes, com a telinha apagada e acesa; a rodinha de contraste mistura as duas.
const APARELHO=(()=>{
const DADOS=JSON.parse($("aparelho-data").textContent),IMG={},P=DADOS.pos;
const LUZ="#8bc8fe",AZUL="#1c357c",EY=140/3; // EY: onde começa a telinha no desenho
const TECLAS=[["p1","nori"],["p2","caju"],["box","caixa"],["wall","parede"],["hole","buraco"],["river","rio"],["button","botao"],["plate","placa"],["key","chave"],["door","saida"],["gate","portao"],["lock","tranca"]];
const FERRAMENTAS=[["select","move"],["erase","apaga"],["fases","fases"]];
const BOTOES={undo:["b-volta",44.33,0,51],restart:["b-refaz",92.33,0,104],pause:["b-pausa",44.33,1,51],emote:["b-fala",92.33,1,104]}; // imagem, distância da borda, lado, altura
const NIVEL={pulso:{f:1,perto:.75,longe:1.9,L:112,alc:390},mantido:{f:.55,perto:.30,longe:.50,L:74,alc:270}}; // em px do desenho (3 por dp)
const LZ={amb:.25,tela:.235,longe:.088,cor:2.465,chanfro:.27};
const TAB=new Float32Array(256);for(let i=0;i<256;i++)TAB[i]=Math.pow(i/255,2.2);
const PASSOS=16384,SAI=new Uint8ClampedArray(PASSOS*2+1);for(let i=0;i<SAI.length;i++)SAI[i]=Math.round(255*Math.pow(Math.min(1,i/PASSOS),1/2.2));
const sai=v=>v<=0?0:v>=1?255:SAI[v*PASSOS|0],TELA=[TAB[0x8b],TAB[0xc8],TAB[0xfe]];
const folha=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const lin=(g,x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([t,c])=>q.addColorStop(t,c));return q};
const redondo=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const suave=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

// ---- Tamanho do pixel: o maior inteiro que ainda deixa a moldura aparecer (8% em cima e embaixo) e os botões alcançáveis.
function escala(w,h,dpr){const m=177*(TOUCH?.8:.4)*Math.min(dpr,h/360);return Math.max(1,Math.floor(Math.min(h*.84/HEIGHT,(w-2*m)/WIDTH)))}
let A=null; // o aparelho desta tela: medidas, metal e o que já foi pintado
function mede(w,h,S,OX,OY){
  const sx=OX*S,sy=OY*S,sw=WIDTH*S,sh=HEIGHT*S,lado=Math.min(sx,w-sx-sw),baixo=h-sy-sh,u=Math.max(.3,Math.min(lado/176.67,h/360,S*.95)),folga=Math.max(0,lado/u-190);
  A={artes:new Map(),variantes:{},luzes:new Map(),w,h,S,OX,OY,sx,sy,sw,sh,u,baixo,z:u/3,W:Math.ceil(w/S)*S,H:Math.ceil(h/S)*S,
    esq:x=>(x+folga)*u,dir:x=>w-(x+folga)*u,topo:y=>sy+(y-EY)*u,x:v=>v/S-OX,y:v=>v/S-OY};
  A.roda={x:Math.round(sx-36.67*u),y:Math.round(A.topo(33)),w:Math.round(22*u),h:Math.round(89*u)};
  A.sinal=Math.min(u,(sy-4*u)/37); // o vidro da conexão fica entre a borda e a telinha: em tela apertada, encolhe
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
  const {W,H}=A,c=folha(W,H),g=c.getContext("2d"),G=A.risco=new Int8Array(W*H),RAMPA=new Float32Array(1200); // o risco ganha contraste para continuar vivo no escuro, e o degradê cai mais devagar à direita
  for(let i=0;i<1200;i++)RAMPA[i]=Math.pow(1+.72*Math.pow(Math.max(0,Math.min(1,(i/1000-.34)/.66)),1.25),1/2.2);
  g.fillStyle=lin(g,0,0,W*.35,H,[0,"#e9e7e1"],[.3,"#cfcdc7"],[.55,"#dddbd5"],[.8,"#bebcb6"],[1,"#aaa8a3"]);g.fillRect(0,0,W,H);
  const im=g.getImageData(0,0,W,H),d=im.data;let s=7,k=0,i=0;
  for(let y=0;y<H;y++){
    s=s*16807%2147483647;const base=(s/2147483647-.5)*.9;let v=0;
    for(let x=-60;x<W;x++){
      s=(s*1103515+12345)&0x7fffffff;v=v*.965+(s/2147483648-.5)*.32;if(x<0)continue;
      const a=(v+base)*.2,m=RAMPA[(x*.8/W+y*.25/H)*1000|0]*Math.max(.55,1+a*.507);G[k++]=a*62;
      if(a>0){d[i]=(d[i]+(255-d[i])*a)*m;d[i+1]=(d[i+1]+(255-d[i+1])*a)*m;d[i+2]=(d[i+2]+(255-d[i+2])*a)*m}else{const q=(1+a)*m;d[i]*=q;d[i+1]*=q;d[i+2]*=q}i+=4;
    }
  }
  g.putImageData(im,0,0);
  g.fillStyle=lin(g,0,0,W,H*.4,[0,"rgba(255,255,255,0)"],[.38,"rgba(255,255,255,.26)"],[.7,"rgba(255,255,255,0)"],[.9,"rgba(255,255,255,.18)"],[1,"rgba(0,0,0,.08)"]);g.fillRect(0,0,W,H);
  return c;
}
// Tinta da faixinha, ainda sem luz: o risco do metal aparece de leve.
function imprime(g,arte,x,y){
  const {W}=A,c=arte,q=c.getContext("2d"),im=q.getImageData(0,0,c.width,c.height),d=im.data;
  for(let j=0,k=0;j<c.height;j++)for(let i=0;i<c.width;i++,k+=4)if(d[k+3]){const v=(A.risco[(y+j)*W+x+i]||0)*.8+3;d[k]+=v;d[k+1]+=v;d[k+2]+=v}
  q.putImageData(im,0,0);g.drawImage(c,x,y);
}
// Figura já com a luz do ambiente: devolve ela assim e com a telinha acesa. O risco passa por baixo da tinta e some perto da telinha.
function pinta(nome,x,y,w,h){
  const id=[nome,x,y,w].map(v=>v.toFixed?v.toFixed(1):v).join();if(A.artes.has(id))return A.artes.get(id);
  const {W,H,z,sx,sy,sw,sh,risco}=A,X=Math.floor(x)-3,Y=Math.floor(y)-3,L=Math.ceil(w)+6,M=Math.ceil(h)+6,off=folha(L,M),on=folha(L,M),q=off.getContext("2d");
  q.imageSmoothingQuality="high";q.drawImage(IMG[nome],x-X,y-Y,w,h);const im=q.getImageData(0,0,L,M),d=im.data,i2=q.createImageData(L,M),e=i2.data;
  const brilho=new Float32Array(1025);for(let i=0;i<1025;i++){const t=i/1024-.5;brilho[i]=4*Math.exp(-((t-.02)**2)/.02)+3*Math.exp(-((t-.72)**2)/.006)}
  for(let j=0,k=0;j<M;j++){const py=Y+j,dy=Math.max(0,sy-py,py-sy-sh);for(let i=0;i<L;i++,k+=4){
    const al=d[k+3];if(!al)continue;const px=X+i;if(px<0||py<0||px>=W||py>=H)continue;const dx=Math.max(0,sx-px,px-sx-sw),D=Math.sqrt(dx*dx+dy*dy)/z;
    const v=risco[py*W+px]*.28*Math.min(1,D/40)+brilho[Math.max(0,Math.min(1024,((px-py*.55)/W+.5)*1024|0))]*.8,t=daTela(D)*.6*Math.min(1,D/26)/ambiente(px,py);
    for(let c=0;c<3;c++){const n=Math.max(0,Math.min(255,d[k+c]+v));d[k+c]=n;e[k+c]=t?sai(TAB[n|0]*(1+t*TELA[c])):n}e[k+3]=al;
  }}
  q.putImageData(im,0,0);on.getContext("2d").putImageData(i2,0,0);const o={off,on,x:X,y:Y};A.artes.set(id,o);return o;
}
// Tinta rala: some um pouco na crista de cada risco.
function carimba(g,c,x,y){
  const q=c.getContext("2d"),im=q.getImageData(0,0,c.width,c.height),d=im.data;
  for(let j=0,i=3;j<c.height;j++)for(let k=0;k<c.width;k++,i+=4)if(d[i]){const r=A.risco[(y+j)*A.W+x+k]||0;d[i]*=Math.max(.62,Math.min(.96,.86-r*.024))}
  q.putImageData(im,0,0);g.drawImage(c,x,y);
}
// Pictogramas vazados num selo azul. Desenhados num quadrado de 36.
const SETA=g=>{g.lineWidth=4;g.lineCap="butt";g.beginPath();g.moveTo(-5,-4);g.lineTo(3.5,-4);g.arc(3.5,2,6,-Math.PI/2,Math.PI/2);g.lineTo(-7,8);g.stroke();g.beginPath();g.moveTo(-12.5,-4);g.lineTo(-4,-11);g.lineTo(-4,3);g.closePath();g.fill()};
const SELOS={
  volta:SETA,refaz:g=>{g.scale(-1,1);SETA(g)},pausa:g=>{for(const x of [-8,2]){redondo(g,x,-9,6,18,1.5);g.fill()}},
  testa:g=>{g.lineWidth=3;g.beginPath();g.moveTo(-6,-9.5);g.lineTo(10,0);g.lineTo(-6,9.5);g.closePath();g.fill();g.stroke()},menu:g=>{for(const y of [-9,-2,5]){redondo(g,-10,y,20,4,1.2);g.fill()}},
  fala:g=>{redondo(g,-14,-13.5,28,21.5,6);g.fill();g.beginPath();g.moveTo(-7.5,7);g.lineTo(-7.5,14.5);g.lineTo(1.5,7);g.closePath();g.fill();
    g.globalCompositeOperation="source-over";g.fillStyle=g.strokeStyle=AZUL;for(const x of [-6.9,3.7]){redondo(g,x,-9.4,3.2,5.4,1.6);g.fill()}g.lineWidth=2.7;g.beginPath();g.moveTo(-6.6,-.6);g.quadraticCurveTo(0,6.6,6.6,-.6);g.stroke()},
  contraste:g=>{g.lineWidth=2.8;g.beginPath();g.arc(0,0,10.6,0,7);g.stroke();g.beginPath();g.arc(0,0,10.6,Math.PI/2,Math.PI*1.5);g.closePath();g.fill()},
  ondas:g=>{g.beginPath();g.arc(0,0,2.9,0,7);g.fill();g.lineWidth=2.7;for(const l of [0,Math.PI])for(const R of [7,12]){g.beginPath();g.arc(0,0,R,l-.82,l+.82);g.stroke()}}
};
function selo(g,nome,cx,y,u=A.u){ // y é o topo do selo
  const n=Math.round(12*u),c=folha(n,n),q=c.getContext("2d");q.scale(n/36,n/36);q.translate(18,18);q.lineCap=q.lineJoin="round";q.fillStyle=AZUL;redondo(q,-18,-18,36,36,8.5);q.fill();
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

// ---- Luz. d: distância até a telinha, em px do desenho. Um pé curto junto da borda e uma cauda larga, que morre antes do canto.
const pe=(f,l)=>{const t=new Float32Array(6001);for(let i=0;i<=6000;i++)t[i]=LZ.tela*Math.exp(-i/2/f)+LZ.longe/(1+(i/2/l)**2);return t},PE=pe(34,150),PE2=pe(22,60);
const daTela=d=>PE[Math.max(0,Math.min(6000,(d-9)*2|0))],ambiente=(x,y)=>LZ.amb*(1.06-.08*x/A.w-.09*y/A.h);
const longe=(x,y)=>{const {sx,sy,sw,sh,z}=A,a=Math.max(sx-x,0,x-sx-sw),b=Math.max(sy-y,0,y-sy-sh);return Math.sqrt(a*a+b*b)/z};
// Cor viva e quente reflete melhor que o metal fosco. Devolve o ganho.
function viva(r,g,b){const M=Math.max(r,g),m=Math.min(r,g,b);if(b>=M||m>M*.62)return 1;return 1+(LZ.cor-1)*suave(.38,.72,(M-m)/M)*suave(.05,.24,M)}
// Ilumina o material inteiro: devolve o corpo com a telinha apagada e acesa.
function ilumina(R,ed){
  const {W,H,sx,sy,sw,sh,z,u}=A,V=A.visor,g=R.getContext("2d"),im=g.getImageData(0,0,W,H),d=im.data,i2=g.createImageData(W,H),e=i2.data,[T0,T1,T2]=TELA,k2=2/z,teto=.36;
  for(let y=0,i=0;y<H;y++){
    const b=Math.max(sy-y,0,y-sy-sh+1),bb=b*b,vb=Math.max(V.y-y,0,y-V.y-V.h+1),dentro=b===0,dv=ed&&vb===0;
    for(let x=0;x<W;x++,i+=4){
      if(dentro&&x===sx){x+=sw-1;i+=(sw-1)*4;continue}if(dv&&x===V.x){x+=V.w-1;i+=(V.w-1)*4;continue}
      const a=x<sx?sx-x:x>=sx+sw?x-sx-sw+1:0;let t=PE[Math.max(0,Math.min(6000,Math.sqrt(a*a+bb)*k2-18|0))];
      if(ed){const q=x<V.x?V.x-x:x>=V.x+V.w?x-V.x-V.w+1:0;t+=.8*PE2[Math.max(0,Math.min(6000,Math.sqrt(q*q+vb*vb)*k2-12|0))]}
      const amb=LZ.amb*(1.06-.08*x/A.w-.09*y/A.h);let r=TAB[d[i]],n=TAB[d[i+1]],c=TAB[d[i+2]];
      if(d[i+2]<d[i]*.81||d[i+2]<d[i+1]*.81){const f=viva(r,n,c);r*=f;n*=f;c*=f}
      let l=(r*.2126+n*.7152+c*.0722)*amb,f=amb*(l>teto?(teto+(l-teto)*.35)/l:1);d[i]=sai(r*f);d[i+1]=sai(n*f);d[i+2]=sai(c*f);
      const R1=r*(amb+t*T0),G1=n*(amb+t*T1),B1=c*(amb+t*T2);l=R1*.2126+G1*.7152+B1*.0722;f=l>teto?(teto+(l-teto)*.35)/l:1;e[i]=sai(R1*f);e[i+1]=sai(G1*f);e[i+2]=sai(B1*f);e[i+3]=255;
    }
  }
  // chanfros: as quatro faces descem para o vidro e olham para ele; mais claras junto da tela
  const anel=(X,Y,w,h,v)=>{for(let j=-v;j<h+v;j++)for(let i=-v;i<w+v;i++){const f=Math.max(-i,-j,i-w+1,j-h+1);if(f<=0){i=w-1;continue}const x=X+i,y=Y+j;if(x<0||y<0||x>=W||y>=H)continue;
    const k=(y*W+x)*4,p=1-(f-.5)/v,g=LZ.chanfro*(.16+.84*p*p)*.75,a=ambiente(x,y);for(let q=0;q<3;q++){const m=TAB[A.nu[(j+v)*(w+2*v)*4+(i+v)*4+q]]*a;d[k+q]=sai(m);e[k+q]=sai(m+g*TELA[q])}}};
  for(const [x,y,w,h,v] of [[sx,sy,sw,sh,Math.round(3*u)]].concat(ed?[[V.x,V.y,V.w,V.h,Math.round(2*u)]]:[])){const c=folha(w+2*v,h+2*v),q=c.getContext("2d");q.translate(v-x,v-y);chanfro(q,x,y,w,h,v);A.nu=q.getImageData(0,0,c.width,c.height).data;anel(x,y,w,h,v)}A.nu=null;
  // quinas que olham para a telinha pegam um fio de luz azul: parafusos, botões e o poço da rodinha
  const poe=(x,y,v)=>{if(x<0||y<0||x>=W||y>=H||v<.0004)return;const i=(y*W+x)*4;for(let q=0;q<3;q++)e[i+q]=sai(TAB[e[i+q]]+v*TELA[q])};
  const roda=(cx,cy,r,esp,sinal,f)=>{r*=z;esp*=z;const tx=Math.max(sx,Math.min(sx+sw,cx))-cx,ty=Math.max(sy,Math.min(sy+sh,cy))-cy,n=Math.hypot(tx,ty)||1,R=Math.ceil(r+4*z),L=daTela(longe(cx,cy));
    for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const s=Math.sqrt(x*x+y*y);if(Math.abs(s-r)>esp*2.5)continue;const c=Math.max(0,sinal*(x*tx+y*ty)/((s||1)*n));poe(Math.round(cx)+x,Math.round(cy)+y,f*c*c*Math.exp(-(((s-r)/esp)**2))*L)}};
  const p=14*u;for(const [x,y] of [[p,p],[A.w-p,p],[p,A.h-p],[A.w-p,A.h-p]]){roda(x,y,11,1.1,1,1.3);roda(x,y,14,1,-1,.8)}
  A.med=A.med||{};for(const a in BOTOES)if(ed||a!=="restart"){const [x,y]=centro(a);roda(x,y,37.4,1.1,1,1.5);roda(x,y,30,.9,1,.9);roda(x,y,43.2,1.1,-1,1.1);
    let m=0,n=0;for(let t=0;t<90;t++)for(const q of [50,58,66]){const X=Math.round(x+Math.cos(t)*q*z),Y=Math.round(y+Math.sin(t)*q*z);if(X<0||Y<0||X>=W||Y>=H)continue;const k=(Y*W+X)*4;m+=(TAB[e[k]]+TAB[e[k+1]]+TAB[e[k+2]])/3;n++}A.med[a]=m/n}
  {const {x,y,w,h}=A.roda,m=9*z,c=14*z;for(let j=Math.ceil(m);j<h-m;j++){const b=Math.min(1,(j-m)/c,(h-m-j)/c),L=daTela(longe(x,y+j));for(let k=-1;k<2;k++)poe(x-1+k,y+j,.9*b*Math.exp(-k*k)*L)}}
  // a borda de cima do aparelho é chanfrada e pega a luz do alto
  const v=A.sinal/3,D=8*v;for(let y=0;y<D*1.5;y++){const f=Math.exp(-(((y+.5-D)/(.9*v))**2));for(let x=0,k=y*W*4;x<W;x++,k+=4){const m=1+.45*suave(70*z,330*z,Math.min(x,A.w-x))*((y<D?.30-.012*y/v:0)+f*.22);for(let q=0;q<3;q++){d[k+q]=sai(TAB[d[k+q]]*m);e[k+q]=sai(TAB[e[k+q]]*m)}}}
  const on=folha(W,H),o=on.getContext("2d");g.putImageData(im,0,0);o.putImageData(i2,0,0);
  if(IMG.vidro)for(const q of [g,o]){q.imageSmoothingQuality="high";q.drawImage(IMG.vidro,...lugarDoSinal())}
  return {off:R,on};
}
const lugarDoSinal=()=>{const k=A.sinal;return [Math.round(A.w/2-36*k),0,Math.round(72*k),Math.round(38*k)]};

// ---- O material do corpo, sem as artes: metal, parafusos, faixinha, botões, roda, selos e teclas.
function base(ed){
  const {W,H,w,h,u,z,sx,sy,sw,sh,roda}=A;if(!A.metal)A.metal=metal();
  const c=folha(W,H),g=c.getContext("2d");g.drawImage(A.metal,0,0);g.imageSmoothingQuality="high";
  const poe=(n,cx,cy,l)=>{if(IMG[n])g.drawImage(IMG[n],cx-l/2,cy-l/2,l,l)};
  [[14,14],[w/u-14,14],[14,h/u-14],[w/u-14,h/u-14]].forEach(([x,y],i)=>poe("parafuso"+i,x*u,y*u,12*u));
  const fita=(x,y,w)=>{const f=folha(w,Math.ceil(14*u)),q=f.getContext("2d");[["#ea5b2c",0,13],["#1f8063",21,8],["#eaa050",37,5]].forEach(([k,y,a])=>{q.fillStyle=k;q.fillRect(0,Math.round(y*z),w,Math.max(1,Math.round(a*z)))});imprime(g,f,x,Math.round(y))};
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
  selo(g,"ondas",A.w/2,24*A.sinal,A.sinal);
  return ilumina(c,ed);
}
function tecla(g,k,nome){
  const [x,y,l]=A.teclas[k],m=l*8/135;if(IMG.tecla)g.drawImage(IMG.tecla,x-m,y-m,l+2*m,l+2*m);
  const c=peca(nome,false);carimba(g,c,Math.round(x+(l-c.width)/2),Math.round(y+(l-c.height)/2));
}
// Diferença entre a peça acesa e apagada, já como luz para somar. c: canvas quadrado; f: força do que emite; luz: a que já cai ali.
function soma(c,apagada,acesa,f,amb,tela){
  const n=c.width,a=folha(n,n),b=folha(n,n),[p,q]=[a,b].map(t=>{const g=t.getContext("2d");g.imageSmoothingQuality="high";g.fillStyle="#bcbab5";g.fillRect(0,0,n,n);return g});apagada(p);acesa(q);
  const A0=p.getImageData(0,0,n,n),d=A0.data,e=q.getImageData(0,0,n,n).data;
  for(let i=0;i<d.length;i+=4)for(let c=0;c<3;c++){const v=TAB[d[i+c]],m=TAB[e[i+c]]-v,l=v*(amb+tela*TELA[c]);d[i+c]=Math.max(0,sai(l+(m>0?m*f:m*amb))-sai(l))}
  return A0;
}
// Luz da tecla escolhida: a peça acesa e o clarão curto em volta. É só somada por cima do corpo.
function luzDaTecla(k,nome){
  const id="t"+k;if(A.luzes.has(id))return A.luzes.get(id);const {z,sx,sy,sw,sh}=A,[x,y,l]=A.teclas[k],m=Math.ceil(70*z),n=l+2*m,c=folha(n,n),g=c.getContext("2d"),X=x-m,Y=y-m,amb=ambiente(x,y),t=daTela(longe(x+l/2,y+l/2)),base=A._ed.on;
  g.fillStyle="#000";g.fillRect(0,0,n,n);
  for(let e=70;e>0;e-=2){const I=(.42/(1+(e/7)**2)+.30*Math.exp(-e/22))*(1-suave(35,70,e)),q=e*z;g.fillStyle=ganho(TELA.map(c=>Math.max(0,c*2.1-1)*I*.72/(amb+t*c)));redondo(g,m-q,m-q,l+2*q,l+2*q,l*.133+q);g.fill()}
  g.globalCompositeOperation="multiply";g.drawImage(base,-X,-Y);g.globalCompositeOperation="source-over";
  const b=l*8/135,s=folha(l+2*Math.ceil(b),l+2*Math.ceil(b)),B=Math.ceil(b),poe=(img,luz)=>q=>{if(img)q.drawImage(img,B-b,B-b,l+2*b,l+2*b);const p=peca(nome,luz);q.globalAlpha=luz?1:.86;q.drawImage(p,Math.round(B+(l-p.width)/2),Math.round(B+(l-p.height)/2));q.globalAlpha=1};
  s.getContext("2d").putImageData(soma(s,poe(IMG.tecla,false),poe(IMG["tecla-on"],true),.72,amb,t),0,0);g.save();redondo(g,m,m,l,l,l*.133);g.clip();g.drawImage(s,m-B,m-B);g.restore();
  g.fillStyle="#000";g.fillRect(sx-Math.round(3*A.u)-X,sy-Y,sw+2*Math.round(3*A.u),sh);
  const o={canvas:c,x:X,y:Y};A.luzes.set(id,o);return o;
}
// Quanto somar a uma cor para ela ficar (1+v) vezes mais iluminada, por canal.
const ganho=v=>"rgb("+v.map(c=>Math.round(Math.min(1,Math.pow(1+c,1/2.2)-1)*255)).join()+")";
// ---- Artes: [nome, âncora x, encaixa?]. Quando a fase tem saída ou chão onde a mão encosta, a figura recua e solta a borda.
function artes(ed,recuo){
  const {u,sx,sy,sw,sh,baixo}=A,out=[],m=ed?"-editor":"-jogo",yb=sy+sh;
  const poe=(n,x0,k,dx,dy,solta)=>{const [x,y,w,h]=P[n+m],a=P[n+m+"-apoio"];
    if(!solta)out.push({apoio:true,nome:n+m+"-apoio",img:IMG[n+m+"-apoio"],x:x0+a[0]*k+dx,y:yb+a[1]*k+dy,w:a[2]*k,h:a[3]*k});out.push({nome:n+m,img:IMG[n+m],x:x0+x*k+dx,y:yb+y*k+dy,w:w*k,h:h*k})};
  const kt=Math.min(u,baixo/(ed?33:41),ed?(sw-196*u)/190:9e9);poe("titulo",sx+sw/2,recuo.b?kt*.86:kt,0,recuo.b?11*kt:0,recuo.b);
  if(ed){for(const [n,x] of [["nori",sx],["caju",sx+sw]])poe(n,x,u,0,recuo.b?13*u:0,recuo.b)}
  else{const sobe=-Math.max(0,41.5*u-baixo);poe("nori",sx,u,recuo.e?-21*u:0,sobe,recuo.e);poe("caju",sx+sw,u,recuo.d?19*u:0,sobe,recuo.d)}
  return out.filter(a=>a.img);
}
// Até onde, em pixels do jogo, a mão de cada um cobre a coluna da ponta (para saber quando recuar).
const alturaDaMao=()=>HEIGHT-(35*A.u+Math.max(0,41.5*A.u-A.baixo))/A.S;
const chave=(ed,r)=>(ed?"ed":"jogo")+(r.e?"e":"")+(r.d?"d":"")+(r.b?"b":"");
// O corpo pronto: {canvas, layout, sombra: faixas que vão por cima da tela, vidro}. claro: de 0 a 1, quanto a telinha ilumina.
const prontos={};
function corpo(ed,recuo,claro){
  const n=chave(ed,recuo),m=ed?"ed":"jogo",p=prontos[m];if(p&&p.A===A&&p.n===n&&p.claro===claro)return p;
  const {W,H}=A,b=A["_"+m]||(A["_"+m]=base(ed)),v=A.variantes[n]||(A.variantes[n]=variante(ed,recuo)),c=p&&p.A===A?p.canvas:folha(W,H),g=c.getContext("2d");
  g.drawImage(claro<1?b.off:b.on,0,0);if(claro<1&&claro>0){g.globalAlpha=claro;g.drawImage(b.on,0,0);g.globalAlpha=1}
  for(const a of v.figuras){
    let im=claro<1?a.off:a.on;if(a.apoio){g.drawImage(a.apoio,a.x,a.y,a.w,a.h);continue}
    if(claro<1&&claro>0){im=folha(a.on.width,a.on.height);const q=im.getContext("2d");q.globalAlpha=1-claro;q.drawImage(a.off,0,0);q.globalCompositeOperation="lighter";q.globalAlpha=claro;q.drawImage(a.on,0,0)}
    g.globalAlpha=a.alfa||1;g.drawImage(im,a.x,a.y);g.globalAlpha=1;
  }
  return prontos[m]={A,n,m,claro,canvas:c,layout:v.layout,sombra:v.sombra,vidro};
}
// O que muda quando alguém recua: as figuras e a sombra que elas fazem na tela.
function variante(ed,recuo){
  const {S,z,u,sx,sy,sw,sh}=A,lista=artes(ed,recuo),O=folha(sw,sh),o=O.getContext("2d"),figuras=[];
  // silhueta da borda com os apoios: uma sombra só, projetada na tela
  const F=folha(sw,sh),f=F.getContext("2d"),dx=7*z,dy=8*z;f.fillStyle="#000";f.fillRect(0,0,dx,sh);f.fillRect(0,0,sw,dy);f.imageSmoothingQuality="high";for(const a of lista)if(a.apoio)f.drawImage(a.img,a.x+dx-sx,a.y+dy-sy,a.w,a.h);
  f.globalCompositeOperation="source-in";f.fillStyle="#020a18";f.fillRect(0,0,sw,sh);
  o.imageSmoothingQuality="high";o.drawImage(sombra(320,200,S/(5*z),.42),0,0,sw,sh);o.globalAlpha=.42;o.drawImage(F,0,0);o.globalAlpha=1;
  for(const a of lista)if(a.apoio){figuras.push({apoio:a.img,x:a.x,y:a.y,w:a.w,h:a.h});o.drawImage(a.img,a.x-sx,a.y-sy,a.w,a.h)}
  for(const a of lista)if(!a.apoio){const q=pinta(a.nome,a.x,a.y,a.w,a.h);figuras.push(q);o.drawImage(q.off,q.x-sx,q.y-sy)}
  if(IMG.marca){const m=P.marca;figuras.push(Object.assign({alfa:.85},pinta("marca",A.w+m[0]*u,A.h+m[1]*u,m[2]*u,m[3]*u)))}
  const faixas=[[0,0,320,32],[0,32,56,24],[264,32,56,24],[0,56,24,88],[308,56,12,88],[0,144,56,44],[264,144,56,44],[0,188,320,12]].map(([x,y,w,h])=>{const t=folha(w*S,h*S);t.getContext("2d").drawImage(O,-x*S,-y*S);return [t,x,y,w,h]});
  return {figuras,sombra:faixas,layout:layout(ed)};
}
function vidro(g){ // reflexo muito leve; vai pintado no fundo da fase, não a cada quadro. g em pixels do jogo
  const w=WIDTH,h=HEIGHT;g.save();g.fillStyle=lin(g,0,0,w*.62,h*.7,[0,"rgba(255,255,255,.019)"],[.55,"rgba(255,255,255,.003)"],[1,"rgba(255,255,255,0)"]);g.beginPath();g.moveTo(0,0);g.lineTo(w*.6,0);g.lineTo(w*.3,h);g.lineTo(0,h);g.fill();
  g.fillStyle="rgba(255,255,255,.006)";g.beginPath();g.moveTo(w*.64,0);g.lineTo(w*.7,0);g.lineTo(w*.4,h);g.lineTo(w*.34,h);g.fill();g.restore();
}
// ---- Rodinha: o cilindro com o dente pintado, girado conforme o contraste (k de 0 a 1). Guardado até mudar.
let giro=null;
function cilindro(k,claro){
  if(giro&&giro.k===k&&giro.claro===claro&&giro.A===A)return giro;
  const {roda:r,z}=A,bx=8*z,by=7*z,K=3,N=30,w=Math.round(r.w-2*bx),h=Math.round(r.h-2*by),R=h/2+2*z,c=folha(w,h*K),g=c.getContext("2d");
  const f=t=>Math.asin(Math.max(-1,Math.min(1,(t*h-h/2)/R)))/Math.PI*N,m=f(.12+.76*k),passo=m-Math.floor(m)-.5,dente=Math.floor(m); // os dentes andam junto com a marca
  for(let j=0;j<h*K;j++){
    const a=Math.asin(((j+.5)/K-h/2)/R),x=a/Math.PI*N-passo,id=Math.floor(x),q=x-id,lit=.16+.84*Math.pow(Math.max(0,Math.cos(a+.5)),1.3);
    const p=q<.26?.13:q<.38?1.55:q<.74?1-.25*(q-.38)/.36:q<.86?.6:.3,v=78*lit*p;g.fillStyle="rgb("+[v+5,v*1.02+6,v*1.08+8].map(Math.round)+")";g.fillRect(0,j,w,1);
    if(id===dente&&q>=.2&&q<.92){const e=lit*(p>1?1.28:Math.max(.6,p))+.26;g.fillStyle="rgb("+[Math.min(255,226*e),70*e,48*e].map(Math.round)+")";g.fillRect(6*z,j,w-12*z,1)}
  }
  g.fillStyle=lin(g,0,0,w,0,[0,"rgba(0,0,0,.6)"],[.1,"rgba(0,0,0,.12)"],[.2,"rgba(0,0,0,0)"],[.93,"rgba(0,0,0,0)"],[1,"rgba(0,0,0,.35)"]);g.fillRect(0,0,w,h*K);
  g.fillStyle=lin(g,0,0,0,h*K,[0,"rgba(0,0,0,.85)"],[.07,"rgba(0,0,0,.25)"],[.16,"rgba(0,0,0,0)"],[.9,"rgba(0,0,0,0)"],[1,"rgba(0,0,0,.6)"]);g.fillRect(0,0,w,h*K);
  const p=folha(w,h),q=p.getContext("2d");q.imageSmoothingQuality="high";q.drawImage(c,0,0,w,h);const X=Math.round(r.x+bx),Y=Math.round(r.y+by),im=q.getImageData(0,0,w,h),d=im.data;
  for(let j=0,i=0;j<h;j++){const a=ambiente(X,Y+j),t=daTela(longe(X+w/2,Y+j))*claro;for(let x=0;x<w;x++,i+=4){const m=[TAB[d[i]],TAB[d[i+1]],TAB[d[i+2]]],f=viva(m[0],m[1],m[2]);for(let c=0;c<3;c++)d[i+c]=sai(m[c]*f*(a+t*TELA[c]))}}
  q.putImageData(im,0,0);return giro={k,claro,A,canvas:p,x:X,y:Y};
}
// ---- Luzes que se somam ao corpo: contato dos botões, tecla recém-tocada e as duas lâmpadas da conexão.
// Contato: acende no toque, baixa enquanto o dedo fica e apaga ao soltar.
const acesos=new Map(),SOBE=40,BAIXA=250,APAGA=180,MINIMO=90;
function acende(a,id,now){acesos.set(a,{id,em:now,fim:0})}
function solta(id,now){for(const l of acesos.values())if(!l.fim&&(id===undefined||l.id===id))l.fim=Math.max(now,l.em+MINIMO)}
// O metal em volta do botão, multiplicado pelo clarão: cada risco mantém o seu desenho.
function luzDoBotao(a,nivel,p){ // p: o corpo pronto, com as figuras no lugar
  const id=p.n+a+nivel;if(A.luzes.has(id))return A.luzes.get(id);
  const V=NIVEL[nivel],{u,z,W,H,sx,sy,sw,sh}=A,[cx,cy]=centro(a),R=Math.ceil(V.alc*z),x=Math.max(0,cx-R),y=Math.max(0,cy-R),w=Math.min(W,cx+R)-x,h=Math.min(H,cy+R)-y,c=folha(w,h),g=c.getContext("2d"),b=A["_"+p.m].on,med=A.med[a],X=cx-x,Y=cy-y;
  const q=g.createRadialGradient(X,Y,0,X,Y,R);
  for(let i=0;i<=60;i++){const d=V.alc*i/60,s=Math.max(0,d-42.2),I=(V.perto/(1+(s/9)**2)+V.longe*Math.exp(-s/V.L))*(1-suave(V.alc*.5,V.alc,d)),m=(1-Math.exp(-I*1.25))*1.05*(1.02+.10*V.f*Math.exp(-s/30));
    let o=TELA.map(c=>med+m*c),l=o[0]*.2126+o[1]*.7152+o[2]*.0722,t=l>.34?(.34+(l-.34)*.28)/l:1;q.addColorStop(i/60,ganho(o.map(c=>Math.max(0,c*t/med-1))))}
  g.drawImage(b,-x,-y);for(const f of A.variantes[p.n].figuras)if(!f.apoio)g.drawImage(f.on,f.x-x,f.y-y);
  g.globalCompositeOperation="multiply";g.fillStyle=q;g.fillRect(0,0,w,h);g.globalCompositeOperation="source-over";
  const l=Math.round(32*u),s=folha(l,l),nome=BOTOES[a][0],poe=n=>q=>{if(IMG[n])q.drawImage(IMG[n],0,0,l,l)};
  s.getContext("2d").putImageData(soma(s,poe(nome),poe(nome+"-"+nivel),.68,ambiente(cx,cy),daTela(longe(cx,cy))),0,0);g.save();g.beginPath();g.arc(X,Y,43.4*z,0,7);g.clip();g.drawImage(s,Math.round(X-l/2),Math.round(Y-l/2));g.restore();
  g.fillStyle="#000";g.fillRect(sx-x,sy-y,sw,sh);const o={canvas:c,x,y,w,h};A.luzes.set(id,o);return o;
}
const nomeDe={};for(const [k,n] of TECLAS.concat(FERRAMENTAS))nomeDe[k]=n;
function preparaLuz(p){for(const a in BOTOES)if(p.m==="ed"||a!=="restart")for(const n in NIVEL)luzDoBotao(a,n,p)}
// Lâmpadas da conexão: 0 apagada, 1 acesa, 2 piscando. Acendem em 200 ms e apagam em 400.
const lampadas={v:[0,0],alvo:[0,0],em:0,feito:""},calmo=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
function anda(now){const L=lampadas,dt=Math.min(100,now-L.em);L.em=now;for(let i=0;i<2;i++){const q=L.alvo[i],t=q===2?(calmo?.4:.575-.425*Math.cos(now/1000*Math.PI*2)):q,d=t-L.v[i];L.v[i]+=Math.max(-dt/(q===2?200:400),Math.min(dt/200,d))}}
const agita=()=>lampadas.alvo.some((q,i)=>q===2&&!calmo||Math.abs((q===2?.4:q)-lampadas.v[i])>.001);
// Pinta as luzes por cima do corpo; g já está em pixels da tela. inteiro: o corpo acabou de ser repintado. sinal: como estão as duas lâmpadas.
function luz(g,casca,ed,k,claro,sinal,now,inteiro){
  const L=lampadas;L.alvo=sinal;anda(now);const feito=L.v.map(v=>v.toFixed(3)).join(),pisca=inteiro||feito!==L.feito;if(!acesos.size&&(!pisca||inteiro&&!L.v[0]&&!L.v[1])){L.feito=feito;return}
  const {W,H,sx,sy,sw,sh}=A,cv=casca.canvas,camadas=[];L.feito=feito;
  g.save();g.beginPath();g.rect(0,0,W,sy);g.rect(0,sy+sh,W,H-sy-sh);g.rect(0,sy,sx,sh);g.rect(sx+sw,sy,W-sx-sw,sh);g.clip();
  for(const [a,l] of acesos){
    const f=l.fim&&now>l.fim?Math.min(1,(now-l.fim)/APAGA):0,t=now-l.em,forte=(1-suave(0,1,(t-SOBE-30)/BAIXA))*Math.min(1,.6+.4*t/SOBE),tecla=a[0]==="t"&&nomeDe[a.slice(1)];
    if(tecla){const p=luzDaTecla(a.slice(1),tecla);camadas.push([p,p.canvas.width,p.canvas.height,forte*.8*(1-f)]);if(f>=1||t>SOBE+30+BAIXA)acesos.delete(a);continue}
    const c=prontos[ed?"ed":"jogo"],p=luzDoBotao(a,"pulso",c),m=luzDoBotao(a,"mantido",c);camadas.push([p,p.w,p.h,forte*(1-f)],[m,m.w,m.h,t<SOBE?0:(1-forte)*(1-f)]);if(f>=1)acesos.delete(a);
  }
  if(!inteiro){ // primeiro o corpo volta em todos os pedaços, depois as luzes entram: uma não apaga a outra
    for(const [p,w,h] of camadas){const x=Math.max(0,p.x),y=Math.max(0,p.y),a=Math.min(W,p.x+w)-x,b=Math.min(H,p.y+h)-y;g.drawImage(cv,x,y,a,b,x,y,a,b)}
    if(camadas.length)cilindroEm(g,k,claro);if(pisca){const [x,y,w,h]=lugarDoSinal();g.drawImage(cv,x,y,w,h,x,y,w,h)}
  }
  g.globalCompositeOperation="lighter";
  for(const [p,,,f] of camadas)if(f>0){g.globalAlpha=f;g.drawImage(p.canvas,p.x,p.y)}
  if(pisca)["voce","outra"].forEach((n,i)=>{if(L.v[i]>0&&IMG["conexao-"+n]){g.globalAlpha=L.v[i];g.drawImage(IMG["conexao-"+n],...lugarDoSinal())}});
  g.restore();
}
function cilindroEm(g,k,claro){const c=cilindro(k,claro);g.drawImage(c.canvas,c.x,c.y)}
return {IMG,DADOS,TECLAS,FERRAMENTAS,escala,mede,layout,corpo,luzDaTecla,alturaDaMao,sombra,cilindroEm,acende,solta,luz,preparaLuz,get mexe(){return acesos.size>0||agita()},get acesos(){return acesos.size},get lampadas(){return lampadas.v},get A(){return A}};
})();
