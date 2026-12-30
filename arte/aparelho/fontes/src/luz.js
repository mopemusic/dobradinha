// Iluminação do corpo: alumínio ao anoitecer. Cada pixel do corpo é tratado como refletância e iluminado por duas fontes:
// a luz ambiente (do alto à esquerda) e a telinha acesa, que cai com a distância. ?luz=0 a 1 muda só a luz da telinha.
const LZ={amb:.25,tela:.235,longe:.088,risco:.018,tinta:1.7,pulso:1.05,chanfro:.27};
const LUZ=+(new URLSearchParams(location.search).get('luz')??1);
let ILUMINADO=false; // depois que o corpo foi iluminado, cada arte se ilumina ao ser impressa
const L1=v=>Math.pow(v/255,2.2),TAB=Float32Array.from({length:256},(_,i)=>L1(i)),VOLTAR=v=>v<=0?0:v>=1?255:255*Math.pow(v,1/2.2);
const TELA=[L1(0x8b),L1(0xc8),L1(0xfe)];
const foraDaTela=(x,y)=>Math.hypot(Math.max(SX-x,0,x-SX-SW),Math.max(SY-y,0,y-SY-SH));
// quanto da telinha chega ao ponto: um pé curto junto da borda e uma cauda larga, que morre antes do canto do aparelho
const pe=(d,f,l)=>LZ.tela*Math.exp(-d/f)+LZ.longe/(1+(d/l)**2);
const daTela=(x,y)=>{let g=pe(Math.max(0,foraDaTela(x,y)-CH),34,150);if(ED){const d=Math.hypot(Math.max(VI.x-x,0,x-VI.x-VI.w),Math.max(VI.y-y,0,y-VI.y-VI.h));g+=.8*pe(Math.max(0,d-6),22,60)} // o visor do editor é uma segunda telinha, menor
 return g*LUZ};
const ambiente=(x,y)=>LZ.amb*(1.06-.08*x/W-.09*y/H);
// o risco ganha contraste para continuar vivo no escuro; e o degradê do metal, que caía à metade no lado direito, cai mais devagar
function materia(){const im=G.getImageData(0,0,W,H),d=im.data;for(let i=0,k=0;i<d.length;i+=4,k++){const x=k%W/W,y=(k/W|0)/H,f=(1+.72*Math.pow(Math.max(0,Math.min(1,(x*.8+y*.25-.34)/.66)),1.25))*Math.max(.3,1+GR[k]*LZ.risco);for(let q=0;q<3;q++)d[i+q]=VOLTAR(TAB[d[i+q]]*f)}G.putImageData(im,0,0)}
// tinta UV reflete melhor que o metal fosco: cor viva ganha mais, branco vira cinza-claro neutro e frio, tinta escura fica como está
const passo=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function tinta(v,arte){const M=Math.max(...v),m=Math.min(...v),sat=M?(M-m)/M:0,claro=passo(.05,.24,M),cor=M===v[2]?0:passo(.38,.72,sat)*claro,l=v[0]*.2126+v[1]*.7152+v[2]*.0722;
 if(!arte)return cor?v.map(c=>c*(1+(LZ.tinta*1.45-1)*cor)):v;
 const b=(1-passo(.16,.36,sat))*claro,n=1+(LZ.tinta-1)*claro+LZ.tinta*.50*cor-LZ.tinta*.10*b;return v.map((c,q)=>(Math.max(0,l+(c-l)*(1+.07*cor))*(1-b)+b*l*[.972,1.004,1.035][q])*n)}
// ilumina uma imagem posicionada em (ox,oy), a z px por px do aparelho. arte: na frente da telinha recebe só a luz ambiente
function ilumina(d,w,h,ox,oy,arte,z=1){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(!d[i+3])continue;const X=x/z+ox,Y=y/z+oy,a=ambiente(X,Y);let g=daTela(X,Y);if(arte)g*=.6*Math.min(1,foraDaTela(X,Y)/26);
 const o=tinta([TAB[d[i]],TAB[d[i+1]],TAB[d[i+2]]],arte).map((c,q)=>c*(a+g*TELA[q])),l=o[0]*.2126+o[1]*.7152+o[2]*.0722,t=l>.36?(.36+(l-.36)*.35)/l:1; // nada impresso ou de metal alcança a luz da telinha (0,54)
  for(let q=0;q<3;q++)d[i+q]=VOLTAR(o[q]*t)}}
