// ===== APARELHO CLASSICA =====
// Placa de metal clara que passa das bordas e botões de borracha: o portátil widescreen dos anos 80.
(()=>{
const {FW,FH,RODA_W,RODA_H,CORACAO,ARTE,NOMES,hachura,folha,almofada,medir,layout,estreito,fino,faixa}=BEZEL.kit;
// Quadro 1-bit com as peças do jogo: chão claro, paredes hachuradas, porta, caixas, Nori e Caju.
function cena(T,x,y,w,h){
  T.cheio(x,y,w,h,3,0);T.linha(x+2,y+2,w-4,h-4,2,1);
  const X=x+5,Y=y+5,W=w-10,H=h-10,B=Y+H,pe=B-16;T.ret(X,Y,W,H,hachura);
  T.ret(X+48,Y+12,W-60,H-12,1);T.ret(X+16,pe,40,16,1);T.ret(X+W-48,Y+12,48,H-44,hachura);
  if(h>=100){T.ret(X+48,pe-32,40,16,hachura);T.arte(ARTE.caixa,X+66,pe-48,0);T.arte(ARTE.porta,X+W-64,Y+12,0);T.ret(X+W-84,Y+28,48,8,hachura)}
  T.arte(ARTE.porta,X+W-48,pe,0);T.ret(X+W-32,pe,32,16,hachura);
  T.arte(ARTE.nori,X+62,pe,0);T.arte(ARTE.caixa,X+78,pe,0);T.arte(ARTE.caju,X+118,pe,0);T.arte(ARTE.caixa,X+136,pe,0);T.arte(ARTE.caixa,X+16,pe,0);
  T.arte(CORACAO,X+99,pe-14,0);
}
function classica(g,info){
  const T=folha(info),m=medir(T),{X,Y,X2,Y2,W=T.W,H=T.H}=m;
  const botao=(a,cx,cy,r)=>{ // borracha escura num aro da própria placa, com brilho em cima à esquerda
    T.disco(cx,cy,r,0);T.disco(cx,cy,r-1,1);T.disco(cx,cy,r-2,0);
    if(r>11)for(let i=2;i<r-4;i++){const y=-Math.floor(Math.sqrt((r-4)*(r-4)-i*i+r*.8));T.p(cx-i,cy+y,1);T.p(cx+y,cy-i,1)}
    T.icone(a,cx,cy,1,r);
  };
  const nicho=(x,y)=>{T.cheio(x-2,y-2,RODA_W+4,RODA_H+4,2,0)};
  const rotulo=(a,cx,cy,r)=>T.meio(NOMES[a],cx,cy+r+4,0);
  const frisos=(x,w,y)=>{T.ret(x,y,w,3,0);T.ret(x,y+5,w,2,0);T.ret(x,y+9,w,1,0)};
  const descanso=(x,y,w,h)=>almofada(T,x,y,w,h,6,0);
  // a placa encosta na tela (1 px escuro) e sangra para fora do aparelho
  const b=0;
  if(m.esq>3||m.cima>3){T.ret(0,0,W,H,1);T.linha(X-1,Y-1,FW+2,FH+2,0,0)}
  let L;
  if(m.tipo==="pe"){
    const cy=Y2+(m.baixo>=150?38:31),r=17,cx=[40,120,200,280].map(v=>X+v),bs=["undo","restart","emote","pause"].map((a,i)=>[a,cx[i],cy,r]);
    if(T.jogo)bs.forEach(q=>{botao(...q);if(m.baixo>=110)rotulo(...q)});
    let roda=null;
    const cheia=m.cima>=150;if(m.cima>=92){roda=[Math.min(X2-20,W-26),cheia?Y-116:Math.max(12,Y-96)];nicho(...roda)}
    const n=roda&&!cheia?-8:0,ny=Y-34;
    const L0=Math.max(X+4,9);if(m.cima>=40){T.meio("DOBRADINHA",X+160+n,ny,0,2);if(m.cima>=60){const l=T.largura("DOBRADINHA",2);frisos(L0,X+146+n-(l>>1)-L0,ny+1);frisos(X+160+n+(l>>1)+8,(n?roda[0]-6:X2-4)-(X+168+n+(l>>1)),ny+1)}}
    if(m.cima>=150){ // figura impressa na placa, com as peças do próprio jogo; alto-falante e roda ladeiam
      const h=Math.min(136,Math.max(72,(ny-14-34)&~7)),y=ny-14-h,x=X+46;cena(T,x,y,222,h);
      const n=Math.min(9,(h-4)/11|0);for(let j=0;j<n;j++)for(let i=0;i<4;i++)T.disco(X+7+i*9,y+h-5-j*11,2,0);
      T.meio("JOGO DE DUPLA",X+160,17,0);T.ret(X+30,20,70,1,0);T.ret(X2-100,20,70,1,0);
    }
    const t=cy+34,x0=Math.max(X+4,9),al=[x0,t+18,W-2*x0-1,H-t-36];let sw=[];
    if(m.baixo>=150){frisos(x0,al[2],t);descanso(...al);sw=[al]}
    L=layout(T,m,bs,roda,sw);
  }else if(m.tipo==="lado"){
    const topo=m.cima>=22,a=m.esq,mx=(X-1)>>1,mr=X2+1,top=topo?Y+2:14,r=14,duplo=!topo&&a>=74;
    if(topo){T.meio("DOBRADINHA",X+160,(b+Y-5-12)/2|0,0,2)}
    else if(duplo){T.meio("DOBRA",mx+1,top,0,2);T.meio("DINHA",mx+1,top+16,0,2)}
    const cy=duplo?top+50:top+r,roda=[W-b-RODA_W-(m.dir>=76?10:4),top+1],mid=(mr+roda[0]-3)>>1;
    const bs=duplo?[["undo",mx-17,cy,r],["restart",mx+17,cy,r]]:[["undo",mx,cy,r],["restart",mx,cy+42,r]];
    bs.push(["pause",mid,top+r,r],["emote",mid,top+r+42,r]);
    nicho(...roda);if(T.jogo)bs.forEach(q=>{botao(...q);rotulo(q[0],q[1]+(duplo&&info.editor?{undo:-2,restart:2}[q[0]]||0:0),q[2],r)});
    const fy=Math.max(m.meia-10,top+84),x0=4,w=X-5-x0,xr=X2+5,wr=W-x0-xr;
    frisos(x0,w,fy);frisos(xr,wr,fy);
    const s=fy+16,h=H-s-5;descanso(x0,s,w,h);descanso(xr,s,wr,h);
    L=layout(T,m,bs,roda,[[x0,s,w,h],[xr,s,wr,h]]);
  }else if(m.tipo==="estreito"){
    L=estreito(T,m,{botao,nicho,nome:(a,b,y)=>{T.meio("DOBRA",a,y,0);T.meio("DINHA",b,y,0)}});for(const s of L.swipe)descanso(s[0]+X,s[1]+Y,s[2],s[3]);
  }else if(m.tipo==="fino"){
    L=fino(T,m,{botao,nicho});for(const s of L.swipe)descanso(s[0]+X+1,s[1]+Y+2,s[2]-3,s[3]-6);
  }else if(m.tipo==="faixa"){L=faixa(T,m,{botao,nicho});T.meio("DOBRADINHA",X+160,((m.cima-3)>>1)-5,0,2)}
  else L=layout(T,m,null,null);
  T.fim(g);return L;
}
BEZEL.novo({id:"classica",nome:"CLASSICA",desenha:classica});
})();
