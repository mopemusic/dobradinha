// node camadas.js -> ../camadas/*.png e ../camadas/camadas.json. Artes e apoios a 6 px por dp, selos e pictogramas maiores
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');const DIR=path.join(__dirname,'../camadas');
(async()=>{fs.mkdirSync(DIR,{recursive:true});const b=await chromium.launch(),J={px_por_dp:6,telinha_dp:null,camadas:[]};
const salva=(n,u)=>fs.writeFileSync(path.join(DIR,n+'.png'),Buffer.from(u.split(',')[1],'base64'));
for(const m of['jogo','editor']){const p=await b.newPage({viewport:{width:2340,height:1080}});p.on('pageerror',e=>console.log('ERRO',e.message));await p.goto('file://'+path.join(__dirname,'mockup.html')+'#'+m);await p.waitForFunction(()=>document.title==='pronto',null,{timeout:60000});
 const R=await p.evaluate(m=>{const Z=2,nomes=['titulo','nori','caju'],out=[],r1=v=>Math.round(v*100)/100;
  const corta=(c,nome,extra)=>{const g=c.getContext('2d',{willReadFrequently:true}),d=g.getImageData(0,0,c.width,c.height).data;let x0=1e5,y0=1e5,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>2){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
   const o=mk(x1-x0+1,y1-y0+1);o.getContext('2d').drawImage(c,-x0,-y0);const k=1/(Z*D),e=SX/D,f=(SX+SW)/D,ch=(SY+SH)/D,X=x0*k,Y=y0*k,w=o.width*k,h=o.height*k;
   const pr=nome.startsWith('nori')?'esquerda':nome.startsWith('caju')?'direita':'centro',bx=pr==='esquerda'?e:pr==='direita'?f:(e+f)/2;
   out.push([nome,o.toDataURL(),{arquivo:nome+'.png',tipo:extra,ancora_na_telinha:[pr,'baixo'],x_dp_da_ancora:r1(X-bx),y_dp_da_ancora:r1(Y-ch),largura_dp:r1(w),altura_dp:r1(h)}])};
  artes().forEach(([a,q,l,mg],i)=>{const n=nomes[i]+'-'+m;
   const c=mk(W*Z,H*Z),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(a,...q.map(v=>v*Z));corta(c,n,'arte');
   const s=mk(W*Z,H*Z),z=s.getContext('2d',{willReadFrequently:true});z.imageSmoothingQuality='high';z.drawImage(_apoios[i],0,0,W*Z,H*Z);const im=z.getImageData(0,0,W*Z,H*Z),d=im.data;for(let k=3;k<d.length;k+=4)if(d[k])d[k]=Math.max(0,Math.min(255,(d[k]-127)*2.2+127));z.putImageData(im,0,0);corta(s,n+'-apoio','apoio')});
  // selos: o mesmo desenho, 12 px por dp, tinta cheia (o desgaste vem do metal, na hora de imprimir)
  const guarda=desbota,velho=mk;let grande;desbota=()=>{};const F=4;
  mk=(w,h)=>{const c=velho(w*F,h*F);c.getContext('2d').scale(F,F);grande=c;return c};const sv=G.getImageData(0,0,W,H);simbolos();G.putImageData(sv,0,0);mk=velho;desbota=guarda;
  const pega=(n,cx,y)=>{const o=mk(SELO*F,SELO*F);o.getContext('2d').drawImage(grande,-(Math.round(cx)-SELO/2)*F,-Math.round(y)*F);out.push(['selo-'+n,o.toDataURL(),null])};
  for(const b in LUGAR)pega(b,LUGAR[b][0],LUGAR[b][1]+SELOY*D);if(!ED){pega('contraste',RODA.x+RODA.w/2,RODA.y+RODA.h+3*D);
   const P=marca(),k=.3,M=P.compose({under:0,reg:[0,0]}),c=mk(W*Z,H*Z),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(M,(W-MR*D-P.larg*k-20*k)*Z,(H-MB*D-92*k)*Z,720*k*Z,130*k*Z);corta(c,'marca','marca');
   const i=out[out.length-1][2];i.ancora_no_aparelho=['direita','baixo'];i.x_dp_da_ancora=r1(i.x_dp_da_ancora+(SX+SW/2)/D-W/D);i.y_dp_da_ancora=r1(i.y_dp_da_ancora+(SY+SH)/D-H/D);i.opacidade=.8;delete i.ancora_na_telinha}
  if(ED)for(const t of TECLAS)for(const l of[0,1]){const c=mk(100,100);carimbo(c.getContext('2d'),t.d,50,50,!!l);out.push(['tecla-'+t.n.toLowerCase()+(l?'-aceso':''),c.toDataURL(),null])}
  return{out,tel:[SX/D,SY/D,SW/D,SH/D].map(r1)}},m);
 J.telinha_dp=R.tel;for(const[n,u,i]of R.out){salva(n,u);if(i)J.camadas.push(i)}await p.close()}
fs.writeFileSync(path.join(DIR,'camadas.json'),JSON.stringify(J,null,1));await b.close()})()
