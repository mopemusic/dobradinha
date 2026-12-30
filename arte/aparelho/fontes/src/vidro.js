// Indicador da conexão: janela de vidro fumê que dobra sobre a borda de cima do aparelho, com duas lâmpadas âmbar atrás.
// Esquerda: você. Direita: a outra pessoa. ?sinal=apagado|procurando|conectados
const QS=new URLSearchParams(location.search);
const VIDROS={A:{nome:'quase quadrado',w:28,h:25,lamp:6.2,meia:1.2,raio:2.9},B:{nome:'2 por 1',w:42,h:21,lamp:8.8,meia:2.4,raio:3.1},C:{nome:'deitado',w:58,h:17,lamp:11.5,meia:3.6,raio:2.8},D:{nome:'régua',w:84,h:13,lamp:17,meia:5,raio:2.4}}; // dp
const VI_PADRAO='B',DOBRA=8,LAMP=[[1,.40,.050],[1,.55,.14]]; // dobra em px; âmbar: halo e miolo, em luz linear
const SINAL={apagado:[0,0],procurando:[1,0],conectados:[1,1]};
// luz do chanfro do metal na borda de cima: some antes dos cantos arredondados
const chanfroTopo=x=>suave(70,330,Math.min(x,W-x));
function vidro(base,bw,bh,ox,oy,z,V,sinal){ // base: ImageData; (ox,oy): ponto do aparelho no canto da imagem; z: ampliação
 const D8=base.data,K=z>1?3:4,cx=W/2,a=V.w*D/2,b=V.h*D,r=11,FO=1.3,n1=grain(83),rn=rng(19);
 const dentro=(x,y)=>{const u=Math.abs(x-cx)-a+r,v=y-b+r;return r-Math.hypot(Math.max(u,0),Math.max(v,0))-Math.min(Math.max(u,v),0)}; // >0 dentro; em cima é aberto, o vidro dá a volta
 for(let Y=0;Y<bh;Y++)for(let X=0;X<bw;X++){const px=ox+(X+.5)/z,py=oy+(Y+.5)/z;if(py>b+46&&py>DOBRA+3)continue;const longe=Math.abs(px-cx)>a+46;if(longe&&py>DOBRA+3)continue;
  const k=(Y*bw+X)*4,m=[s2l(D8[k]),s2l(D8[k+1]),s2l(D8[k+2])],o=[0,0,0];
  for(let j=0;j<K;j++)for(let i=0;i<K;i++){const x=ox+(X+(i+.5)/K)/z,y=oy+(Y+(j+.5)/K)/z,e=longe?-99:dentro(x,y),c=chanfroTopo(x);
   // o metal: chanfro virado para o alto pega a luz; a quina de baixo tem um fio mais claro
   const fio=Math.exp(-(((y-DOBRA)/.9)**2)),mt=1+.45*(c*(y<DOBRA?.30-.012*y:0)+c*fio*.22);
   if(e<=0){let f=mt;
    if(e>-3&&!longe){ // quina do recorte: escura do lado da luz, clara do lado oposto
     const u=x-cx,v=y-(b-r),lado=Math.abs(u)>a-r&&v>0?[Math.sign(u)*(Math.abs(u)-a+r),v]:v>0&&b-y<a-Math.abs(u)+3?[0,1]:[Math.sign(u),0],q=Math.hypot(...lado),s=(lado[0]*.64+lado[1]*.77)/q,p=1-suave(0,1.9,-e);f*=1+p*(s>0?.2*s:.55*s)}
    let g=0;for(let l=0;l<2;l++)if(sinal[l]){const d=Math.hypot(x-cx-(l?1:-1)*V.lamp*D,y-b*.54);g+=sinal[l]*Math.exp(-Math.max(0,-e)/9)*Math.exp(-((d/(b*.85))**2))*.15}
    for(let q=0;q<3;q++)o[q]+=m[q]*f*(1-g)+g*LAMP[0][q]*(m[1]/.55)*.9;continue}
   if(e<FO){ // vão: fundo no alto à esquerda, quase nada do outro lado
    const s=Math.max(0,Math.min(1,((x-cx)/a+1)*.5*.5+.5*suave(b-r,b,y))),l=.004+.10*s;for(let q=0;q<3;q++)o[q]+=.003+m[q]*l;continue}
   const t=(x-cx)/a,yb=y/b;
   // vidro: preto fumê com um resto de fundo, reflexo largo em diagonal e a beira polida
   let R=.0105+.004*(1-yb),beira=Math.exp(-(e-FO)/1.3);
   R+=.030*suave(.30,-.62,t+yb*.75)*(1-.55*yb)+.010*Math.exp(-(((t+yb*.75)-.62)**2)/.006);
   R+=beira*(y>b-6||x-cx>a-6?.012:.045);
   R*=.25+LZ.amb;const C=[R*.97,R,R*1.05];
   // lâmpadas atrás do vidro: difusor leitoso; apagadas, só um contorno no escuro
   for(let l=0;l<2;l++){const dx=x-cx-(l?1:-1)*V.lamp*D,dy=y-b*.54,d=Math.hypot(Math.max(0,Math.abs(dx)-V.meia*D),Math.max(0,Math.abs(dy)-.25*D)),rr=V.raio*D,on=sinal[l];
    const bojo=suave(rr*1.02+1.6,rr*1.02-1.6,d);const ap=bojo*(.0050+.006*suave(.2,-1,(dx*.64+dy*.77)/rr));C[0]+=ap*1.08;C[1]+=ap;C[2]+=ap*.9;
    if(on){const mi=on*suave(rr*1.3,0,d)*(.72+.28*Math.exp(-((dx/(V.meia*D+rr*.6))**2)*1.4))*(1+.05*n1(x*.3,y*.3)),h=on*(.15*Math.exp(-d/(rr*.85))+.030*Math.exp(-d/(rr*2.6)));
     for(let q=0;q<3;q++)C[q]+=mi*(.30*LAMP[0][q]+.30*suave(rr*.9,0,d)*(.55+.45*Math.exp(-((dx/(V.meia*D+rr))**2)*1.6))*LAMP[1][q])+h*LAMP[0][q]}}
   if(y<DOBRA){ // a parte que dobra: vira para o alto, reflete mais, e a luz de dentro chega enviesada
    const f=.055+.060*Math.exp(-(((t+.42)/.42)**2))+.012*(1-y/DOBRA);for(let q=0;q<3;q++)C[q]=C[q]*.55+LZ.amb*f*[.94,.98,1.04][q]}
   const br=Math.exp(-(((y-DOBRA)/.75)**2))*(.05+.26*Math.exp(-(((t+.40)/.34)**2)));for(let q=0;q<3;q++)o[q]+=C[q]+br*LZ.amb}
  const q2=K*K,g=(rn()-.5)*1.1;for(let q=0;q<3;q++)D8[k+q]=l2s(o[q]/q2)+g}}
let SEMVIDRO;
function poeVidro(){SEMVIDRO=mk(W,H);SEMVIDRO.getContext('2d').drawImage(cv,0,0);const im=G.getImageData(0,0,W,SY-CH);vidro(im,W,SY-CH,0,0,1,VIDROS[QS.get('vidro')||VI_PADRAO],SINAL[QS.get('sinal')||(ED?'apagado':'conectados')]);G.putImageData(im,0,0)}
// para o estudo: a mesma conta ampliada
function ampliaVidro(v,sinal,z,x,y,w,h){const c=mk(w,h),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(SEMVIDRO,x,y,w/z,h/z,0,0,w,h);const im=g.getImageData(0,0,w,h);vidro(im,w,h,x,y,z,VIDROS[v],SINAL[sinal]);g.putImageData(im,0,0);return c.toDataURL()}
