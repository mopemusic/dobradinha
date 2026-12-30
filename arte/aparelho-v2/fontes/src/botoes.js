// Botões como peças: cada um é um relevo de verdade (altura em px) iluminado por uma janela no alto à esquerda.
// A sombra é calculada percorrendo o relevo na direção da luz; nada aqui é contorno nem degradê pintado.
const s2l=v=>Math.pow(v/255,2.2),l2s=v=>255*Math.pow(Math.max(0,Math.min(1,v)),1/2.2),cor=(...c)=>c.map(s2l);
const suave=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const quina=(e,q)=>e>=q?0:q-Math.sqrt(Math.max(0,q*q-(q-Math.max(0,e))**2)); // queda de uma borda arredondada de raio q
// mats: 0 metal do corpo, 1 peça, 2 fundo do vão, 3 arruela, 4 pingo de cor
const OPCOES={
 A:{nome:'Borracha',alt:16.2,cor:cor(60,56,53),undo:cor(76,31,31),brilho:[.040,11],grao:.06,manchas:.05,
  rel(x,y){const d=Math.hypot(x-.9,y-1),D=Math.hypot(x,y),R=42.3,H=43.9;if(d<R){const e=R-d;return[4.6-quina(e,8)-6*(1-suave(0,1,d/(R-5))),1]}
   if(D<H)return[-9,2];return[D<H+2?-(H+2-D):0,0]}},
 B:{nome:'Pílula',alt:11.4,cor:cor(56,53,51),undo:cor(74,31,31),brilho:[.048,12],grao:.045,manchas:.05,
  rel(x,y){const a=24,c=(X,Y)=>Math.hypot(Math.max(0,Math.abs(X)-a),Y),d=c(x-.7,y-.8),D=c(x,y),R=24,H=25.2,W=30;if(d<R)return[5.4-quina(R-d,19)*.72,1];
   if(D<H)return[-10,2];if(D<W+2)return[-2.4+2.4*suave(W-2,W+2,D),0];return[0,0]}},
 C:{nome:'Metal torneado',alt:17.2,torneado:true,cor:cor(176,174,169),undo:cor(176,174,169),pingo:cor(122,44,34),brilho:[0,1],grao:0,manchas:0,
  rel(x,y,u){const d=Math.hypot(x-.9,y-1),D=Math.hypot(x,y),R=41,H=42.9;if(u&&d<5.2)return[1.6-suave(5.2,4,d)*1.3,d<4.8?4:1];if(d<R){const e=R-d;return[2.6-(e<2.6?2.6-e:0)-.9*(1-suave(0,1,d/(R-3))),1]}
   if(D<H)return[-7,2];return[D<H+2?-(H+2-D):0,0]}},
 D:{nome:'Plástico fosco',alt:17.4,cor:cor(58,58,60),undo:cor(94,40,31),brilho:[.085,20],grao:.022,manchas:.03,
  rel(x,y){const d=Math.hypot(x-.8,y-.9),D=Math.hypot(x,y),R=39,H=40.2,W=46.5;if(d<R){const e=R-d;return[4.4-(e<5?(5-e)*.62+.25*suave(1.2,0,e):0)-.9*(d/R)**2,1]}
   if(D<H)return[-10,2];if(D<W)return[-2.6,3];return[D<W+1.8?-(W+1.8-D)*1.44:0,0]}}};