// quinas que olham para a telinha pegam um fio de luz azul: parafusos, botões e poço da rodinha
function quinas(d){const poe=(x,y,v)=>{const i=(y*W+x)*4;for(let q=0;q<3;q++)d[i+q]=VOLTAR(TAB[d[i+q]]+v*TELA[q])};
 const anel=(cx,cy,r,esp,sinal,f)=>{const tx=Math.max(SX,Math.min(SX+SW,cx))-cx,ty=Math.max(SY,Math.min(SY+SH,cy))-cy,n=Math.hypot(tx,ty)||1,R=Math.ceil(r+4);
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const X=Math.round(cx)+x,Y=Math.round(cy)+y,s=Math.hypot(x,y);if(X<0||Y<0||X>=W||Y>=H||Math.abs(s-r)>esp*2.5)continue;const c=Math.max(0,sinal*(x*tx+y*ty)/((s||1)*n));poe(X,Y,f*c*c*Math.exp(-(((s-r)/esp)**2))*daTela(X,Y))}};
 for(const[x,y]of[[PF,PF],[W-PF,PF],[PF,H-PF],[W-PF,H-PF]]){anel(x,y,11,1.1,1,1.3);anel(x,y,14,1,-1,.8)}
 for(const id in LUGAR){const[x,y]=LUGAR[id];anel(x,y,37.4,1.1,1,1.5);anel(x,y,30,.9,1,.9);anel(x,y,43.2,1.1,-1,1.1)} // peça levantada: lado da telinha; recorte: lado oposto
 const{x,y,w,h}=RODA;for(let j=9;j<h-9;j++){const Y=y+j,b=Math.min(1,(j-9)/14,(h-9-j)/14);for(let k=-1;k<2;k++)poe(x-1+k,Y,.9*b*Math.exp(-k*k)*daTela(x,Y));
  for(let k=0;k<9;k++)poe(x+w-9-k,Y,.10*b*Math.exp(-k/3)*(TAB[d[(Y*W+x+w-14)*4+1]]/.05)*daTela(x+w,Y))}}
const EMITE=[]; // luz própria do contato aceso, somada depois
function iluminaCorpo(){const im=G.getImageData(0,0,W,H);ilumina(im.data,W,H,0,0);quinas(im.data);
 for(const{x0,y0,n,dif,f}of EMITE)for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(x+x0<0||x+x0>=W||y+y0<0||y+y0>=H)continue;const i=((y+y0)*W+x+x0)*4,j=(y*n+x)*3;for(let q=0;q<3;q++){const e=dif[j+q];im.data[i+q]=VOLTAR(TAB[im.data[i+q]]+(e>0?e*(f||.68):e*LZ.amb))}}
 G.putImageData(im,0,0);ILUMINADO=true}
// o contato aceso é desenhado apagado e a diferença vira luz emitida
function contatoLuz(id,aceso){const[cx,cy]=LUGAR[id],n=100,x0=cx-50,y0=cy-50,a=G.getImageData(0,0,W,H);contato(a,W,H,cx,cy,id,aceso);poeContato(id,false);if(!aceso)return;const b=G.getImageData(x0,y0,n,n).data,dif=new Float32Array(n*n*3);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let q=0;q<3;q++)dif[(y*n+x)*3+q]=TAB[a.data[((y+y0)*W+x+x0)*4+q]]-TAB[b[(y*n+x)*4+q]];EMITE.push({x0,y0,n,dif})}
// chanfro da telinha: as quatro faces descem para o vidro e olham para ele; mais claras junto da tela
function chanfroLuz(x,y,w,h,v){const im=G.getImageData(x-v,y-v,w+2*v,h+2*v),d=im.data,M=w+2*v,N=h+2*v;for(let j=0;j<N;j++)for(let i=0;i<M;i++){const e=Math.max(v-i,v-j,i-(v+w-1),j-(v+h-1));if(e<=0)continue;const k=(j*M+i)*4,a=ambiente(x+i,y+j),p=(1-(e-.5)/v),g=LUZ*LZ.chanfro*(.16+.84*p*p);
 for(let q=0;q<3;q++)d[k+q]=VOLTAR(TAB[d[k+q]]*a+g*TELA[q]*.75)}G.putImageData(im,x-v,y-v)}
// região quadrada antes e depois de acender: a diferença vira luz emitida
function emissao(x0,y0,n,a,b,f){const dif=new Float32Array(n*n*3);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x+x0,Y=y+y0;if(X<0||Y<0||X>=W||Y>=H)continue;const k=(Y*W+X)*4;for(let q=0;q<3;q++)dif[(y*n+x)*3+q]=TAB[b.data[k+q]]-TAB[a.data[k+q]]}EMITE.push({x0,y0,n,dif,f})}
