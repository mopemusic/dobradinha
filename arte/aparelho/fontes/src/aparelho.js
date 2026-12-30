// Monta o aparelho. Medidas em dp; D = 3 px por dp.
const D=3,W=2340,H=1080,[MODO,ACESO,NIV='pulso']=(location.hash.slice(1)||'jogo').split('-'),ED=MODO==='editor',EP=4,SW=320*EP,SH=200*EP,SX=(W-SW)/2,SY=(H-SH)/2; // telinha centralizada, 4 px por pixel. '#jogo-fala-pulso' ou '#jogo-fala-mantido' acende um botão
const OP='E';let METALNU,APAGADO,ARTE;
// lado esquerdo: desfazer espelha a pausa; rodinha alinhada pelo topo, junto da telinha
const VOLTA=[79,33*D],RODA={x:SX-110,y:33*D,w:22*D,h:89*D};
const cv=document.getElementById('tela'),G=cv.getContext('2d',{willReadFrequently:true});
let mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const lin=(g,x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([t,c])=>q.addColorStop(t,c));return q};
const rad=(g,x,y,r,...s)=>{const q=g.createRadialGradient(x,y,0,x,y,r);s.forEach(([t,c])=>q.addColorStop(t,c));return q};
// alumínio escovado da moldura METAL: degradê claro neutro, risco horizontal fino em cada linha e reflexo diagonal
const GR=new Float32Array(W*H);
function metal(){
 G.fillStyle=lin(G,0,0,W*.35,H,[0,'#e9e7e1'],[.3,'#cfcdc7'],[.55,'#dddbd5'],[.8,'#bebcb6'],[1,'#aaa8a3']);G.fillRect(0,0,W,H);
 const im=G.getImageData(0,0,W,H),d=im.data,r=rng(7);
 for(let y=0;y<H;y++){let v=0;const base=(r()-.5)*.9;for(let k=0;k<200;k++)v=v*.965+(r()-.5)*.32;
  for(let x=0;x<W;x++){v=v*.965+(r()-.5)*.32;const a=(v+base)*.2,i=(y*W+x)*4;GR[y*W+x]=a*62; // o que passa para a tinta é bem menor
   for(let q=0;q<3;q++)d[i+q]+=a>0?(255-d[i+q])*a:d[i+q]*a}}
 G.putImageData(im,0,0);
 G.fillStyle=lin(G,0,0,W,H*.4,[0,'rgba(255,255,255,0)'],[.38,'rgba(255,255,255,.26)'],[.7,'rgba(255,255,255,0)'],[.9,'rgba(255,255,255,.18)'],[1,'rgba(0,0,0,.08)']);G.fillRect(0,0,W,H)}
// passa o grão do metal por cima de uma arte impressa e dá relevo mínimo de tinta UV
function imprime(art,x,y,w,h,relief=1,uv=false){const X=Math.floor(x)-6,Y=Math.floor(y)-6,WW=Math.ceil(w)+12,HH=Math.ceil(h)+12,c=mk(WW,HH),g=c.getContext('2d',{willReadFrequently:true});
 g.imageSmoothingQuality='high';g.drawImage(art,x-X,y-Y,w,h);
 const im=g.getImageData(0,0,WW,HH),d=im.data,al=new Uint8Array(WW*HH);for(let i=0;i<al.length;i++)al[i]=d[i*4+3];
 for(let j=2;j<HH-2;j++)for(let i=2;i<WW-2;i++){const k=j*WW+i;if(!al[k])continue;const px=X+i,py=Y+j,gr=(px>=0&&py>=0&&px<W&&py<H)?GR[py*W+px]:0,on=px>=SX-6&&px<SX+SW+6&&py>=SY-6&&py<SY+SH+6;
  const e=(al[k+2*WW+2]-al[k-2*WW-2])/255*relief; // luz do alto à esquerda
  const sheen=9*Math.exp(-(((px-py*.55)/W-.02)**2)/.02)+7*Math.exp(-(((px-py*.55)/W-.72)**2)/.006);
  const v=(on&&!uv?0:gr*(uv?(ILUMINADO?.5:.8)*Math.min(1,Math.max(0,SX-px,px-SX-SW,SY-py,py-SY-SH)/40):.55))+e*(uv?7:26)+sheen*.8;for(let q=0;q<3;q++)d[k*4+q]+=v}
 if(ILUMINADO)ilumina(d,WW,HH,X,Y,true);
 g.putImageData(im,0,0);
 if(uv){G.drawImage(c,X,Y);return}
 G.save();G.shadowColor='rgba(20,24,30,.42)';G.shadowBlur=2.5*relief;G.shadowOffsetX=1.2*relief;G.shadowOffsetY=1.6*relief;G.drawImage(c,X,Y);G.restore()}
