// ===== APARELHO BOLSO =====
// Portátil gorducho de bolso: plástico granulado, botões claros em berço inclinado, ranhuras de alto-falante e cartucho em pé.
(()=>{
const {FW,FH,RODA_W,RODA_H,CORACAO,ARTE,hachura,inteiro,folha,medir,layout,estreito,fino,faixa}=BEZEL.kit;
function bolso(g,info){
  const T=folha(info),m=medir(T),{X,Y,X2,Y2,W,H}=Object.assign({W:T.W,H:T.H},m);
  const grao=(x,y)=>(x&1)||(y&1)?0:1;
  const botao=(a,cx,cy,r)=>{T.disco(cx,cy,r+1,0);T.disco(cx,cy,r,1);
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=x*x+y*y,e=(x+2)*(x+2)+(y+2)*(y+2);if(d<=r*r+r*.6&&e>(r-1)*(r-1)&&((x+y)&1))T.p(cx+x,cy+y,0)} // sombra em xadrez
    T.icone(a,cx-1,cy,0,r)};
  const berco=(ps,r)=>{if(T.jogo)for(const [k,c] of [[1,1],[0,0]])for(const [[x0,y0],[x1,y1]] of [ps]){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)T.disco(inteiro(x0+(x1-x0)*i/n),inteiro(y0+(y1-y0)*i/n),r+k,c)}};
  const nicho=(x,y)=>{T.cheio(x-4,y-4,RODA_W+8,RODA_H+8,4,1);T.cheio(x-3,y-3,RODA_W+6,RODA_H+6,3,0)};
  const placa=(s,cx,y,k=1)=>{const w=T.largura(s,k),x=inteiro(cx-w/2);T.cheio(x-4,y-4,w+8,6*k+8,3,1);T.cheio(x-3,y-3,w+6,6*k+6,2,0);T.texto(s,x,y,1,k)};
  const ranhuras=(x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(i+j)%12;if(i+j<h-1||i+j>=w)continue;if(k<5)T.p(x+i,y+j,k===4||j===h-1?1:0)}};
  // Borracha antiderrapante: risquinhos na mesma diagonal da parede.
  const borracha=(x,y,w,h,r=12)=>{
    if(w<16||h<20)return;T.cheio(x,y,w,h,r,0);T.linha(x,y,w,h,r,1);T.linha(x+2,y+2,w-4,h-4,r-2,grao);
    const c=(w-10)/8|0,l=(h-10)/8|0,a=x+((w-c*8+4)>>1),b=y+((h-l*8+4)>>1);
    for(let j=0;j<l;j++)for(let i=0;i<c;i++){if((i+j)&1)continue;if((i<1||i>=c-1)&&(j<1||j>=l-1))continue;for(let k=0;k<3;k++)T.p(a+i*8+2-k,b+j*8+k,1)}
  };
  let L;const b=0;
  if(m.esq>3||m.cima>3){T.ret(0,0,W,H,grao);T.linha(X-2,Y-2,FW+4,FH+4,1,0);T.linha(X-1,Y-1,FW+2,FH+2,0,1)} // corpo sangrando; na tela, um fio claro com 1 px de sulco
  if(m.tipo==="pe"){
    if(m.baixo>=150)placa("DOBRADINHA",X+160,Y2+14,2);
    const cy=Y2+(m.baixo>=150?66:36),r=16,d=m.baixo>=150?8:0;
    const bs=[["undo",X+36,cy+d,r],["restart",X+84,cy-d,r],["emote",X2-85,cy+d,r],["pause",X2-37,cy-d,r]];
    berco([[bs[0][1],bs[0][2]],[bs[1][1],bs[1][2]]],r+4);berco([[bs[2][1],bs[2][2]],[bs[3][1],bs[3][2]]],r+4);
    if(T.jogo)bs.forEach(q=>botao(...q));
    let roda=null;if(m.cima>=100){roda=[Math.min(X2-15,W-26),Y-88];nicho(...roda)}
    if(m.cima>=40&&m.baixo<150)placa("DOBRADINHA",X+(roda?146:160),Y-40,2);
    if(m.cima>=150){ // cartucho encaixado, com o rótulo desenhado
      const w=212,x=X+14,y=Y-118,h=96;T.ret(x-5,Y-27,w+10,7,0);T.ret(x-5,Y-20,w+10,1,1);T.ret(x-5,Y-28,5,1,1);T.ret(x+w,Y-28,5,1,1);
      T.cheio(x,y,w,h,4,1);T.cheio(x+1,y+1,w-2,h-2,3,0);T.ret(x+1,Y-23,w-2,2,0);for(let i=0;i<3;i++){T.ret(x+8,y+6+i*3,56,1,1);T.ret(x+w-64,y+6+i*3,56,1,1)}
      T.meio("FASES",x+w/2,y+6,1);
      const a=x+10,b=y+17,c=w-20,e=h-24,pe=b+e-24;T.cheio(a,b,c,e,3,1);T.ret(a+4,b+e-8,c-8,5,hachura);T.meio("CAJU E NORI",a+c/2,b+8,0); // rótulo
      T.arte(ARTE.nori,a+48,pe,0);T.arte(ARTE.caixa,a+66,pe,0);T.arte(CORACAO,a+92,pe-12,0);T.arte(ARTE.caju,a+112,pe,0);T.arte(ARTE.caixa,a+130,pe,0);T.arte(ARTE.caixa,a+130,pe-16,0);T.arte(ARTE.porta,a+12,pe,0);T.arte(ARTE.porta,a+c-28,pe,0);
      const rh=Math.min(56,y-44);if(rh>=24)ranhuras(X+40,y-20-rh,240,rh);
    }
    const t=cy+d+r+16,ax=Math.max(4,X-6),al=[ax,t,W-2*ax-1,H-t-16];
    if(m.baixo>=150){borracha(...al,16)}
    L=layout(T,m,bs,roda,m.baixo>=150?[al]:[]);
  }else if(m.tipo==="lado"){
    const topo=m.cima>=22,v=2,larga=m.esq>=78;if(topo)placa("DOBRADINHA",X+160,(Y-13)>>1,2);
    const l=X-v,rr=X2+v,r=larga?13:12;let y=topo?16:13;const bs=[];
    const roda=[W-RODA_W-(larga?11:8),topo?20:18],mp=(rr+roda[0]-4)>>1;
    if(!topo&&larga){for(let y=12;y<26;y++){const x=0;T.ret(x,y,l-x,1,y===12||y===25?1:0)}T.meio("DOBRADINHA",(l+b)/2,16,1);y=34}
    if(!topo&&larga){const c=(l+2)>>1;bs.push(["undo",c-13,y+44,r],["restart",c+13,y+16,r]);berco([[c-13,y+44],[c+13,y+16]],r+3)}
    else{const c=(l+2)>>1;bs.push(["undo",c,y+17,r],["restart",c,y+17+34,r]);berco([[c,y+17],[c,y+51]],r+3)}
    const py=topo?y+17:32;bs.push(["pause",mp,py,r],["emote",mp,py+34,r]);berco([[mp,py],[mp,py+34]],r+3);nicho(...roda);
    if(T.jogo)bs.forEach(q=>botao(...q));
    const p=Math.max(m.meia+4,y+72),h=H-p-6,q1=[5,p,l-9,h],q2=[rr+4,p,W-rr-9,h];
    borracha(...q1);borracha(...q2);
    L=layout(T,m,bs,roda,[q1,q2]);
  }else if(m.tipo==="estreito"){
    {const c=(m.esq-1)>>1,rx=W-17,r=14,z=m.cima>14?Y:0,b=(X2+rx+1)>>1;berco([[c,z+21],[c,z+56]],r+3);berco([[b,z+21],[b,z+56]],Math.min(14,(rx-X2-5)>>1));
    L=estreito(T,m,{botao:(a,x,y,q)=>botao(a,x,y,q-1),nicho:(x,y)=>{T.cheio(x-1,y-1,RODA_W+3,RODA_H+2,1,0)},nome:false});for(const q of L.swipe)borracha(q[0]+X,q[1]+Y,q[2],q[3],8)}
  }else if(m.tipo==="fino"){L=fino(T,m,{botao,nicho});for(const q of L.swipe)borracha(q[0]+X+1,q[1]+Y+2,q[2]-2,q[3]-6,8)}
  else if(m.tipo==="faixa"){L=faixa(T,m,{botao,nicho});placa("DOBRADINHA",X+160,((m.cima-3)>>1)-6,2)}
  else L=layout(T,m,null,null);
  T.fim(g);return L;
}
BEZEL.novo({id:"bolso",nome:"BOLSO",desenha:bolso});
})();