const LUZ3=(()=>{const v=[-.50,-.60,.66],l=Math.hypot(...v);return v.map(a=>a/l)})();
function peca(base,bw,bh,ox,oy,op,undo,zoom=1){ // base: ImageData do metal embaixo; ox,oy: centro da peça nela
 const O=OPCOES[op],K=zoom>1?2:4,S=K*zoom,P=62,N=2*P*S,h=new Float32Array(N*N),m=new Uint8Array(N*N),n1=grain(ox%97+5),n2=grain(oy%89+9),r=rng(ox*3+oy);
 const G1=(x,y)=>n1(x*1.1+70,y*1.1+70)*.6+n2(x*2.3+70,y*2.3+70)*.5;
 for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){const x=(i+.5)/S-P,y=(j+.5)/S-P,q=O.rel(x,y,undo);h[k]=q[0];m[k]=q[1]}
 // oclusão: quanto a vizinhança é mais alta
 const caixa=(a,R)=>{const b=new Float32Array(N*N),c=new Float32Array(N*N);for(let j=0;j<N;j++){let s=0;for(let i=-R;i<=R;i++)s+=a[j*N+Math.max(0,i)];for(let i=0;i<N;i++){b[j*N+i]=s/(2*R+1);s+=a[j*N+Math.min(N-1,i+R+1)]-a[j*N+Math.max(0,i-R)]}}
  for(let i=0;i<N;i++){let s=0;for(let j=-R;j<=R;j++)s+=b[Math.max(0,j)*N+i];for(let j=0;j<N;j++){c[j*N+i]=s/(2*R+1);s+=b[Math.min(N-1,j+R+1)*N+i]-b[Math.max(0,j-R)*N+i]}}return c};
 const b1=caixa(caixa(h,2*S),2*S),b2=caixa(caixa(h,5*S),5*S);
 // amostras da janela de luz
 const Ls=[];for(let t=0;t<18;t++){const a=t*2.4,q=Math.sqrt((t+.5)/18)*.34;const v=[LUZ3[0]+Math.cos(a)*q,LUZ3[1]+Math.sin(a)*q,LUZ3[2]];Ls.push([v[0]/v[2],v[1]/v[2]])}
 let topo=-99;for(const v of h)if(v>topo)topo=v;const dt=.55;
 const acum=new Float32Array(4*(2*P*zoom)**2*2),M=2*P*zoom,ac=new Float32Array(M*M*6);
 for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i,z=h[k],mt=m[k],x=(i+.5)/S-P,y=(j+.5)/S-P;
  let nx=-(h[k+1]-h[k-1])*S/2,ny=-(h[k+N]-h[k-N])*S/2;const mx=5;nx=Math.max(-mx,Math.min(mx,nx));ny=Math.max(-mx,Math.min(mx,ny));
  if(mt===1&&O.grao){const g=G1(x,y);nx-=(G1(x+.4,y)-g)*O.grao/.4;ny-=(G1(x,y+.4)-g)*O.grao/.4}
  const nl=Math.hypot(nx,ny,1);nx/=nl;ny/=nl;const nz=1/nl;
  let vis=0;for(const[lx,ly]of Ls){let ok=1;for(let t=dt*(.6+.4*((i*7+j*3)%5)/5);z+t<topo;t+=dt){const I=Math.round(i+lx*t*S),J=Math.round(j+ly*t*S);if(I<0||J<0||I>=N||J>=N)break;if(h[J*N+I]>z+t+.05){ok=0;break}}vis+=ok}vis/=Ls.length;
  const ao=Math.exp(-Math.max(0,b1[k]-z)*.20-Math.max(0,b2[k]-z)*.12),nd=Math.max(0,nx*LUZ3[0]+ny*LUZ3[1]+nz*LUZ3[2]),lam=nd/LUZ3[2],amb=1-.30*(nx*.64+ny*.77);
  const perto=1-.15*(x*.64+y*.77)/42,hv=[LUZ3[0]-x/95,LUZ3[1]-y/95,LUZ3[2]+1],hl=Math.hypot(...hv),nh=Math.max(0,(nx*hv[0]+ny*hv[1]+nz*hv[2])/hl);
  const o=(Math.floor(j/K)*M+Math.floor(i/K))*6;
  const metal=ao*(.36*amb+.64*vis*Math.pow(lam,1.25));
  if(mt===0){ac[o+3]+=metal;continue}
  if(mt===3){const d=Math.hypot(x,y),t1=(-y*LUZ3[0]+x*LUZ3[1])/d/.78;ac[o+3]+=metal*(.62+.30*Math.exp(-t1*t1/.10)+.05*Math.sin(d*9));continue}
  let c=undo?O.undo:O.cor,sp=0,f;
  if(mt===2){c=[.012,.012,.013];f=.5*ao*amb+vis*nd}
  else if(mt===4){c=O.pingo;f=.42*ao*amb+1.0*vis*nd;sp=.03*vis*Math.pow(nh,14)}
  else if(O.torneado){const X=x-.9,Y=y-1,d=Math.hypot(X,Y)||1;
   if(d>38.4)f=metal*1.05;else{const a=(-Y*LUZ3[0]+X*LUZ3[1])/d/.78,b=(-Y*.86+X*-.5)/d,e=(-Y*.28+X*.96)/d,w=.11+.6*Math.exp(-d/4);
    const sulco=1+.05*Math.sin(d*7.4+n1(d*1.7,3)*2)+.085*n2(d*2.3+9,7+a*1.5);f=ao*(.42+.62*(.35+.65*vis)*Math.exp(-a*a/w)+.13*Math.exp(-b*b/(w*.7))+.08*Math.exp(-e*e/(w*.5)))*sulco*lam**.8}}
  else{const mv=1+O.manchas*(n1(x*.13+20,y*.13+20)+.6*n2(x*.6+30,y*.6+30));f=(.32*ao*amb+1.18*vis*LUZ3[2]*Math.pow(lam,1.45))*mv*perto;
   sp=O.brilho[0]*(.25+.75*vis)*Math.pow(nh,O.brilho[1])*ao+.010*ao*Math.max(0,1-1.4*(nx*.64+ny*.77))}
  ac[o]+=c[0]*f+sp;ac[o+1]+=c[1]*f+sp;ac[o+2]+=c[2]*f+sp*1.02}
 const D8=base.data,X0=Math.round(ox)-P*zoom,Y0=Math.round(oy)-P*zoom,q=K*K;
 for(let j=1;j<M-1;j++)for(let i=1;i<M-1;i++){const o=(j*M+i)*6,X=X0+i,Y=Y0+j;if(X<0||Y<0||X>=bw||Y>=bh)continue;const k=(Y*bw+X)*4,ra=ac[o+3]/q,t=(r()-.5)*1.2;
  for(let c=0;c<3;c++)D8[k+c]=l2s(s2l(D8[k+c])*ra+ac[o+c]/q)+t}}
function botaoReal(cx,cy,undo){const im=G.getImageData(0,0,W,H);peca(im,W,H,cx,cy,OP,undo);G.putImageData(im,0,0)}
