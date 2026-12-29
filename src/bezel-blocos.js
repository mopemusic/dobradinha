// ===== APARELHO BLOCOS =====
// O aparelho é uma fase, sem moldura nenhuma: a parede hachurada da borda continua até o fim da tela; salas de chão claro com botões-placa e um lago para o polegar.
(()=>{
const {FW,FH,RODA_W,RODA_H,ARTE,NOMES,inteiro,folha,medir,layout,estreito,fino,faixa}=BEZEL.kit;
function blocos(g,info){
  const T=folha(info),m=medir(T),{X,Y,X2,Y2,W,H}=Object.assign({W:T.W,H:T.H},m);
  const parede=(x,y)=>((x-X+y-Y+800)&7)===3?1:0;
  const sala=(x,y,w,h)=>{T.ret(x-1,y-1,w+2,h+2,0);T.cheio(x,y,w,h,1,1)};
  const botao=(a,cx,cy,r)=>{T.cheio(cx-r,cy-r,2*r+1,2*r+1,2,0);T.cheio(cx-r+1,cy-r+1,2*r-1,2*r-1,1,1);if(r>11)T.linha(cx-r+3,cy-r+3,2*r-5,2*r-5,1,0);T.icone(a,cx,cy,0,r)}; // a placa de pressão do jogo, maior
  const nicho=(x,y)=>{sala(x-3,y-3,RODA_W+6,RODA_H+6);T.cheio(x-1,y-1,RODA_W+2,RODA_H+2,1,0)};
  // Lago parado: as setas da correnteza, uma por bloco, apontando para fora em cada quadrante.
  const lago=(x,y,w,h)=>{
    if(w<14||h<20)return;T.cheio(x,y,w,h,2,0);T.linha(x,y,w,h,2,1);const n=w>200?32:16,c=Math.max(1,(w-6)/n|0),l=(h-6)/n|0,x0=x+((w-c*n+n)>>1),y0=y+((h-l*n+n)>>1);
    for(let j=0;j<l;j++)for(let i=0;i<c;i++){const a=i-(c-1)/2,b=j-(l-1)/2,A=Math.abs(a)/c,B=Math.abs(b)/l;if(A<.12&&B<.12)continue;
      const hz=A>B,s=hz?Math.sign(a):Math.sign(b);if(!s)continue;for(let k=-2;k<=2;k++)hz?T.p(x0+i*n+s*(1-Math.abs(k)),y0+j*n+k,1):T.p(x0+i*n+k,y0+j*n+s*(1-Math.abs(k)),1)}
  };
  const letreiro=(s,cx,y,k)=>{const w=T.largura(s,k),x=inteiro(cx-w/2);T.cheio(x-4,y-3,w+8,6*k+6,1,0);T.texto(s,x,y,1,k)};
  let L;if(m.esq>3||m.cima>3)T.ret(0,0,W,H,parede);
  if(m.tipo==="pe"){
    const cy=Y2+(m.baixo>=150?36:30),r=17,bs=["undo","restart","emote","pause"].map((a,i)=>[a,X+40+80*i,cy,r]);
    if(T.jogo)sala(X,cy-24,FW,m.baixo>=130?62:49);if(T.jogo)bs.forEach(q=>{botao(...q);if(m.baixo>=130)T.meio(NOMES[q[0]],q[1],q[2]+r+7,0)});
    let roda=null;if(m.cima>=92){roda=[Math.min(X2-19,W-24),Y-84];nicho(...roda)}
    if(m.cima>=40)letreiro("DOBRADINHA",X+(roda?144:160),Y-26,2);
    if(m.cima>=150){ // duas salas ligadas, na grade de 16 px: uma porta de cada lado e as caixas no meio
      const w=272,h=80,y=Y-36-h,x=X,pe=y+h-16;sala(x,y,w,h);
      T.ret(x,y,80,32,parede);T.ret(x+w-80,y,80,32,parede);T.ret(x+80,y,1,32,0);T.ret(x+w-81,y,1,32,0);T.ret(x,y+31,81,1,0);T.ret(x+w-81,y+31,81,1,0);
      T.ret(x+112,pe-16,48,32,parede);T.ret(x+111,pe-17,50,1,0);T.ret(x+111,pe-16,1,32,0);T.ret(x+160,pe-16,1,32,0);
      T.arte(ARTE.porta,x+16,pe,0);T.arte(ARTE.porta,x+w-32,pe,0);T.arte(ARTE.caixa,x+80,pe,0);T.arte(ARTE.caixa,x+176,pe,0);T.arte(ARTE.caixa,x+112,pe-32,0);T.arte(ARTE.caixa,x+144,pe-32,0);T.arte(ARTE.caixa,x+128,pe-32,0);T.arte(ARTE.caixa,x+128,pe-48,0);
      T.arte(ARTE.nori,x+48,pe,0);T.arte(ARTE.caju,x+w-64,pe,0);
    }
    const t=cy+(m.baixo>=130?50:34),al=[X,t,FW,(H-t-14)];if(m.baixo>=150)lago(...al);
    L=layout(T,m,bs,roda,m.baixo>=150?[al]:[]);
  }else if(m.tipo==="lado"){
    const topo=m.cima>=22,v=0;if(topo)letreiro("DOBRADINHA",X+160,((Y-v-12)>>1)+1,2);
    const r=14,larga=m.esq>=74,l=X-v,rr=X2+v,sw=larga?Math.min(76,m.esq-11):56,xl=Math.max(4,(l-sw)>>1),xr=rr+Math.max(4,(W-rr-sw+1)>>1);let y=topo?18:12;const bs=[];
    const sh=80;let ye=y;
    if(!topo&&larga){letreiro("DOBRA",(l>>1),y+2,2);letreiro("DINHA",(l>>1),y+18,2);ye=y+38;const d=sw<72?16:17;if(T.jogo)sala(xl,ye,sw,42);bs.push(["undo",xl+(sw>>1)-d,ye+16,r],["restart",xl+(sw>>1)+d,ye+16,r])}
    else{if(T.jogo)sala(xl,y,sw,sh);bs.push(["undo",l>>1,y+16,r],["restart",l>>1,y+55,r])}
    if(T.jogo)sala(xr,y,sw,sh);const roda=[xr+sw-RODA_W-3,y+7],mp=(xr+roda[0]-1)>>1;if(T.jogo)T.cheio(roda[0]-1,roda[1]-1,RODA_W+2,RODA_H+2,1,0);else nicho(...roda);
    bs.push(["pause",mp,y+16,r],["emote",mp,y+55,r]);if(T.jogo)bs.forEach(q=>{botao(...q);T.meio(NOMES[q[0]],q[1]+(larga&&!topo&&info.editor?{undo:-1,restart:1}[q[0]]||0:0),q[2]+r+2,0)});
    const p=Math.max(m.meia,y+sh+8),h=H-p-8,q1=[xl,p,sw,h],q2=[xr,p,sw,h];lago(...q1);lago(...q2);L=layout(T,m,bs,roda,[q1,q2]);
  }else if(m.tipo==="estreito"){
    {const lb=(a,x,y,r)=>{sala(x-r-2,y-r-2,2*r+5,2*r+5);botao(a,x,y,r)};L=estreito(T,m,{botao:lb,nicho:(x,y)=>sala(x-2,y-2,RODA_W+4,RODA_H+4),nome:false});for(const q of L.swipe)lago(q[0]+X,q[1]+Y,q[2],q[3])}
  }else if(m.tipo==="fino"){L=fino(T,m,{botao:(a,x,y,r)=>{sala(x-r-1,y-r-1,2*r+3,2*r+3);botao(a,x,y,r)},nicho:(x,y)=>T.cheio(x-1,y-1,RODA_W+2,RODA_H+2,1,0)});for(const q of L.swipe)lago(q[0]+X+1,q[1]+Y+2,q[2]-2,q[3]-6)}
  else if(m.tipo==="faixa"){L=faixa(T,m,{botao:(a,x,y,r)=>{sala(x-r-1,y-r-1,2*r+3,2*r+3);botao(a,x,y,r)},nicho:()=>{}});letreiro("DOBRADINHA",X+160,((m.cima-3)>>1)-6,2)}
  else L=layout(T,m,null,null);
  T.fim(g);return L;
}
BEZEL.novo({id:"blocos",nome:"BLOCOS",desenha:blocos});
})();