const FILETE='#eaa050'; // pêssego mais fechado, só no filete fino
// filetes grosso, médio e fino: 2 : 1,3 : 0,8 com vão de 1,3 (13, 8 e 5 px, vãos de 8: 42 px = 14 dp)
function faixa(){const c=mk(W,42),g=c.getContext('2d');[[LAR,0,13],[VER,21,8],[FILETE,37,5]].forEach(([k,y,h])=>{g.fillStyle=k;g.fillRect(-10,y,W+20,h)});imprime(c,0,162*D-21,W,42,1,true)}
// rodinha larga: poço raso e cilindro com dentes; medidas em RODA
function roda(){const{x,y,w,h}=RODA,g=G,bx=8,by=7,K=4,N=30;
 g.fillStyle=lin(g,x,y,x+w,y+h,[0,'rgba(50,50,52,.6)'],[.5,'rgba(130,130,130,.25)'],[1,'rgba(255,255,255,.9)']);rr(g,x-2,y-2,w+4,h+4,11);g.fill();
 g.fillStyle='#0b0c0f';rr(g,x,y,w,h,9);g.fill();
 const ww=w-2*bx,hh=h-2*by,R=hh/2+2,c=mk(ww,hh*K),z=c.getContext('2d');
 const dente=Math.round((Math.asin((MARCA*hh-hh/2)/R)/Math.PI)*N); // o dente pintado
 for(let j=0;j<hh*K;j++){const t=((j+.5)/K-hh/2)/R,a=Math.asin(t),f=a/Math.PI*N+.5,id=Math.floor(f),q=f-id;
  const lit=.16+.84*Math.max(0,Math.cos(a+.5))**1.3;
  // perfil do dente: vão fundo, quina iluminada, topo, lado na sombra
  const p=q<.26?.13:q<.38?1.55:q<.74?1-.25*(q-.38)/.36:q<.86?.6:.3,v=78*lit*p;
  z.fillStyle=`rgb(${v+5},${v*1.02+6},${v*1.08+8})`;z.fillRect(0,j,ww,1);
  if(id===dente&&q>=.26&&q<.86){const m=lit*(p>1?1.28:p)+.12;z.fillStyle=`rgb(${Math.min(255,226*m)},${70*m},${48*m})`;z.fillRect(6,j,ww-12,1)}}
 // o cilindro some nas laterais e nas pontas; a borda do poço faz sombra em cima e à esquerda
 z.fillStyle=lin(z,0,0,ww,0,[0,'rgba(0,0,0,.6)'],[.1,'rgba(0,0,0,.12)'],[.2,'rgba(0,0,0,0)'],[.93,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.35)']);z.fillRect(0,0,ww,hh*K);
 z.fillStyle=lin(z,0,0,0,hh*K,[0,'rgba(0,0,0,.85)'],[.07,'rgba(0,0,0,.25)'],[.16,'rgba(0,0,0,0)'],[.9,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.6)']);z.fillRect(0,0,ww,hh*K);
 g.save();rr(g,x+bx,y+by,ww,hh,2.5);g.clip();g.imageSmoothingQuality='high';g.drawImage(c,x+bx,y+by,ww,hh);g.restore()}
// pictogramas de serigrafia: selo de tinta azul-marinho com o desenho vazado, tinta rala que deixa ver o risco do metal
const AZUL='#1c357c';
const SELOY=OPCOES[OP].alt+3; // centro do botão até o topo do selo, em dp
const SELO=36; // 12 dp, igual nos quatro
function simbolos(){const c=mk(W,H),g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';
 const at=(cx,y,f)=>{g.save();g.translate(Math.round(cx),Math.round(y)+SELO/2);g.globalCompositeOperation='source-over';g.fillStyle=AZUL;rr(g,-SELO/2,-SELO/2,SELO,SELO,8.5);g.fill();
  g.globalCompositeOperation='destination-out';g.fillStyle=g.strokeStyle='#000';f();g.restore()};
 const seta=()=>{g.lineWidth=4;g.lineCap='butt';g.beginPath();g.moveTo(-5,-4);g.lineTo(3.5,-4);g.arc(3.5,2,6,-Math.PI/2,Math.PI/2);g.lineTo(-7,8);g.stroke();g.beginPath();g.moveTo(-12.5,-4);g.lineTo(-4,-11);g.lineTo(-4,3);g.closePath();g.fill()},pe=(b,f)=>at(LUGAR[b][0],LUGAR[b][1]+SELOY*D,f);
 pe('volta',seta);
 if(ED){pe('refaz',()=>{g.scale(-1,1);seta()});pe('testa',()=>{g.lineWidth=3;g.beginPath();g.moveTo(-6,-9.5);g.lineTo(10,0);g.lineTo(-6,9.5);g.closePath();g.fill();g.stroke()});pe('menu',()=>{for(const y of[-9,-2,5]){rr(g,-10,y,20,4,1.2);g.fill()}})}
 else{
 pe('pausa',()=>{for(const x of[-8,2]){rr(g,x,-9,6,18,1.5);g.fill()}});
 // balão vazado com a carinha em tinta
 pe('fala',()=>{rr(g,-14,-13.5,28,21.5,6);g.fill();g.beginPath();g.moveTo(-7.5,7);g.lineTo(-7.5,14.5);g.lineTo(1.5,7);g.closePath();g.fill();
  g.globalCompositeOperation='source-over';g.fillStyle=g.strokeStyle=AZUL;for(const x of[-6.9,3.7]){rr(g,x,-9.4,3.2,5.4,1.6);g.fill()}g.lineWidth=2.7;g.beginPath();g.moveTo(-6.6,-.6);g.quadraticCurveTo(0,6.6,6.6,-.6);g.stroke()});
 }
 // ondas de rádio, embaixo da janela do sinal
 if(QS.get('selo')!=='0')at(W/2,(VIDROS[QS.get('vidro')||VI_PADRAO].h+3)*D,()=>{g.beginPath();g.arc(0,0,2.9,0,7);g.fill();g.lineWidth=2.7;for(const l of[0,Math.PI])for(const R of[7,12]){g.beginPath();g.arc(0,0,R,l-.82,l+.82);g.stroke()}});
 at(RODA.x+RODA.w/2,RODA.y+RODA.h+3*D,()=>{g.lineWidth=2.8;g.beginPath();g.arc(0,0,10.6,0,7);g.stroke();g.beginPath();g.arc(0,0,10.6,Math.PI/2,Math.PI*1.5);g.closePath();g.fill()});
 // tinta esvanecida por igual: mais rala na crista de cada risco, mais cheia no fundo
 desbota(c,g);G.drawImage(c,0,0)}
function desbota(c,g,cheio=()=>false){const im=g.getImageData(0,0,W,H),d=im.data;for(let i=3,k=0;i<d.length;i+=4,k++)if(d[i]&&!cheio(k%W,k/W|0))d[i]*=Math.max(.62,Math.min(.96,.86-GR[k]*.024));g.putImageData(im,0,0)}
// parafuso de cabeça escareada, fenda em cruz; desenhado 6x maior e reduzido
function parafuso(cx,cy,ang){const r=12,K=6,T=36,c=mk(T*K,T*K),g=c.getContext('2d');g.scale(K,K);g.translate(T/2,T/2);const disco=(q,f)=>{g.beginPath();g.arc(0,0,q,0,7);g.fillStyle=f;g.fill()};
 // escareado no metal: escuro no alto à esquerda, fio de luz embaixo à direita
 disco(r+3,lin(g,-r*.75,-r*.75,r*.75,r*.75,[0,'rgba(40,40,42,.62)'],[.5,'rgba(90,90,90,.28)'],[1,'rgba(255,255,255,.85)']));
 disco(r+1.1,'#1d1e21');
 disco(r,lin(g,-r*.7,-r*.7,r*.7,r*.7,[0,'#f1f1ef'],[.45,'#b4b5b7'],[1,'#74767b']));
 // torneado: brilho em leque
 const q=g.createConicGradient(.6,0,0);[[0,0],[.1,.0],[.17,.34],[.24,0],[.5,0],[.6,.0],[.67,.42],[.74,0],[1,0]].forEach(([t,a])=>q.addColorStop(t,`rgba(255,255,255,${a})`));disco(r-1.2,q);
 g.lineWidth=.35;for(let k=2;k<r-1;k+=1.1){g.strokeStyle=`rgba(40,42,48,${k%2.2<1.1?.10:.05})`;g.beginPath();g.arc(0,0,k,0,7);g.stroke()}
 g.lineWidth=1.1;g.strokeStyle=lin(g,-r*.7,-r*.7,r*.7,r*.7,[0,'rgba(255,255,255,.9)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(30,32,38,.55)']);g.beginPath();g.arc(0,0,r-.6,0,7);g.stroke();
 const cruz=()=>{const a=1.55,b=1.95,l=7.4;g.beginPath();for(let i=0;i<4;i++){const u=i*Math.PI/2,p=(x,y)=>[x*Math.cos(u)-y*Math.sin(u),x*Math.sin(u)+y*Math.cos(u)];
  g[i?'lineTo':'moveTo'](...p(2.9,-b));g.lineTo(...p(l-.6,-a));g.quadraticCurveTo(...p(l+.3,0),...p(l-.6,a));g.lineTo(...p(2.9,b))}g.closePath()};
 g.save();g.translate(.55,.7);g.rotate(ang);cruz();g.fillStyle='rgba(255,255,255,.75)';g.fill();g.restore();
 g.save();g.rotate(ang);cruz();g.fillStyle='#3a3c41';g.fill();g.clip();g.rotate(-ang);g.translate(1,1.2);g.rotate(ang);cruz();g.fillStyle='#5b5e64';g.fill();g.restore();
 disco(2.5,rad(g,-.6,-.7,3,[0,'#0e0f11'],[1,'rgba(20,21,24,.75)']));
 G.imageSmoothingQuality='high';G.drawImage(c,cx-T/2,cy-T/2,T,T)}
function chanfro(x,y,w,h,v){const g=G;
 // chanfro da METAL: escuro em cima e à esquerda, claro embaixo e à direita, cantos em meia-esquadria
const X=x+w,Y=y+h,t=(p,c)=>{g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=c;g.fill()};
 g.fillStyle='#3a3b3e';g.fillRect(x-v,y-v,w+2*v,h+2*v);
 t([[x-v,y-v],[X+v,y-v],[X,y],[x,y]],lin(g,0,y-v,0,y,[0,'#24262a'],[1,'#121316']));t([[x-v,y-v],[x,y],[x,Y],[x-v,Y+v]],lin(g,x-v,0,x,0,[0,'#2b2d32'],[1,'#191b1f']));
 t([[x-v,Y+v],[x,Y],[X,Y],[X+v,Y+v]],lin(g,0,Y,0,Y+v,[0,'#85878b'],[1,'#9a9ca0']));t([[X+v,y-v],[X+v,Y+v],[X,Y],[X,y]],lin(g,X,0,X+v,0,[0,'#66686d'],[1,'#7b7d82']));
}
function telinha(){const g=G,x=SX,y=SY,w=SW,h=SH;
 chanfro(x,y,w,h,CH);chanfroLuz(x,y,w,h,CH);
 g.imageSmoothingEnabled=false;g.drawImage(ARTE[0],x,y,w,h);g.imageSmoothingEnabled=true;
 window._raw=G.getImageData(x,y,w,h);
 // vidro: reflexo muito leve; é a luz ambiente que reflete, então cai com ela
 g.save();g.globalAlpha=LZ.amb;g.beginPath();g.rect(x,y,w,h);g.clip();
 g.fillStyle=lin(g,x,y,x+w*.62,y+h*.7,[0,'rgba(255,255,255,.075)'],[.55,'rgba(255,255,255,.012)'],[1,'rgba(255,255,255,0)']);g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.60,y);g.lineTo(x+w*.30,y+h);g.lineTo(x,y+h);g.fill();
 g.fillStyle='rgba(255,255,255,.022)';g.beginPath();g.moveTo(x+w*.64,y);g.lineTo(x+w*.70,y);g.lineTo(x+w*.40,y+h);g.lineTo(x+w*.34,y+h);g.fill();
 g.globalAlpha=1;g.drawImage(sombra(w,h,.42),x,y);g.restore()}
// sombra que a borda faz na tela: só escurece, mais funda no alto, à esquerda e nos cantos (mesma conta da METAL)
function sombra(w,h,f){const c=mk(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data,r=rng(11),e=Math.exp,ct=(u,v,k)=>{const q=Math.hypot(u,v);return q<56?k*f*e(-q/14)*(1-q/56):0};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=(i+.5)/5,v=(j+.5)/5,a=w/5-u,b=h/5-v;let t=(1-.62*f*e(-u/4))*(1-.4*f*e(-a/2.2))*(1-.7*f*e(-v/5.2))*(1-.34*f*e(-b/2.2));
  t*=(1-ct(u,v,.62))*(1-ct(a,v,.55))*(1-ct(u,b,.5))*(1-ct(a,b,.45));const k=(j*w+i)*4;d[k+1]=4;d[k+2]=10;d[k+3]=Math.max(0,(1-t)*255+r()-.5)}
 g.putImageData(im,0,0);return c}
// apoio: a borda da telinha cresce e vira uma plaquinha que acompanha a arte
const APOIO=13; // px além do desenho
// lado: 1 esquerda, -1 direita, 0 topo. Devolve a plaquinha; quem monta desenha a sombra de todas de uma vez
function apoio(art,pos,lado,APOIO=13){const c=mk(W,H),g=c.getContext('2d',{willReadFrequently:true}),a=mk(W,H),h=a.getContext('2d');h.imageSmoothingQuality='high';h.drawImage(art,...pos);
 for(let i=0;i<40;i++){const t=i/40*6.2832;for(const r of[APOIO,APOIO*.5])g.drawImage(a,Math.cos(t)*r,Math.sin(t)*r)}
 // a própria borda entra na forma, para o encontro sair em curva
 g.fillStyle='#000';lado===2?g.fillRect(SX-60,SY+SH,SW+120,60):lado?g.fillRect(lado>0?SX-60:SX+SW,SY-60,60,SH+120):g.fillRect(SX-60,SY-60,SW+120,60);
 const b=mk(W,H),q=b.getContext('2d',{willReadFrequently:true});const V=lado===1||lado===-1;q.filter=V?'blur(7px)':'blur(8px)';q.drawImage(c,0,0);
 const im=q.getImageData(0,0,W,H),d=im.data,N=grain(lado+90),o=new Uint8ClampedArray(W*H);
 // e: distância para dentro da borda; t: posição ao longo dela. Só o trecho em que a arte avança; no resto a borda fica reta
 const E=(x,y)=>lado===2?SY+SH-1-y:lado>0?x-SX:lado<0?SX+SW-1-x:y-SY,em=(e,t)=>lado===2?(SY+SH-1-e)*W+t:lado>0?t*W+SX+e:lado<0?t*W+SX+SW-1-e:(SY+e)*W+t;
 const cd=g.getImageData(0,0,W,H).data,TM=V?H:W;let t0=TM,t1=0;for(let t=0;t<TM;t++)for(let e=8;e<308;e++)if(cd[em(e,t)*4+3]>200){t0=Math.min(t0,t);t1=t;break}t0=Math.max(V?SY:SX,t0-40);t1=Math.min((V?SY+SH:SX+SW)-1,t1+40);
 for(let t=t0;t<=t1;t++)for(let e=0;e<320;e++){const k=em(e,t);if(!d[k*4+3])continue;const x=k%W,y=k/W|0;
  o[k]=(d[k*4+3]-127-N(x*.045,y*.045)*34*Math.min(1,Math.max(0,(e-5)/14)))*7+127}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(y<3||x<3)d[(y*W+x)*4+3]=0;
 for(let y=3;y<H;y++)for(let x=3;x<W;x++){const k=y*W+x,i=k*4,luz=Math.max(0,o[k]-o[k-2*W-2])/255*Math.min(1,Math.max(0,(E(x,y)-4)/10));d[i]=7+luz*40;d[i+1]=11+luz*46;d[i+2]=16+luz*52;d[i+3]=o[k]}
 // a plaquinha dobra por cima do chanfro: mesma tinta, pontas em meia-esquadria como os cantos da moldura
 let a0=TM,a1=0;for(let t=V?SY:SX;t<(V?SY+SH:SX+SW);t++)if(o[em(2,t)]>127){a0=Math.min(a0,t);a1=t}
 for(let e=-1;e>=-CH;e--)for(let t=a0;t<=a1;t++){const f=Math.min(t-a0,a1-t)+e*1.3;if(f<=0)continue;const i=em(e,t)*4;d[i]=7;d[i+1]=11;d[i+2]=16;d[i+3]=Math.min(1,f)*255}
 q.filter='none';q.putImageData(im,0,0);
 return b}
// sombra projetada: a borda e os apoios formam uma peça só, deslocada para baixo e para a direita, com contorno definido
const PROJ=[7,8,.42]; // dx, dy, força
function projeta(pecas){const c=mk(W,H),g=c.getContext('2d');g.fillStyle='#000';g.beginPath();g.rect(0,0,W,H);g.rect(SX,SY,SW,SH);g.fill('evenodd');for(const p of pecas)g.drawImage(p,0,0);
 g.globalCompositeOperation='source-in';g.fillStyle='#020a18';g.fillRect(0,0,W,H);
 G.save();G.beginPath();G.rect(SX,SY,SW,SH);G.clip();G.globalAlpha=PROJ[2];G.filter='blur(.8px)';G.drawImage(c,PROJ[0],PROJ[1]);G.restore()}
// marca: letras de traço único, desenhadas à mão
function marca(){const P=new Plate(720,130,20,20,3,61),A={
 M:[62,[[4,72],[9,2]],[[9,2],[30,46]],[[30,46],[52,2]],[[52,2],[57,72]]],O:[62,[[32,2],[8,16],[4,42],[18,70],[42,68],[56,42],[50,12],[30,1]]],
 P:[48,[[8,72],[7,3]],[[7,4],[34,3],[43,20],[32,38],[8,41]]],E:[46,[[40,4],[8,4]],[[8,4],[7,70]],[[7,70],[41,69]],[[8,36],[33,35]]],
 c:[42,[[36,34],[22,26],[7,38],[6,58],[20,72],[37,64]]],o:[44,[[22,26],[7,38],[7,60],[22,72],[37,58],[36,36],[21,26]]],
 1:[30,[[4,16],[18,3]],[[18,3],[17,72]]],9:[48,[[40,20],[26,3],[8,12],[8,32],[24,40],[40,22]],[[41,18],[39,48],[26,72]]],
 8:[48,[[38,12],[22,2],[8,14],[20,33],[40,50],[34,70],[14,70],[6,54],[24,34],[38,12]]],6:[46,[[34,3],[14,24],[6,50],[16,70],[34,68],[40,50],[26,36],[8,48]]],' ':[26]};
 let x=0;for(const ch of 'MOPEco 1986'){const[w,...st]=A[ch];for(const s of st)P.ink(s.map((p,i)=>[x+p[0],p[1],i==0?9.5:i==s.length-1?7:10.5]));x+=w+9}
 P.larg=x-9;return P}
const vira=c=>{const o=mk(c.width,c.height),g=o.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return o};
// arte: [desenho, [x,y,w,h], lado do apoio (null = não encosta na telinha), margem do apoio]
// ax,ay: ponto do desenho (unidades do Plate) que cai em x,y do aparelho; k: px por unidade
const poe=(P,ax,ay,x,y,k,esp)=>{let c=P.compose(P.H<300?{reg:[2,1.5]}:{});const w=P.W*k,h=P.H*k,X=x-(ax+P.ox)*k;if(esp)c=vira(c);return[c,[esp?2*x-X-w:X,y-(ay+P.oy)*k,w,h]]};
function artes(){const T=titulo();
 if(ED)return[[...poe(T,T.meio,0,W/2,SY+SH-14,TKE),2,8],[...poe(noriObra(),0,0,OBX,SY+SH,.4),2,9],[...poe(cajuObra(),0,0,W-OBX,SY+SH,.4),2,9]];
 return[[...poe(T,T.meio,0,W/2,SY+SH-11,TKJ),2,9],[...poe(nori(),770,700,SX,1046,KN),1,12],[...poe(caju(),0,700,SX+SW,1012,KC),-1,12]]}
const TKJ=.56,TKE=.47,OBX=680,KN=.60,KC=.565;
async function monta(){
 const J=new Image;J.src=ED?CAP_editor:CAP_jogo;await J.decode();ARTE=[J];const fu=QS.get('fundo');if(fu){const c=mk(320,200),z=c.getContext('2d');z.fillStyle=fu;z.fillRect(0,0,320,200);ARTE=[c]} // ?fundo=black ou white: para extrair a camada que fica sobre a telinha

 metal();materia();
 [[PF,PF,.42],[W-PF,PF,1.18],[PF,H-PF,.86],[W-PF,H-PF,.12]].forEach(p=>parafuso(...p));
 METALNU=mk(W,H);METALNU.getContext('2d').drawImage(cv,0,0);faixa();
 for(const id in LUGAR)contatoLuz(id,id===ACESO&&NIV);roda();
 simbolos();if(ED)monteEditor();iluminaCorpo();if(ED)poeVisor();telinha();
 const L=artes(),ap=L.filter(a=>a[2]).map(([c,p,l,m])=>apoio(c,p,l,m));projeta(ap);window._vidro=G.getImageData(SX,SY,SW,SH);ap.forEach(a=>G.drawImage(a,0,0));
 window._apoios=ap;L.forEach(([c,p])=>imprime(c,...p,1,true));
 const M=marca(),k=.3,mw=M.larg*k,m=M.compose({under:0,reg:[0,0]});G.globalAlpha=.8;imprime(m,W-MR*D-mw-20*k,H-MB*D-72*k-20*k,720*k,130*k,.3);G.globalAlpha=1;
 poeVidro();if(ACESO)acende(ACESO,NIV);
 document.title='pronto'}
const CH=9,PF=42;let MARCA=+(new URLSearchParams(location.search).get('marca')??.3);const MR=30,MB=8.5;
monta();
