// node arte/aparelho/assa.js  ->  src/aparelho.json: as peças do mockup prontas para o jogo, a Q pixels por dp.
// Só precisa rodar de novo se mudar algum desenho em fontes/ ou camadas/. Botões, teclas e parafusos saem "sem luz"
// (a cor do material): quem ilumina é o jogo. As artes, a marca e o vidro já saem com a luz do ambiente.
const {chromium}=require("playwright"),fs=require("fs"),path=require("path"),Q=4.5;
(async()=>{const b=await chromium.launch(),out={img:{},pos:{},carimbo:{}},cam=JSON.parse(fs.readFileSync(__dirname+"/camadas/camadas.json","utf8"));
for(const m of ["jogo","editor"]){
  const p=await b.newPage({viewport:{width:2340,height:1080}});p.on("pageerror",e=>{throw e});await p.goto("file://"+path.join(__dirname,"fontes/mockup.html")+"?tecla=&sinal=apagado#"+m);await p.waitForFunction(()=>document.title==="pronto",null,{timeout:90000});
  const r=await p.evaluate(([m,Q])=>{
    const o={},pos={},webp=(c,q=.86)=>c.toDataURL("image/webp",q);
    // Desenha a mesma peça sobre dois cinzas: do contraste entre eles sai a transparência, e a peça serve em qualquer metal.
    const solta=(w,h,f,lo=120,hi=220)=>{const [A,B]=[lo,hi].map(v=>{const im=new ImageData(w,h);for(let i=0;i<im.data.length;i+=4){im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}f(im);return im.data}),mid=(lo+hi)/2;
      const c=mk(w,h),g=c.getContext("2d"),r=g.createImageData(w,h),D=r.data;
      for(let i=0;i<D.length;i+=4){let t=0;for(let k=0;k<3;k++)t+=B[i+k]-A[i+k];t/=3*(hi-lo);let a=1-t;
        if(a>.012){for(let k=0;k<3;k++)D[i+k]=((A[i+k]+B[i+k])/2-mid*t)/a;D[i+3]=a*255}
        else{const l=((A[i]+B[i])/2-mid)/(255-mid);if(l>.012){D[i]=D[i+1]=D[i+2]=255;D[i+3]=l*255}}}
      g.putImageData(r,0,0);return c};
    const z=Q/3,L=96*z;
    for(const id of m==="jogo"?["volta","pausa","fala"]:["refaz"])for(const [n,e] of [["",false],["-pulso","pulso"],["-mantido","mantido"]])o["b-"+id+n]=webp(solta(L,L,im=>contato(im,L,L,L/2,L/2,id,e,z)));
    if(m==="editor"){
      const lado=LT*3,M=8,T=lado+2*M;for(const on of [0,1])o["tecla"+(on?"-on":"")]=webp(solta(T,T,im=>{ // a função escreve numa imagem de 2340 de largura
        const G2=new ImageData(W,T);for(let y=0;y<T;y++)G2.data.set(im.data.subarray(y*T*4,(y+1)*T*4),y*W*4);tecla(G2,M,M,lado,lado,!!on);for(let y=0;y<T;y++)im.data.set(G2.data.subarray(y*W*4,(y*W+T)*4),y*T*4)}));
    }else{
      [.42,1.18,.86,.12].forEach((a,i)=>{G.setTransform(1,0,0,1,0,0);G.clearRect(0,0,100,100);G.setTransform(z,0,0,z,0,0);parafuso(18,18,a);const c=mk(36*z,36*z);c.getContext("2d").drawImage(cv,0,0);G.setTransform(1,0,0,1,0,0);o["parafuso"+i]=webp(c,.9)});
      // vidro fumê com as lâmpadas apagadas; cada lâmpada acesa é só a luz que ela soma, sobre preto
      const vw=72*Q,vh=38*Q,ox=W/2-36*3,V=VIDROS[VI_PADRAO],faz=(im,s)=>vidro(im,vw,vh,ox,0,z,V,s),lisa=(s)=>{const im=new ImageData(vw,vh);for(let i=0;i<im.data.length;i+=4){im.data[i]=im.data[i+1]=im.data[i+2]=116;im.data[i+3]=255}faz(im,s);return im.data};
      o.vidro=webp(solta(vw,vh,im=>faz(im,[0,0]),80,150),.9);const e=[[0,0],[1,0],[1,1]].map(lisa);
      ["voce","outra"].forEach((n,k)=>{const c=mk(vw,vh),g=c.getContext("2d"),im=g.createImageData(vw,vh);for(let i=0;i<im.data.length;i+=4){for(let q=0;q<3;q++){const d=e[k+1][i+q]-e[k][i+q];im.data[i+q]=d>2?d:0}im.data[i+3]=255}g.putImageData(im,0,0);o["conexao-"+n]=webp(c,.9)});
      // marca, com a tinta já no escuro
      const M=marca(),k=.3*Q/3,c=mk(Math.ceil(M.larg*k+14*k),Math.ceil(96*k)),g=c.getContext("2d");g.imageSmoothingQuality="high";const a=M.compose({under:0,reg:[0,0]});g.drawImage(a,-13*k,-13*k,720*k*a.width/720/(a.width/720),130*k);
      const im=g.getImageData(0,0,c.width,c.height);ilumina(im.data,c.width,c.height,2000,1000,true,z);g.putImageData(im,0,0);o.marca=webp(c,.9);pos.marca=[(W-MR*3-M.larg*.3-20*.3+13*.3-W)/3,(H-MB*3-72*.3-20*.3+13*.3-H)/3,c.width/Q,c.height/Q];
    }
    return {o,pos}},[m,Q]);Object.assign(out.img,r.o);Object.assign(out.pos,r.pos);
  if(m==="editor")out.carimbo=await p.evaluate(()=>{const r={};for(const t of TECLAS)r[t.n.toLowerCase()]=t.d;r.simbolos=PX.SIMBOLOS;return r});
  await p.close();
}
const p=await b.newPage();
for(const c of cam.artes){
  const u="data:image/webp;base64,"+fs.readFileSync(__dirname+"/camadas/"+c.arquivo).toString("base64"),n=c.arquivo.replace("artes/","").replace(".webp","");
  out.img[n]=await p.evaluate(async([u,w,h,q])=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement("canvas");c.width=Math.round(w);c.height=Math.round(h);const g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(i,0,0,c.width,c.height);return c.toDataURL("image/webp",q)},[u,c.largura_dp*Q,c.altura_dp*Q,c.tipo==="arte"?.84:.8]);
  out.pos[n]=[c.x_dp_da_ancora,c.y_dp_da_ancora,c.largura_dp,c.altura_dp];
}
fs.writeFileSync(__dirname+"/../../src/aparelho.json",JSON.stringify(out));
console.log(Object.keys(out.img).map(k=>k+" "+Math.round(out.img[k].length/1024)).join(", "));console.log(out.pos.marca,"total",Math.round(JSON.stringify(out).length/1024)+" KB");await b.close()})();
