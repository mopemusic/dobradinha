// ===== APARELHO DOBRAVEL =====
// A DUPLA de verdade: metade azul-noite acetinada do Nori, metade azul-clara perolada da Caju, dobradiça de metal.
(()=>{
const R=BEZEL.real,{ARTE}=BEZEL.kit,NOITE="#14263a",CEU="#a9d2f5";
const lado=(x,F)=>x<F.X+160;
BEZEL.novo({id:"dobravel",separado:true,nome:"DOBRAVEL",teclas:c=>c?{placa:"#93c0e6",cap:["#e2f2ff","#b4d8f6","#86b4da"],sinal:NOITE,capOn:["#2f4d6b","#1b3149","#0c1826"],sinalOn:"#cfe8ff",letra:NOITE,luz:.6}:{placa:"#0e1c2c",cap:["#35516d","#1f3750","#101f30"],sinal:CEU,capOn:["#f2faff","#bfe0fa","#7fb0d9"],sinalOn:NOITE,letra:CEU,luz:.22},fisico:true,sempre:true,roda:R.rodinha({base:"#1a3048",dente:"#5f86a8",marca:"#d8eeff"}),desenha:(g,i)=>R.monta(g,i,{
  forca:1.1,reflexo:.045,chanfro:1.6,borda:["#04080d","#08111b","#dcefff","#86aac8"],tinta:(x,F)=>lado(x,F)?CEU:NOITE,
  botao:(a,x,F)=>lado(x,F)?{cap:["#e9f6ff",CEU,"#6e9fc8"],sinal:NOITE,poco:"#050b12",luz:.8}:{cap:["#3d5c7d","#1b3149","#0a1420"],sinal:"#cfe8ff",poco:"#5d83a5",luz:.45},
  corpo({S,W,H,X}){
    const s=X+160;g.fillStyle=R.linear(g,0,0,s*.5,H,[[0,"#24405c"],[.35,NOITE],[1,"#0a1522"]]);g.fillRect(0,0,s,H);
    g.fillStyle=R.linear(g,s,0,W,H,[[0,"#cfe8fc"],[.45,CEU],[1,"#7fb0d9"]]);g.fillRect(s,0,W-s,H);
    g.fillStyle=R.linear(g,s,0,W,H*.55,[[0,"rgba(255,255,255,0)"],[.5,"rgba(255,240,255,.4)"],[.62,"rgba(225,255,250,.18)"],[1,"rgba(255,255,255,0)"]]);g.fillRect(s,0,W-s,H);
    g.fillStyle=R.linear(g,0,0,s,H*.5,[[0,"rgba(160,205,255,.14)"],[.4,"rgba(160,205,255,0)"],[.7,"rgba(160,205,255,.07)"],[1,"rgba(160,205,255,0)"]]);g.fillRect(0,0,s,H);
    R.grao(g,0,0,W,H,S,.045);
  },
  fundo({S,W,H,X,Y,X2,Y2,tipo,fig,m}){
    const s=X+160,vinco=(y,h)=>{if(h<=0)return;g.fillStyle=R.linear(g,s-5,0,s+5,0,[[0,"rgba(0,0,0,0)"],[.45,"rgba(0,0,0,.6)"],[.5,"#000"],[.56,"rgba(0,0,0,.35)"],[1,"rgba(0,0,0,0)"]]);g.fillRect(s-5,y,10,h)};
    if(tipo==="pe"){
      const y=Y2+5,h=13;vinco(0,Y);vinco(y+h,0);
      g.fillStyle="#04070b";g.fillRect(0,y-1.6,W,h+3.2);
      const cil=(x,w)=>{R.ret(g,x,y,w,h,2);g.fillStyle=R.linear(g,0,y,0,y+h,[[0,"#59626d"],[.22,"#e8eef4"],[.38,"#a9b3bf"],[.7,"#4d5661"],[1,"#1c2229"]]);g.fill();R.grao(g,x,y,w,h,S,.12,true)};
      cil(-4,60);cil(58,W-116);cil(W-56,60);for(const x of [44,50,W-51,W-45]){g.fillStyle="rgba(0,0,0,.55)";g.fillRect(x,y,1,h);g.fillStyle="rgba(255,255,255,.4)";g.fillRect(x+1,y,.6,h)}
      g.fillStyle=R.linear(g,0,y+h,0,y+h+12,[[0,"rgba(0,0,0,.5)"],[1,"rgba(0,0,0,0)"]]);g.fillRect(0,y+h+1.6,W,12);
      if(fig){const t=fig.y1>120?19:11,y=fig.y1-t-3;const l=R.largura("DOBRA",t),r=R.largura("DINHA",t);R.texto(g,"DOBRA",s-l/2-t*.16,y,t,CEU,{peso:1.1});R.texto(g,"DINHA",s+r/2+t*.16,y,t,NOITE,{peso:1.1});
        if(fig.y1>120){ // coração partido ao meio, em relevo: cada um mora no lado do outro
          const q=Math.min(46,(y-26)/2.1),cx=s,cy=y-16-q*1.75;
          const cora=()=>{g.beginPath();g.moveTo(cx,cy+q*1.7);g.bezierCurveTo(cx-q*2.3,cy+q*.35,cx-q*1.5,cy-q*1.15,cx,cy-q*.18);g.bezierCurveTo(cx+q*1.5,cy-q*1.15,cx+q*2.3,cy+q*.35,cx,cy+q*1.7);g.closePath()};
          for(const [x,w,c0,c1,f,b] of [[0,s,"#eaf6ff","#8dbde4","rgba(0,0,0,.7)",1],[s,W-s,"#2d4c6b","#0c1826","rgba(20,50,80,.55)",0]]){g.save();g.beginPath();g.rect(x,0,w,Y);g.clip();g.shadowColor=f;g.shadowBlur=5*S;g.shadowOffsetX=1.4*S;g.shadowOffsetY=2.4*S;cora();g.fillStyle=R.linear(g,cx-q,cy-q,cx+q,cy+q*1.6,[[0,c0],[1,c1]]);g.fill();g.shadowColor="transparent";g.lineWidth=.9;g.strokeStyle=b?"rgba(255,255,255,.9)":"rgba(150,195,235,.5)";g.stroke();g.restore()}
          vinco(cy-q*.2,q*1.9);const k=Math.max(1.4,q/22);R.figura(g,ARTE.nori,cx-q*.62,cy-k*3,k,[NOITE,"#d9eefd"]);R.figura(g,ARTE.caju,cx+q*.62,cy-k*3,k,["#0a1420",CEU]);
          R.furos(g,X+4,Y-60,4,8,6.4,1.5,S);
        }
      }
    }else{vinco(0,Y);vinco(Y2,H-Y2);
      for(const [y,h] of [[-3,m.cima+1],[Y2+2,m.baixo+3]])if(h>6){R.ret(g,s-34,y,68,h,2);g.fillStyle=R.linear(g,s-34,0,s+34,0,[[0,"#2c343d"],[.5,"#c9d3dd"],[1,"#59636e"]]);g.fill();for(let i=1;i<12;i++){g.fillStyle="rgba(0,0,0,.4)";g.fillRect(s-34+i*5.7,y,.9,h)}}}
  },
  polegar({S,tipo,X,W},[x,y,w,h],i){
    const met=(a,z,b)=>{ // descanso rebaixado com o retrato do dono impresso
      const [x,y,w,h]=a;R.rebaixo(g,x,y,w,h,9,S,b?"#9cc8ec":"#0e1c2c");const k=w>90?2.2:1.35,cx=x+w/2,cy=y+h/2-10*k;
      R.covinhas(g,[x+2,y+3,w-4,h-6],9,.6,b?"rgba(255,255,255,.8)":"rgba(140,190,235,.2)",b?"rgba(40,80,115,.45)":"rgba(0,0,0,.6)",[cx,cy+12*k,18*k]);R.figura(g,ARTE[z],cx,cy,k,b?[NOITE,CEU]:[CEU,NOITE]);R.texto(g,z.toUpperCase(),cx,cy+20*k,4.6*(k>2?1.4:1),b?NOITE:CEU,{peso:.95})};
    if(tipo==="pe"){const s=X+160;met([x,y,s-x-4,h],"nori",0);met([s+4,y,x+w-s-4,h],"caju",1)}else met([x,y,w,h],i?"caju":"nori",i);
  },
  nomes(F,a,b,y){R.texto(g,"DOBRA",a,y+.5,6.4,CEU,{peso:1.15});R.texto(g,"DINHA",b,y+.5,6.4,NOITE,{peso:1.15})}
})});
})();
