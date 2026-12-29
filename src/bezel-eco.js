// ===== APARELHO ECO =====
// Quase nada: uma linha colada na tela, botões só de contorno, ranhuras que se afastam como um eco e o nome em pé, letra por letra.
(()=>{
const {FW,FH,RODA_W,folha,almofada,medir,layout,estreito,fino,faixa}=BEZEL.kit;
function eco(g,info){
  const T=folha(info),m=medir(T),{X,Y,X2,Y2,W,H}=Object.assign({W:T.W,H:T.H},m);
  const botao=(a,cx,cy,r)=>{T.disco(cx,cy,r,1);T.disco(cx,cy,r-1,0);T.icone(a,cx,cy,1,r)};
  const nicho=()=>{};
  const v=m.esq>3||m.cima>3?1:0;if(v)T.linha(X-1,Y-1,FW+2,FH+2,0,1); // uma linha só, colada na tela
  let L;
  const grade=(x,y,w,h)=>almofada(T,x,y,w,h,8,1,false);
  if(m.tipo==="pe"){
    const cy=Y2+v+(m.baixo>=150?34:26),r=17,bs=["undo","restart","emote","pause"].map((a,i)=>[a,X+40+80*i,cy,r]);if(T.jogo)bs.forEach(q=>botao(...q));
    let roda=null;const topo=Y-v;if(topo>=88)roda=[Math.min(X2-16,W-22),topo-80];const x0=Math.max(X,8);
    if(topo>=30)T.texto("DOBRADINHA",x0,topo-26,1,2);
    if(topo>=90)for(let k=3,y=topo-40;y>24;k++,y-=k)T.ret(x0,y,roda[0]-x0-20,1,1); // alto-falante: ranhuras que se afastam, como o eco
    const t=cy+r+14,ax=Math.max(1,X-4),al=[ax,t,W-2*ax-1,H-t-18];if(m.baixo>=150){T.ret(0,t-1,W,1,1);grade(al[0],al[1]+8,al[2],al[3]-8)}
    L=layout(T,m,bs,roda,m.baixo>=150?[al]:[]);
  }else if(m.tipo==="lado"){
    const r=14,l=X-v,rr=X2+v,top=14,ex=Math.max(7,(l-47)>>1)-3,roda=[W-ex-RODA_W-1,top],mb=(ex+14+l)>>1,mp=(rr+roda[0])>>1;
    const bs=[["undo",mb,top+15,r],["restart",mb,top+51,r],["pause",mp,top+15,r],["emote",mp,top+51,r]];if(T.jogo)bs.forEach(q=>botao(...q));
    [..."DOBRADINHA"].forEach((c,i)=>T.meio(c,ex+7,top+i*8-1,1));
    const s=Math.max(m.meia,top+86),h=H-s-10;T.ret(0,s-6,l+1,1,1);T.ret(rr-1,s-6,W,1,1);
    grade(2,s,l-4,h);grade(rr+2,s,W-rr-4,h);L=layout(T,m,bs,roda,[[2,s,l-4,h],[rr+2,s,W-rr-4,h]]);
  }else if(m.tipo==="estreito"){
    L=estreito(T,m,{botao,nicho,nome:(a,b,y)=>{T.meio("DOBRA",a,y,1);T.meio("DINHA",b,y,1)}});for(const q of L.swipe)grade(q[0]+X,q[1]+Y,q[2],q[3]);
  }else if(m.tipo==="fino"){L=fino(T,m,{botao,nicho});for(const q of L.swipe)grade(q[0]+X,q[1]+Y,q[2],q[3])}
  else if(m.tipo==="faixa"){L=faixa(T,m,{botao,nicho});T.meio("DOBRADINHA",X+160,((m.cima-3)>>1)-6,1,2)}
  else L=layout(T,m,null,null);
  T.fim(g);return L;
}
BEZEL.novo({id:"eco",nome:"ECO",desenha:eco});
})();
