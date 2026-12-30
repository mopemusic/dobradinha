// Teclado de peças: teclas baixas de contato, a mesma peça dos botões redondos em versão quadrada (aro polido, vão com isolante, placa escovada).
const QS0=new URLSearchParams(location.search);
const TC={lado:135,r:18,colar:3,aro:9,vao:12}; // px; 45 dp por tecla
const sdR=(x,y,a,b,r)=>{const u=Math.abs(x)-a+r,v=Math.abs(y)-b+r;return r-Math.hypot(Math.max(u,0),Math.max(v,0))-Math.min(Math.max(u,v),0)}; // >0 dentro
function tecla(im,X0,Y0,w,h,aceso){const K=3,B=5,NX=(w+2*B)*K,NY=(h+2*B)*K,H=new Float32Array(NX*NY),M=new Uint8Array(NX*NY),E=new Float32Array(NX*NY),F=aceso?1:0,r=rng(X0*3+Y0),D8=im.data;
 for(let j=0,k=0;j<NY;j++)for(let i=0;i<NX;i++,k++){const x=(i+.5)/K-B-w/2,y=(j+.5)/K-B-h/2,e=sdR(x,y,w/2,h/2,TC.r);let z=0,m=0,g=0;
  if(e>0&&e<TC.colar){m=5;z=-.7-quina(Math.min(e,TC.colar-e),1.3)}
  else if(e>=TC.colar&&e<TC.aro){m=7;const w0=TC.aro-TC.colar,u=e-TC.colar;z=.5-Math.max(0,.62*(w0-u)-.4)*.42;g=TC.aro-e}
  else if(e>=TC.aro){const p=sdR(x-.6,y-.8,w/2-TC.vao,h/2-TC.vao,TC.r-8);if(p>0){m=6;g=p;z=.95-(p<1.6?(1.6-p)*.9:0)}else{m=2;z=-3.2;g=-p/(TC.vao-TC.aro)}}
  else if(e>-1.8)z=-(e+1.8)*1.05;
  H[k]=z;M[k]=m;E[k]=g}
 const Ls=[];for(let t=0;t<12;t++){const a=t*2.4,q=Math.sqrt((t+.5)/12)*.34;Ls.push([(LUZ3[0]+Math.cos(a)*q)/LUZ3[2],(LUZ3[1]+Math.sin(a)*q)/LUZ3[2]])}
 for(let Y=0;Y<h+2*B;Y++)for(let X=0;X<w+2*B;X++){const px=X0-B+X,py=Y0-B+Y;if(px<0||py<0||px>=W||py>=H1)continue;let ra=0,A=[0,0,0];
  for(let b=0;b<K;b++)for(let a=0;a<K;a++){const i=X*K+a,j=Y*K+b;if(i<1||j<1||i>=NX-1||j>=NY-1){ra+=1;continue}const k=j*NX+i,z=H[k],mt=M[k];
   let nx=-(H[k+1]-H[k-1])*K/2,ny=-(H[k+NX]-H[k-NX])*K/2;nx=Math.max(-4,Math.min(4,nx));ny=Math.max(-4,Math.min(4,ny));const nl=Math.hypot(nx,ny,1);nx/=nl;ny/=nl;const nz=1/nl;
   let vis=0;if(z>.94)vis=1;else{for(const[lx,ly]of Ls){let ok=1;for(let t=.35;z+t<1;t+=.45){const I=Math.round(i+lx*t*K),J=Math.round(j+ly*t*K);if(I<0||J<0||I>=NX||J>=NY)break;if(H[J*NX+I]>z+t+.05){ok=0;break}}vis+=ok}vis/=Ls.length}
   const nd=Math.max(0,nx*LUZ3[0]+ny*LUZ3[1]+nz*LUZ3[2]),lam=nd/LUZ3[2],amb=1-.3*(nx*.64+ny*.77),metal=.36*amb+.64*vis*Math.pow(lam,1.25);
   const add=(c,f)=>{for(let q=0;q<3;q++)A[q]+=c[q]*f},luz=f=>add(LUZTELA,f*F);
   if(mt===0)ra+=metal;
   else if(mt===6){const x=(i/K-B)/w,y=(j/K-B)/h;ra+=metal*(.70+.16*Math.exp(-(((x-y*.55)-.18)**2)/.03));luz(.5*(1-nz)+.16*Math.exp(-E[k]/3.5))} // placa: mais escura que o corpo, com um reflexo deitado
   else if(mt===7){add(OPCOES.C.cor,.34*amb+.80*(.35+.65*vis)*Math.pow(lam,1.7));luz(.34*Math.max(0,1-E[k]/5))}
   else if(mt===2){add([.011,.0105,.010],(.55*amb+vis*nd*1.3)*(F?.1:1));if(F)for(let q=0;q<3;q++)A[q]+=(LUZTELA[q]*.6+NUCLEO[q]*.4)*1.02}
   else{add(COLAR,.34*amb+(.25+.75*vis)*nd);luz(.10)}}
  const k=(py*W+px)*4,q=K*K,t=(r()-.5)*1.2;for(let c=0;c<3;c++)D8[k+c]=l2s(s2l(D8[k+c])*ra/q+A[c]/q)+t}}
