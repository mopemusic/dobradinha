// ===== APARELHO DUPLA =====
// Duas metades: a do Nori escura, a da Caju clara, uma o negativo da outra. Deitado abre como livro; em pé fecha como concha.
(()=>{
const {FW,FH,RODA_W,RODA_H,ARTE,NOMES,folha,almofada,medir,layout,estreito,fino,faixa}=BEZEL.kit;
function dupla(g,info){
  const T=folha(info),m=medir(T),{X,Y,X2,Y2,W,H}=Object.assign({W:T.W,H:T.H},m),s=X+160;
  const tinta=(x)=>x<s?1:0,papel=(x)=>x<s?0:1;
  const botao=(a,cx,cy,r)=>{const t=tinta(cx);T.disco(cx,cy,r,t);if(r>12)T.disco(cx,cy,r-1,1-t),T.disco(cx,cy,r-2,t);T.icone(a,cx,cy,1-t,r)};
  const nicho=(x,y)=>{T.cheio(x-2,y-2,RODA_W+4,RODA_H+4,2,0)};
  const rotulo=(a,cx,cy,r)=>T.meio(NOMES[a],cx,cy+r+4,tinta(cx));
  // O corpo passa das bordas do aparelho e encosta na tela: entre os dois só um fio de 1 px.
  if(m.esq>3||m.cima>3){T.ret(0,0,W,H,papel);T.linha(X-1,Y-1,FW+2,FH+2,0,tinta)}
  const gomo=(x,y,w,h,passo)=>{T.cheio(x,y,w,h,2,0);T.linha(x,y,w,h,2,1);for(let i=passo;i<w-2;i+=passo)T.ret(x+i,y+1,1,h-2,1)}; // dobradiça
  // Descanso com o dono: um retrato no meio do pontilhado.
  const dono=(q,x,y,w,h)=>{
    const t=tinta(x+1),cx=x+(w>>1),cy=y+(h>>1)-4;almofada(T,x,y,w,h,6,t);if(w<44||h<56)return;
    T.cheio(cx-20,cy-14,41,40,6,1-t);T.halo(ARTE[q],cx-8,cy-8);T.meio(q.toUpperCase(),cx,cy+14,t);
  };
  let L;
  if(m.tipo==="pe"){
    const fim=Y2+4;T.ret(0,fim-1,W,11,0);for(const [x,w] of [[-4,72],[72,W-144],[W-68,72]])gomo(x,fim-1,w,11,x===72?999:4); // eixo da concha, de ponta a ponta
    const cy=fim+9+(m.baixo>=150?31:26),r=17,bs=["undo","restart","emote","pause"].map((a,i)=>[a,X+40+80*i,cy,r]);
    if(T.jogo)bs.forEach(q=>{botao(...q);if(m.baixo>=130)rotulo(...q)});
    let roda=null;if(m.cima>=92){roda=[Math.min(X2-20,W-24),Y-88];nicho(...roda)}
    const l=T.largura("DOBRA",2);if(m.cima>=40){T.texto("DOBRA",s-2-l,Y-26,tinta,2);T.texto("DINHA",s+2,Y-26,tinta,2)}
    if(m.cima>=140){ // coração dividido, um em cada metade
      const R=Math.min(38,((Y-26-32)/3.6)|0),hy=Y-36-Math.round(R*2.36);
      const dentro=(x,y,k)=>{const q=Math.abs(x)+.5;return y<=0?(q-R)*(q-R)+y*y<=(R+k+.4)*(R+k+.4):q<=2*R+k-Math.max(0,y-R*.35)*1.05&&y<=R*2.3+k};
      const R2=R*2+4;for(let y=-R-4;y<=R*2.4+4;y++)for(let x=-R2-4;x<=R2+3;x++){
        if(dentro(x,y,0))T.p(s+x,hy+y,x<0?1:0);else if(!dentro(x,y,2)&&dentro(x,y,3))T.p(s+x,hy+y,x<0?1:0)}
      T.arte(ARTE.nori,s-R-6,hy,0);T.halo(ARTE.caju,s+R-10,hy);
      for(let j=0;j<7;j++)for(let i=0;i<4;i++)T.disco(X+6+i*9,Y-82+j*9,2,1);
    }
    const t=cy+36,h=H-t-14,sw=[];
    if(m.baixo>=150){const w=s-13;dono("nori",6,t,w,h);dono("caju",s+7,t,W-6-s-7,h);sw.push([6,t,W-12,h])}
    L=layout(T,m,bs,roda,sw);
  }else if(m.tipo==="lado"){
    const topo=m.cima>=22,larga=m.esq>=74,v=1;
    if(topo){const l=T.largura("DOBRA",2),y=(m.cima-13)>>1;T.texto("DOBRA",s-2-l,y,tinta,2);T.texto("DINHA",s+2,y,tinta,2)}
    else if(m.cima>4)gomo(s-34,-3,68,m.cima+2,4);
    if(H-Y2>4)gomo(s-34,Y2+1,68,H-Y2+3,4); // dobradiça saindo pela borda
    const l=X-v,rr=X2+v,r=topo?14:13;let y=topo?Y:13;
    if(!topo&&larga){T.meio("DOBRA",(l+3)>>1,y,1,2);T.meio("DINHA",(rr+W-3)>>1,y,0,2);y+=17}
    const roda=[W-RODA_W-(larga?10:6),y+2],fx=W-1-roda[0]-RODA_W,mb=(fx+RODA_W+l)>>1,mp=(rr+roda[0])>>1,d=topo?42:38;
    const bs=[["undo",mb,y+r,r],["restart",mb,y+r+d,r],["pause",mp,y+r,r],["emote",mp,y+r+d,r]];nicho(...roda);
    if(T.jogo)bs.forEach(q=>{botao(...q);rotulo(...q)});
    for(let j=0;j<10;j++)for(let i=0;i<2;i++)T.disco(fx+3+i*7,roda[1]+2+j*7-(j>8?0:0),2,1);
    const p=Math.max(m.meia,y+r+d+r+14),h=H-p-5;dono("nori",4,p,l-8,h);dono("caju",rr+4,p,W-rr-8,h);
    L=layout(T,m,bs,roda,[[4,p,l-8,h],[rr+4,p,W-rr-8,h]]);
  }else if(m.tipo==="estreito"){
    L=estreito(T,m,{botao,nicho,nome:(a,b,y)=>{T.meio("DOBRA",a,y,1);T.meio("DINHA",b,y,0)}});L.swipe.forEach((q,i)=>dono(i?"caju":"nori",q[0]+X,q[1]+Y,q[2],q[3]));
  }else if(m.tipo==="nada")L=layout(T,m,null,null);
  else{
    if(m.tipo==="fino"){L=fino(T,m,{botao,nicho});for(const q of L.swipe)almofada(T,q[0]+X+1,q[1]+Y+2,q[2]-3,q[3]-6,6,tinta(q[0]+X))}
    else{L=faixa(T,m,{botao,nicho});const l=T.largura("DOBRA",2),y=((m.cima-3)>>1)-5;T.texto("DOBRA",s-2-l,y,tinta,2);T.texto("DINHA",s+2,y,tinta,2)}
  }
  T.fim(g);return L;
}
BEZEL.novo({id:"dupla",nome:"DUPLA",separado:true,desenha:dupla});
})();
