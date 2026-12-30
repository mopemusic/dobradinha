// Contato elétrico: miolo torneado separado de um aro por um vão redondo com isolante no fundo. Onde o dedo pousa, encosta nos dois e fecha o circuito.
OPCOES.E={nome:'Contato',alt:17.2};
const RP=38.2,RC=39.3,RF=42.2; // placa, começo e fim do colar isolante, largura do corte (px)
// miolo: raio; aro: raio de dentro; acab: 'polido' (meia-cana) ou 'escovado' (como o corpo). O miolo assenta um fio fora do centro
const PROPS={A:{miolo:24,aro:27,acab:'escovado'},B:{miolo:28,aro:30.8,acab:'escovado'},C:{miolo:28,aro:30.8,acab:'polido'},D:{miolo:30.6,aro:33,acab:'polido'},E:{miolo:30,aro:32.8,acab:'chanfro'}};
let PR=PROPS.D;const DX=.7,DY=.85;
// devolve [distância para dentro da peça, lado (1 miolo, 0 aro, -1 vão), posição no vão: 0 encostado no miolo, 1 no aro]
function corteEm(x,y){const a=PR.miolo-Math.hypot(x-DX,y-DY),b=Math.hypot(x,y)-PR.aro;return a>0?[a,1,0]:b>0?[b,0,1]:[0,-1,a/(a+b-1e-6)]}
const LUZTELA=cor(0x8b,0xc8,0xfe),NUCLEO=cor(222,242,255);
// giro do reflexo em cada botão e metade: cada placa assenta com uma inclinação mínima própria
const ASSENTO={volta:[-.20,.10,.02],pausa:[.30,.42,.02],fala:[.02,-.38,.02],refaz:[.14,-.22,.02],testa:[.30,.42,.02],menu:[.02,-.38,.02]};
function contato(base,bw,bh,ox,oy,id,aceso,zoom=1){
 const K=zoom>=3?2:4,S=K*zoom,P=48,N=2*P*S,M=2*P*zoom,h=new Float32Array(N*N),m=new Uint8Array(N*N),la=new Uint8Array(N*N),dg=new Float32Array(N*N),A=ASSENTO[id],undo=id==='volta',n1=grain(id.length*7+3),n2=grain(id.length*11+5),r=rng(ox*3+oy);
 for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){const x=(i+.5)/S-P,y=(j+.5)/S-P,d=Math.hypot(x,y);let H=0,mt=0;
  if(d<RC){const[g,l,q]=corteEm(x,y);
   if(d>RP||l<0){mt=2;H=-3.2;dg[k]=d>RP?-1:q}
   else if(l){mt=1;la[k]=1;dg[k]=g;H=.95-(g<1.4?(1.4-g)*.8:0)}
   else{mt=PR.acab==='escovado'?6:7;const e=Math.min(g,RP-d),w=RP-PR.aro,u=(d-(RP+PR.aro)/2)/(w/2);dg[k]=g;H=PR.acab==='polido'?.55-.85*u*u:PR.acab==='chanfro'?.5-Math.max(0,.62*(w-(RP-d))-.4)*.55:.35-(e<1.1?(1.1-e)*.9:0)}}
  else if(d<RF){mt=5;const e=Math.min(d-RC,RF-d);H=-.7-quina(e,1.3)}else if(d<RF+1.8)H=-(RF+1.8-d)*1.05;
  h[k]=H;m[k]=mt}
 const Ls=[];for(let t=0;t<16;t++){const a=t*2.4,q=Math.sqrt((t+.5)/16)*.34;Ls.push([(LUZ3[0]+Math.cos(a)*q)/LUZ3[2],(LUZ3[1]+Math.sin(a)*q)/LUZ3[2]])}
 const ac=new Float32Array(M*M*4),fi=Math.atan2(LUZ3[1],LUZ3[0]);
 for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i,z=h[k],mt=m[k],x=(i+.5)/S-P,y=(j+.5)/S-P,d=Math.hypot(x,y)||1;
  let nx=-(h[k+1]-h[k-1])*S/2,ny=-(h[k+N]-h[k-N])*S/2;nx=Math.max(-4,Math.min(4,nx));ny=Math.max(-4,Math.min(4,ny));const nl=Math.hypot(nx,ny,1);nx/=nl;ny/=nl;const nz=1/nl;
  let vis=0;if(z>.94)vis=1;else{for(const[lx,ly]of Ls){let ok=1;for(let t=.35;z+t<1;t+=.45){const I=Math.round(i+lx*t*S),J=Math.round(j+ly*t*S);if(I<0||J<0||I>=N||J>=N)break;if(h[J*N+I]>z+t+.05){ok=0;break}}vis+=ok}vis/=Ls.length}
  const o=(Math.floor(j/K)*M+Math.floor(i/K))*4,nd=Math.max(0,nx*LUZ3[0]+ny*LUZ3[1]+nz*LUZ3[2]),lam=nd/LUZ3[2],amb=1-.3*(nx*.64+ny*.77),metal=.36*amb+.64*vis*Math.pow(lam,1.25);
  if(mt===0){ac[o+3]+=metal;continue}
  const F=NIVEL[aceso]?.f||0; // força da luz
  if(mt===6){ac[o+3]+=metal*.90;if(F){const l=F*(.55*(1-nz)*(dg[k]<2?1:.3)+.12*Math.exp(-dg[k]/3));for(let c=0;c<3;c++)ac[o+c]+=LUZTELA[c]*l}continue}
  let c,f,R=0,Gc=0,B=0;
  if(mt===1){const lado=la[k],f0=fi+A[lado],cx=Math.cos(f0),cy=Math.sin(f0),a=(-y*cx+x*cy)/d,b=(-y*Math.cos(f0+1.25)+x*Math.sin(f0+1.25))/d,w=.13+.6*Math.exp(-d/4);
   const s=1+.05*Math.sin(d*7.4+n1(d*1.7,3)*2)+.09*n2(d*2.3+9,7+lado*9+a);
   f=(.44+.62*Math.exp(-a*a/w)+.11*Math.exp(-b*b/(w*.6)))*s*(lado?1+A[2]:1-A[2])*(.30*amb+.70*(.3+.7*vis)*Math.pow(lam,1.1));c=OPCOES.C.cor;
   if(aceso){const e=dg[k],l=F*(.95*(1-nz)+.24*Math.exp(-e/3.2)+.05)*s; // quina virada para o vão
    R+=LUZTELA[0]*l;Gc+=LUZTELA[1]*l;B+=LUZTELA[2]*l}}
  else if(mt===7){const la2=Math.pow(lam,1.7);c=OPCOES.C.cor;f=(.34*amb+.80*(.35+.65*vis)*la2)*(1+.03*n2(d*4+3,Math.atan2(y,x)*9));
   if(aceso){const l=F*(.50*Math.max(0,-(nx*x+ny*y)/d)+.16*Math.exp(-dg[k]/2.4)+.04);R+=LUZTELA[0]*l;Gc+=LUZTELA[1]*l;B+=LUZTELA[2]*l}}
  else if(mt===2){const v0=undo&&d<RP;c=v0?ISOLV:[.011,.0105,.010];f=(.55*amb+vis*nd*1.3)*(aceso?(v0?1.9:.12):1);
   if(aceso){ // o isolante deixa passar luz; no desfazer ela sai rente ao miolo e o resto do isolante segue vermelho
    const q=dg[k],fundo=.84+.16*n1(x*.09+40,y*.09+40),p=d>RP?.42:v0?1-suave(.16,.42,q):1-.45*suave(.6,1,q),n=d>RP?0:(v0?.30:.46)*F*p,v=p*fundo*(.35+.75*F);
    f*=1-.92*p;R+=(LUZTELA[0]*(1-n)+NUCLEO[0]*n)*v;Gc+=(LUZTELA[1]*(1-n)+NUCLEO[1]*n)*v;B+=(LUZTELA[2]*(1-n)+NUCLEO[2]*n)*v}}
  else{c=COLAR;f=.34*amb+1.0*(.25+.75*vis)*nd;if(aceso){const l=.10+.5*Math.max(0,-(nx*x+ny*y)/d);R+=LUZTELA[0]*l*.7*F;Gc+=LUZTELA[1]*l*.7*F;B+=LUZTELA[2]*l*.7*F}}
  const tz=0; // sob a luz azul o metal perde o tom quente
  ac[o]+=c[0]*f*(1-.30*tz)+R;ac[o+1]+=c[1]*f*(1-.08*tz)+Gc;ac[o+2]+=c[2]*f*(1+.42*tz)+B}
 const D8=base.data,X0=Math.round(ox)-P*zoom,Y0=Math.round(oy)-P*zoom,q=K*K;
 for(let j=1;j<M-1;j++)for(let i=1;i<M-1;i++){const X=X0+i,Y=Y0+j;if(X<0||Y<0||X>=bw||Y>=bh||Math.hypot((i+.5)/zoom-P,(j+.5)/zoom-P)>RF+3.2)continue;const o=(j*M+i)*4,k=(Y*bw+X)*4,ra=ac[o+3]/q,t=(r()-.5)*1.2;
  for(let c=0;c<3;c++)D8[k+c]=l2s(s2l(D8[k+c])*ra+ac[o+c]/q)+t}}
