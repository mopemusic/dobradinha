// npm i playwright && npx playwright install chromium
// node render.js                        -> saida/jogo.png, saida/jogo-fala-pulso.png e saida/editor.png
// node render.js jogo-volta-mantido     -> outro botão, no pulso ou mantido
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
(async()=>{fs.mkdirSync(path.join(__dirname,'saida'),{recursive:true});const b=await chromium.launch(),q=process.argv.slice(2);for(const m of q.length?q:['jogo','jogo-fala-pulso','editor']){const p=await b.newPage({viewport:{width:2340,height:1080}});p.on('pageerror',e=>console.log('ERRO',m,e.stack));
 await p.goto('file://'+path.join(__dirname,'mockup.html')+'#'+m);await p.waitForFunction(()=>document.title==='pronto',null,{timeout:50000});
 const r=await p.evaluate(()=>{ // telinha antes do vidro e da sombra x captura 1x, pixel a pixel
  const c=mk(320,200),g=c.getContext('2d');g.drawImage(ARTE[0],0,0);const a=g.getImageData(0,0,320,200).data,d=_raw.data;let dif=0;const cores=new Set;for(let y=0;y<SH;y++)for(let x=0;x<SW;x++){const i=(y*SW+x)*4,j=((y/EP|0)*320+(x/EP|0))*4;for(let q=0;q<3;q++)if(d[i+q]!==a[j+q]){dif++;break}cores.add(d[i]+','+d[i+1]+','+d[i+2])}
  let ap=0;const box=_apoios.map(o=>{const e=o.getContext('2d').getImageData(SX,SY,SW,SH).data;let x0=1e4,y0=1e4,x1=-1,y1=-1;for(let y=0;y<SH;y++)for(let x=0;x<SW;x++)if(e[(y*SW+x)*4+3]>40){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return [x0,y0,x1,y1].map(v=>+(v/EP).toFixed(1))});
  let vis;if(window._visor){const v=_visor.data;vis=0;for(let y=0;y<288;y++)for(let x=0;x<432;x++){const i=(y*432+x)*4,j=((y-y%4)*432+x-x%4)*4;if(v[i]!==v[j]||v[i+2]!==v[j+2])vis++}}
  return {escala:EP,telinha:[SX,SY,SW,SH],pixelsDiferentesDaCaptura:dif,cores:[...cores],apoiosEmPixelsDoJogo:box,visorForaDaGrade:vis}});
 fs.writeFileSync(path.join(__dirname,'saida',m+'.png'),Buffer.from((await p.evaluate(()=>cv.toDataURL())).split(',')[1],'base64'));console.log(m,JSON.stringify(r));await p.close()}await b.close()})()
