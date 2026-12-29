// ===== APARELHO METAL =====
// Alumínio escovado com serigrafia dos anos 80: filetes coloridos, parafusos e botões de borracha vermelha.
(()=>{
const R=BEZEL.real,{ARTE,CORACAO}=BEZEL.kit,AZUL="#1d2f5e",VERM="#a8322b",OURO="#b98a2e";
const filetes=(g,x,y,w)=>[[VERM,2],[OURO,1.3],[AZUL,.8]].reduce((p,[c,h])=>{g.fillStyle=c;g.fillRect(x,p,w,h);return p+h+1.3},y);
BEZEL.novo({id:"metal",separado:L=>L.tipo!=="pe"&&L.swipe.length===2,nome:"METAL",teclas:()=>({placa:"#97958f",cap:["#fbf9f3","#dedbd3","#aeaba3"],sinal:AZUL,capOn:["#ec6a58","#c23c30","#7d1c17"],sinalOn:"#ffe9df",letra:AZUL,luz:.7}),fisico:true,sempre:true,roda:R.rodinha({base:"#3a3c41",dente:"#8b8e94",marca:"#ff5a48"}),desenha:(g,i)=>R.monta(g,i,{
  forca:1,reflexo:.05,chanfro:1.8,borda:["#17181b","#1f2125","#8d8f93","#6d6f74"],tinta:()=>AZUL,
  botao:()=>({cap:["#ec6a58","#c23c30","#7d1c17"],sinal:"#ffe9df",poco:"#1a1b1e"}),
  corpo({S,W,H}){
    g.fillStyle=R.linear(g,0,0,W*.35,H,[[0,"#e9e7e1"],[.3,"#cfcdc7"],[.55,"#dddbd5"],[.8,"#bebcb6"],[1,"#aaa8a3"]]);g.fillRect(0,0,W,H);
    R.grao(g,0,0,W,H,S,.2,true);
    g.fillStyle=R.linear(g,0,0,W,H*.4,[[0,"rgba(255,255,255,0)"],[.38,"rgba(255,255,255,.26)"],[.7,"rgba(255,255,255,0)"],[.9,"rgba(255,255,255,.18)"],[1,"rgba(0,0,0,.08)"]]);g.fillRect(0,0,W,H);
  },
  fundo({S,W,H,X,Y,X2,Y2,tipo,fig}){
    if(tipo==="nada")return;
    if(tipo==="pe"){
      g.strokeStyle=AZUL;g.lineWidth=.9;R.ret(g,X-6,Y-6,332,212,3);g.stroke();
      if(fig&&fig.y1>120){ // painel azul com o nome e as duas figuras, como a placa de um portátil antigo
        const h=Math.min(112,fig.y1-46),y=fig.y1-h-4,w=fig.roda?W-X-44:W-2*X;R.ret(g,X-4,y,w,h,4);g.fillStyle=AZUL;g.fill();R.grao(g,X-4,y,w,h,S,.1,true);
        g.strokeStyle="#d9d6cd";g.lineWidth=.6;R.ret(g,X-1.5,y+2.5,w-5,h-5,2.6);g.stroke();
        const cx=X-4+w/2;R.texto(g,"DOBRADINHA",cx,y+h-29,17,"#efece2",{peso:1.05,inclina:.18});
        R.figura(g,ARTE.nori,cx-42,y+14,2.6,["#efece2",AZUL]);R.figura(g,ARTE.caju,cx+42,y+14,2.6,["#efece2",AZUL]);R.figura(g,CORACAO,cx,y+28,2.2,["#e2574a"]);
        R.texto(g,"JOGO DE DUPLA",W/2,y-14,5,AZUL,{peso:.9});filetes(g,X-4,y-15,86);filetes(g,X2-82,y-15,86);
        R.parafuso(g,9,9,3.4,S,.5);R.parafuso(g,W-9,9,3.4,S,1.1);
      }else if(fig)R.texto(g,"DOBRADINHA",X+(fig.roda?144:160),fig.y1-14,11,AZUL,{inclina:.18});
    }
  },
  polegar({S,tipo,H},[x,y,w,h],i){
    filetes(g,x,y-(tipo==="pe"?4:3),w);R.covinhas(g,[x,y+6,w,h-(tipo==="pe"?6:14)],tipo==="pe"?11:9,.62,"rgba(255,255,255,.85)","rgba(30,32,40,.6)");
    if(tipo==="pe")return;R.parafuso(g,i?x+w-3:x+4,H-7,2.6,S,i?1.2:.4);R.texto(g,i?"CAJU":"NORI",x+w/2+(i?-3:3),H-9,4.6,AZUL,{peso:.9});
  },
  nomes(F,a,b,y){R.texto(g,"DOBRA",a,y+.5,6.6,AZUL,{inclina:.18,peso:1.15});R.texto(g,"DINHA",b,y+.5,6.6,AZUL,{inclina:.18,peso:1.15})}
})});
})();