const COLAR=cor(80,79,76),ISOLV=cor(150,34,26);
// dois momentos: pulso (o instante do toque) e mantido (enquanto o dedo fica)
const NIVEL={pulso:{f:1,perto:.75,longe:1.9,L:112,alc:390},mantido:{f:.55,perto:.30,longe:.50,L:74,alc:270}};
// luz que vaza: rasante, sai do colar. Tinge o metal até a cor da telinha em vez de somar até o branco; cada risco mantém seu contraste
function vaza(base,bw,bh,ox,oy,nivel,zoom=1,livre=()=>true){const D8=base.data,V=NIVEL[nivel],R=V.alc*zoom;let med=0,n=0;
 for(let a=0;a<360;a++)for(const d of[50,58,66]){const X=Math.round(ox+Math.cos(a)*d*zoom),Y=Math.round(oy+Math.sin(a)*d*zoom);if(X<0||Y<0||X>=bw||Y>=bh)continue;const k=(Y*bw+X)*4;med+=(s2l(D8[k])+s2l(D8[k+1])+s2l(D8[k+2]))/3;n++}med/=n;
 for(let Y=Math.max(0,Math.ceil(oy-R));Y<Math.min(bh,oy+R);Y++)for(let X=Math.max(0,Math.ceil(ox-R));X<Math.min(bw,ox+R);X++){const x=(X+.5-ox)/zoom,y=(Y+.5-oy)/zoom,d=Math.hypot(x,y);if(d>V.alc||!livre(X,Y))continue;
  const k=(Y*bw+X)*4;
  if(d<=RF){const[e,l]=corteEm(x,y),b=l<0?0:V.f*(.05*Math.exp(-e/4)+.012)*.7;for(let c=0;c<3;c++)D8[k+c]=l2s(s2l(D8[k+c])+LUZTELA[c]*b);continue}
  const s=d-RF,v=[s2l(D8[k]),s2l(D8[k+1]),s2l(D8[k+2])],lum=(v[0]+v[1]+v[2])/3/med,fim=1-suave(V.alc*.5,V.alc,d),I=(V.perto/(1+(s/9)**2)+V.longe*Math.exp(-s/V.L))*fim;
  const m=(1-Math.exp(-I*1.25))*(.30+.70*suave(.2,.9,lum))*(1-.75*suave(.35,.8,1-Math.min(...v)/Math.max(...v))),tx=Math.pow(Math.min(1.5,lum),1.35)*(1.02+.10*V.f*Math.exp(-s/30));
  const o=v.map((u,c)=>u+LZ.pulso*m*LUZTELA[c]*Math.min(1.35,tx)),l=o[0]*.2126+o[1]*.7152+o[2]*.0722,t=l>.34?(.34+(l-.34)*.28)/l:1; // a luz soma ao metal escuro, sem alcançar a telinha
  for(let c=0;c<3;c++)D8[k+c]=l2s(o[c]*t)}}
const LUGAR=location.hash.startsWith('#editor')?{volta:[133,153],refaz:[277,312],testa:[2207,153],menu:[2063,312]}:{volta:[133,153],pausa:[2207,153],fala:[2063,312]};
function poeContato(id,aceso){const im=G.getImageData(0,0,W,H);contato(im,W,H,...LUGAR[id],id,aceso);G.putImageData(im,0,0)}
function acende(id,nivel){const im=G.getImageData(0,0,W,H);vaza(im,W,H,...LUGAR[id],nivel,1,(x,y)=>!(x>=SX&&x<SX+SW&&y>=SY&&y<SY+SH));G.putImageData(im,0,0)}