const H1=1080;
// luz que escapa em volta da tecla acesa: tinge o metal, curta
function vazaTecla(im,X0,Y0,w,h){const D8=im.data;for(let y=Math.max(0,Y0-70);y<Math.min(H1,Y0+h+70);y++)for(let x=Math.max(0,X0-70);x<Math.min(W,X0+w+70);x++){const e=-sdR(x+.5-X0-w/2,y+.5-Y0-h/2,w/2,h/2,TC.r);if(e<0||e>70||x>=SX-CH&&x<SX+SW+CH&&y>=SY&&y<SY+SH)continue;
 const I=(.42/(1+(e/7)**2)+.30*Math.exp(-e/22))*(1-suave(35,70,e)),k=(y*W+x)*4,v=[0,1,2].map(c=>s2l(D8[k+c])),L=(v[0]+v[1]+v[2])/3;for(let c=0;c<3;c++)D8[k+c]=l2s(v[c]*(1-I)+I*LUZTELA[c]*L*2.1)}}
// carimbo da peça: selo azul-marinho de 20x20 quadradinhos; os pixels escuros do desenho do jogo saem vazados, como nos outros selos. 5 px por pixel
const EK=5;
function carimbo(g,l,cx,cy,luz){const n=20,o=Math.round(cx-n*EK/2),p=Math.round(cy-n*EK/2),ox=(n-l[0].length)>>1,oy=(n-l.length)>>1;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){if((x<1||x>n-2)&&(y<1||y>n-2))continue;const vaz=(l[y-oy]||'')[x-ox]==='#';if(vaz&&!luz)continue;g.fillStyle=vaz?'#c4e4ff':AZUL;g.fillRect(o+x*EK,p+y*EK,EK,EK)}}

// ---- o que há no editor. Medidas em dp
const LT=45,XE=[21,70,119],XD=XE.map(x=>x+595),YT=[142,190,242,294];
const TECLAS=[['nori',0,0],['caju',1,0],['caixa',2,0],['parede',0,1],['buraco',1,1],['rio',2,1],['botao',0,2],['placa',1,2],['chave',2,2],['saida',0,3],['portao',1,3],['tranca',2,3]].map(([n,c,l])=>({n,d:PX[n],x:XE[c],y:YT[l]}))
 .concat([['MOVE',0],['APAGA',1],['FASES',2]].map(([n,c])=>({n,d:PX[n],x:XD[c],y:YT[0]})));
