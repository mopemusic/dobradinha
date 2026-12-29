// ===== APARELHO CINZA =====
// Plástico cinza-claro que já viajou no bolso: granulado, cantos polidos pelo uso, riscos finos, botões vinho.
(()=>{
const R=BEZEL.real,{ARTE,CORACAO}=BEZEL.kit,TINTA="#3b3f63",VINHO="#8c2a52";
const alto=(g,s,x,y,h,o)=>{R.texto(g,s,x+.45,y+.5,h,"rgba(255,255,255,.75)",o);R.texto(g,s,x,y,h,TINTA,o)};
const grade=(g,x,y,n,h,S)=>{for(let i=0;i<n;i++){g.save();g.translate(x+i*8,y);g.transform(1,0,-.45,1,0,0);R.rebaixo(g,0,0,3.4,h,1.7,S,"#24262b");g.restore()}}; // alto-falante inclinado
BEZEL.novo({id:"cinza",nome:"CINZA",teclas:()=>({placa:"#a9a69d",cap:["#f3f1ea","#dcd9d0","#b3afa4"],sinal:TINTA,capOn:["#c4638a",VINHO,"#561530"],sinalOn:"#f6dfe8",letra:TINTA,luz:.6}),fisico:true,sempre:true,roda:R.rodinha({base:"#55565c",dente:"#a3a4a8",marca:"#f2f0ea"}),desenha:(g,i)=>R.monta(g,i,{
  forca:1.05,reflexo:.035,chanfro:2,borda:["#3c3d42","#4a4b50","#efede7","#d3d1ca"],tinta:()=>TINTA,
  botao:()=>({cap:["#c4638a",VINHO,"#561530"],sinal:"#f6dfe8",poco:"#77767a",luz:.42}),
  corpo({S,W,H}){
    g.fillStyle=R.linear(g,0,0,W*.4,H,[[0,"#dddcd8"],[.5,"#cdccc8"],[1,"#b9b8b3"]]);g.fillRect(0,0,W,H);
    g.fillStyle=R.radial(g,W,H,0,W,H,Math.max(W,H)*.8,[[0,"rgba(190,160,90,.16)"],[1,"rgba(190,160,90,0)"]]);g.fillRect(0,0,W,H); // amarelado do sol
    R.grao(g,0,0,W,H,S,.1);
  },
  fundo({S,W,H,X,Y,X2,Y2,tipo,fig}){
    if(tipo==="nada")return;R.zera(23);
    if(tipo==="pe"){
      g.strokeStyle="rgba(0,0,0,.28)";g.lineWidth=.7;g.beginPath();g.moveTo(0,Y2+13);g.lineTo(W,Y2+13);g.stroke();g.strokeStyle="rgba(255,255,255,.7)";g.beginPath();g.moveTo(0,Y2+13.8);g.lineTo(W,Y2+13.8);g.stroke(); // emenda da carcaça
      if(fig&&fig.y1>120){
        const y=fig.y1-26;alto(g,"DOBRADINHA",X+(fig.roda?142:160),y,17,{inclina:.22,peso:1.2});
        const h=Math.min(96,y-44),t=y-h-12,w=196,x=X+44;R.rebaixo(g,x,t,w,h,5,S,"#b9b5aa");R.ret(g,x+3,t+3,w-6,h-6,3); // etiqueta colada, um pouco gasta
        g.fillStyle=R.linear(g,x,t,x+w,t+h,[[0,"#f3e9cf"],[1,"#e2d3ac"]]);g.fill();g.fillStyle=VINHO;g.fillRect(x+3,t+h-19,w-6,7);g.fillStyle=TINTA;g.fillRect(x+3,t+h-11,w-6,2);
        const k=Math.max(1.6,Math.min(2.8,(h-34)/16));R.figura(g,ARTE.nori,x+w/2-44,t+h-20-16*k,k,[TINTA,"#f3e9cf"]);R.figura(g,ARTE.caju,x+w/2+44,t+h-20-16*k,k,[TINTA,"#f3e9cf"]);R.figura(g,CORACAO,x+w/2,t+h-36-7*k,2.2,[VINHO]);
        for(let i=0;i<14;i++){g.fillStyle="rgba(250,248,240,.75)";g.beginPath();g.arc(x+3+(i&1?w-6:0)+(R.acaso()-.5)*3,t+4+R.acaso()*(h-8),.4+R.acaso()*1.3,0,7);g.fill()}
      }else if(fig)alto(g,"DOBRADINHA",X+(fig.roda?144:160),fig.y1-14,11,{inclina:.22});
    }
  // uso: riscos finos e beiradas lustradas, fora da tela
    R.zera(41);g.save();g.beginPath();if(tipo==="pe"){g.rect(0,0,W,Y-2);g.rect(0,Y2+2,W,H)}else{g.rect(0,0,X-2,H);g.rect(X2+2,0,W,H)}g.clip();g.lineCap="round";
    const n=Math.round(W*H/2600);for(let i=0;i<n;i++){const x=tipo==="pe"||R.acaso()<.5?R.acaso()*(tipo==="pe"?W:X):X2+R.acaso()*(W-X2),y=R.acaso()*H,a=R.acaso()*6.3,l=2+R.acaso()*R.acaso()*24,q=(R.acaso()-.5)*5;
      for(const [d,c] of [[.3,"rgba(255,255,255,.5)"],[0,"rgba(80,76,66,"+(.1+R.acaso()*.2)+")"]]){g.strokeStyle=c;g.lineWidth=.22+R.acaso()*.16;g.beginPath();g.moveTo(x+d,y+d);g.quadraticCurveTo(x+Math.cos(a)*l/2+q,y+Math.sin(a)*l/2+q+d,x+Math.cos(a)*l+d,y+Math.sin(a)*l+d);g.stroke()}}
    for(const [x,y] of [[0,0],[W,0],[0,H],[W,H]]){g.fillStyle=R.radial(g,x,y,0,x,y,34,[[0,"rgba(255,253,245,.4)"],[.5,"rgba(255,253,245,.1)"],[1,"rgba(255,253,245,0)"]]);g.fillRect(x-40,y-40,80,80)}
    g.restore();
  },
  polegar({S,tipo,W,H},[x,y,w,h],i){
    if(tipo==="pe"){R.covinhas(g,[x+4,y+2,w-8,h-58],12,.8,"rgba(255,255,255,.75)","rgba(70,68,60,.42)");grade(g,W-68,H-54,6,38,S);
      g.fillStyle=R.radial(g,W*.72,y+h*.35,4,W*.72,y+h*.35,60,[[0,"rgba(255,255,255,.12)"],[1,"rgba(255,255,255,0)"]]);g.fillRect(x,y,w,h)}
    else if(i){R.covinhas(g,[x,y,w,h-40],10,.75,"rgba(255,255,255,.75)","rgba(70,68,60,.42)");grade(g,x+15,H-38,4,28,S)}
    else R.covinhas(g,[x,y,w,h-4],10,.75,"rgba(255,255,255,.75)","rgba(70,68,60,.42)");
  },
  nomes(F,a,b,y){alto(g,"DOBRA",a,y+.5,6.6,{inclina:.22,peso:1.15});alto(g,"DINHA",b,y+.5,6.6,{inclina:.22,peso:1.15})}
})});
})();
