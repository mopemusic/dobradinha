// ===== APARELHO CRISTAL =====
// Acrílico verde-água translúcido, com a placa, os chips e a pilha aparecendo por trás.
(()=>{
const R=BEZEL.real,{ARTE,CORACAO}=BEZEL.kit,BRANCO="#f2fffb";
// O miolo fica um pouco apagado: por cima vem a camada do acrílico.
function miolo(g,x,y,w,h,S){
  R.zera(77);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  g.fillStyle="#0f4a45";g.fillRect(x,y,w,h);g.lineJoin="round";const P=6;
  for(let i=0;i<w*h/420;i++){let a=x+Math.round(R.acaso()*w/P)*P,b=y+Math.round(R.acaso()*h/P)*P,d=R.acaso()*8|0;g.beginPath();g.moveTo(a,b);for(let k=0;k<3;k++){const l=(1+(R.acaso()*4|0))*P,u=d*Math.PI/4;a+=Math.round(Math.cos(u))*l;b+=Math.round(Math.sin(u))*l;g.lineTo(a,b);d+=R.acaso()<.5?1:-1}
    g.strokeStyle="#2f8f7d";g.lineWidth=1;g.stroke();g.beginPath();g.arc(a,b,1.7,0,7);g.fillStyle="#d8b45a";g.fill();g.beginPath();g.arc(a,b,.7,0,7);g.fillStyle="#0a2a28";g.fill()}
  const chip=(cx,cy,a,b)=>{g.save();g.shadowColor="rgba(0,0,0,.6)";g.shadowBlur=3*S;g.shadowOffsetY=1.5*S;g.fillStyle="#15181b";g.fillRect(cx-a/2,cy-b/2,a,b);g.restore();g.fillStyle="#c9ced2";for(let k=cx-a/2+2;k<cx+a/2-1.5;k+=3.4){g.fillRect(k,cy-b/2-2.6,1.5,2.6);g.fillRect(k,cy+b/2,1.5,2.6)}g.fillStyle="rgba(255,255,255,.16)";g.fillRect(cx-a/2,cy-b/2,a,1.4);g.beginPath();g.arc(cx-a/2+3.4,cy+b/2-3.4,1.2,0,7);g.fillStyle="#3a3f44";g.fill()};
  const pilha=(cx,cy,r)=>{g.save();g.shadowColor="rgba(0,0,0,.6)";g.shadowBlur=4*S;g.shadowOffsetY=2*S;g.beginPath();g.arc(cx,cy,r,0,7);g.fillStyle=R.linear(g,cx-r,cy-r,cx+r,cy+r,[[0,"#ffffff"],[.4,"#b9c0c6"],[.6,"#e7ebee"],[1,"#7b838b"]]);g.fill();g.restore();g.beginPath();g.arc(cx,cy,r*.84,0,7);g.strokeStyle="rgba(0,0,0,.28)";g.lineWidth=.8;g.stroke();g.strokeStyle="#5a6168";g.lineWidth=1.6;g.beginPath();g.moveTo(cx-r*.25,cy);g.lineTo(cx+r*.25,cy);g.moveTo(cx,cy-r*.25);g.lineTo(cx,cy+r*.25);g.stroke()};
  const comp=(cx,cy,n,c)=>{for(let k=0;k<n;k++){g.fillStyle="#d3d8da";g.fillRect(cx+k*6,cy,4,8);g.fillStyle=c;g.fillRect(cx+k*6,cy+1.8,4,4.4)}};
  const bobina=(cx,cy,r)=>{for(let k=r;k>r*.35;k-=1.5){g.beginPath();g.arc(cx,cy,k,0,7);g.strokeStyle=k*2%2?"#c77b3c":"#e39a58";g.lineWidth=1.1;g.stroke()}};
  g.restore();return {chip,pilha,comp,bobina};
}
BEZEL.novo({id:"cristal",nome:"CRISTAL",teclas:()=>({placa:"rgba(4,56,53,.72)",cap:["#ffffff","#d9f3ec","#98cdc1"],sinal:"#0f5b55",capOn:["#ff9d8c","#e4573d","#8f2a1a"],sinalOn:"#ffffff",letra:BRANCO,luz:.8}),fisico:true,sempre:true,roda:R.rodinha({base:"#dfe9e6",dente:"#ffffff",marca:"#e4573d"}),desenha:(g,i)=>R.monta(g,i,{
  forca:1,reflexo:.05,chanfro:1.8,borda:["#0a3a38","#0e4a47","#c9fff2","#7fdccb"],tinta:()=>BRANCO,
  botao:()=>({cap:["#ffffff","#e9efec","#a9b8b3"],sinal:"#0f5b55",poco:"#0b3b39",luz:.9}),
  corpo(){},
  fundo({S,W,H,X,Y,X2,Y2,tipo,fig}){
    const C=miolo(g,0,0,W,H,S);
    if(tipo==="pe"){const f=Y2+60;C.chip(W*.3,f+70,74,44);C.pilha(W*.76,f+92,40);C.comp(W*.12,f+122,8,"#7a4a2a");C.chip(W*.52,f+196,120,26);C.bobina(W*.15,f+178,22);C.comp(W*.62,f+160,7,"#33475e");C.chip(W*.8,f+252,44,44);C.comp(W*.18,f+246,9,"#7a4a2a");
      if(Y>120){C.chip(X+52,56,60,40);C.comp(X+110,40,8,"#33475e");C.bobina(X+212,60,24);C.chip(X2-34,44,40,30)}}
    else if(tipo!=="nada"){const a=X/2,b=(X2+W)/2,k=Math.min(1,X/70);C.chip(a+1,H*.66,30*k+4,22);C.comp(a-14*k,H*.8,5,"#7a4a2a");C.pilha(b,H*.7,22*k+2);C.comp(b-14*k,H*.9,5,"#33475e");C.bobina(a,H*.94,10)}
    // acrílico: cor, profundidade nas beiradas, brilho largo
    g.fillStyle=R.linear(g,0,0,W*.4,H,[[0,"rgba(92,222,200,.5)"],[.5,"rgba(36,170,156,.46)"],[1,"rgba(14,110,108,.55)"]]);g.fillRect(0,0,W,H);R.grao(g,0,0,W,H,S,.05);
    g.fillStyle=R.linear(g,0,0,W,H*.45,[[0,"rgba(255,255,255,.34)"],[.16,"rgba(255,255,255,.05)"],[.5,"rgba(255,255,255,0)"],[.62,"rgba(255,255,255,.2)"],[.7,"rgba(255,255,255,.03)"],[1,"rgba(255,255,255,0)"]]);g.fillRect(0,0,W,H);
    for(const [a,b,c,d,x,y,w,h] of [[0,0,5,0,0,0,5,H],[W,0,W-5,0,W-5,0,5,H]]){g.fillStyle=R.linear(g,a,b,c,d,[[0,"rgba(230,255,248,.7)"],[.3,"rgba(230,255,248,.12)"],[1,"rgba(230,255,248,0)"]]);g.fillRect(x,y,w,h)}
    if(tipo==="pe"&&fig){const t=fig.y1>120?19:11,cx=X+(fig.roda?142:160);
      R.texto(g,"DOBRADINHA",cx+.7,fig.y1-t-3+1,t,"rgba(0,50,48,.55)",{peso:1.25});R.texto(g,"DOBRADINHA",cx,fig.y1-t-3,t,BRANCO,{peso:1.25});
      if(fig.y1>120){const y=fig.y1-t-62,k=2.6;for(const [d,c] of [[.9,"rgba(0,50,48,.5)"],[0,BRANCO]]){R.figura(g,ARTE.nori,cx-46+d,y+d,k,[c]);R.figura(g,ARTE.caju,cx+46+d,y+d,k,[c]);R.figura(g,CORACAO,cx+d,y+14+d,2.4,[d?c:"#ffb3a3"])}}}
  },
  polegar({S,tipo},[x,y,w,h]){R.covinhas(g,[x,y,w,h],tipo==="pe"?13:10,.85,"rgba(225,255,248,.6)","rgba(0,60,58,.4)")},
  nomes(F,a,b,y){for(const [s,x] of [["DOBRA",a],["DINHA",b]]){R.texto(g,s,x+.4,y+1,6.4,"rgba(0,50,48,.6)",{peso:1.25});R.texto(g,s,x,y+.5,6.4,BRANCO,{peso:1.25})}}
})});
})();