// visor de ajustes: 108x72 pixels do jogo em 4x (144x96 dp), seis casas de toque
const VI={x:1847,y:YT[1]*3+15,cw:[34,34,40],ch:36,w:432,h:288};
function visor(){const c=mk(108,72),g=c.getContext('2d'),E='#051b2c',C='#8bc8fe',q=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};q(0,0,108,72,C);
 const des=(r,x,y,k,cor)=>r.forEach((l,j)=>{for(let i=0;i<l.length;i++)if(l[i]==='#')q(x+i*k,y+j*k,k,k,cor)}),txt=(s,cx,y,cor)=>{let w=-1;for(const ch of s)w+=PX.LETRAS[ch][0].length+1;let x=Math.round(cx-w/2);for(const ch of s){const l=PX.LETRAS[ch];des(l,x,y,1,cor);x+=l[0].length+1}};
 q(33,0,1,72,E);q(67,0,1,72,E);q(0,35,108,1,E);
 PX.SIMBOLOS.forEach((s,i)=>{const X=(i%2)*34,Y=(i>>1)*36;if(i===0)q(X+2,Y+2,29,31,E);des(s,X+9-(i%2?0:0),Y+10,2,i===0?C:E)});
 des(PX.portao,80,5,1,E);txt('FECHA',88,25,E);
 des(PX.placa,72,46,1,E);des(['.#.','##.','.#.','.#.','###'],94,47,3,E);
 return c}
const ESCOLHIDA=QS0.get('tecla')??'portao'; // ?tecla=nome ou ?tecla= para nenhuma
function monteEditor(){const antes=G.getImageData(0,0,W,H),t=TECLAS.find(t=>t.n===ESCOLHIDA);let on;if(t){desenhaTeclas(t);on=G.getImageData(0,0,W,H);G.putImageData(antes,0,0)}
 desenhaTeclas(null);if(t)emissao(t.x*3-70,t.y*3-70,LT*3+140,G.getImageData(0,0,W,H),on,.72)}
function desenhaTeclas(sel){for(const t of TECLAS){G.save();rr(G,t.x*3,t.y*3,LT*3,LT*3,TC.r);G.clip();G.drawImage(METALNU,0,0);G.restore()} // a faixinha passa por trás das teclas
 let im=G.getImageData(0,0,W,H);for(const t of TECLAS)tecla(im,t.x*3,t.y*3,LT*3,LT*3,t===sel);if(sel)vazaTecla(im,sel.x*3,sel.y*3,LT*3,LT*3);G.putImageData(im,0,0);
 const c=mk(W,H),g=c.getContext('2d');for(const t of TECLAS)carimbo(g,t.d,t.x*3+67,t.y*3+67,t===sel);
 // setas impressas: o de cima abre o de baixo
 g.fillStyle=AZUL;for(const x of XE){const X=x*3+67,Y=(YT[2]+LT)*3+5;g.beginPath();g.moveTo(X-11,Y);g.lineTo(X+11,Y);g.lineTo(X,Y+13);g.closePath();g.fill()}
 desbota(c,g,(x,y)=>sel&&x>=sel.x*3&&x<(sel.x+LT)*3&&y>=sel.y*3&&y<(sel.y+LT)*3);G.drawImage(c,0,0)}
// visor afundado no mesmo chanfro da telinha: aceso, desenhado depois da iluminação do corpo
function poeVisor(){const V=visor(),f=QS0.get('fundo');chanfro(VI.x,VI.y,VI.w,VI.h,6);chanfroLuz(VI.x,VI.y,VI.w,VI.h,6);G.imageSmoothingEnabled=false;G.drawImage(V,VI.x,VI.y,VI.w,VI.h);if(f){G.fillStyle=f;G.fillRect(VI.x,VI.y,VI.w,VI.h)}G.imageSmoothingEnabled=true;window._visor=G.getImageData(VI.x,VI.y,VI.w,VI.h);
 G.drawImage(sombra(VI.w,VI.h,.34),VI.x,VI.y);G.save();G.beginPath();G.rect(VI.x,VI.y,VI.w,VI.h);G.clip();G.globalAlpha=PROJ[2];G.fillStyle='#020a18';G.filter='blur(.8px)';G.beginPath();G.rect(VI.x-20,VI.y-20,VI.w+40,VI.h+40);G.rect(VI.x+5,VI.y+6,VI.w+40,VI.h+40);G.fill('evenodd');G.restore()}
