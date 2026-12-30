// node camadas.js [pasta] -> camadas prontas a 3 px por dp (corpo, luzes) e 6 px por dp (artes), com posições em camadas.json
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');const DIR=path.resolve(process.argv[2]||path.join(__dirname,'../camadas'));
(async()=>{for(const d of['','corpo','luz','artes','selos'])fs.mkdirSync(path.join(DIR,d),{recursive:true});const b=await chromium.launch(),J={px_por_dp:{corpo:3,luz:3,artes:6,selos:12},corpo:[],luz:[],artes:[]};
const pg=await b.newPage({viewport:{width:2340,height:1080}});pg.on('pageerror',e=>console.log('ERRO',e.message));
const abre=async(m,q)=>{await pg.goto('about:blank');await pg.goto('file://'+path.join(__dirname,'mockup.html')+'?'+q+'#'+m);await pg.waitForFunction(()=>document.title==='pronto',null,{timeout:60000})};
// as páginas são recarregadas; os pixels ficam guardados aqui, em Buffer
const pega=async()=>Buffer.from((await pg.evaluate(()=>{const d=G.getImageData(0,0,W,H).data;let s='';for(let i=0;i<d.length;i+=32768)s+=String.fromCharCode.apply(null,d.subarray(i,i+32768));return btoa(s)})),'base64');
const grava=async(nome,px,w,h,tipo='image/webp',q=.94)=>{const u=await pg.evaluate(([s,w,h,t,q])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),b=atob(s);for(let i=0;i<b.length;i++)im.data[i]=b.charCodeAt(i);g.putImageData(im,0,0);return c.toDataURL(t,q)},[Buffer.from(px).toString('base64'),w,h,tipo,q]);fs.writeFileSync(path.join(DIR,nome),Buffer.from(u.split(',')[1],'base64'))};
const LW=2340,LH=1080,dp=v=>Math.round(v/3*100)/100;
// luz = aceso menos apagado, em sRGB, sobre preto: somada com 'lighter' devolve o aceso
const luz=async(nome,off,on,extra)=>{const o=Buffer.alloc(LW*LH*4);let x0=LW,y0=LH,x1=-1,y1=-1;for(let i=0;i<o.length;i+=4){let m=0;for(let q=0;q<3;q++){const v=Math.max(0,on[i+q]-off[i+q]);o[i+q]=v;m=Math.max(m,v)}o[i+3]=255;if(m>2){const k=i/4,x=k%LW,y=k/LW|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}
 const w=x1-x0+1,h=y1-y0+1,c=Buffer.alloc(w*h*4);for(let y=0;y<h;y++)o.copy(c,y*w*4,((y+y0)*LW+x0)*4,((y+y0)*LW+x0+w)*4);await grava('luz/'+nome+'.webp',c,w,h);J.luz.push({arquivo:'luz/'+nome+'.webp',x_dp:dp(x0),y_dp:dp(y0),largura_dp:dp(w),altura_dp:dp(h),...extra})};
for(const m of['jogo','editor']){const Z='luz=0&sinal=apagado&tecla=';
 await abre(m,Z+'&fundo=black');const pr=await pega();const R=await pg.evaluate(()=>[[SX,SY,SW,SH],...(ED?[[VI.x,VI.y,VI.w,VI.h]]:[])]);const bt=await pg.evaluate(()=>Object.keys(LUGAR)),te=await pg.evaluate(()=>ED?TECLAS.map(t=>t.n):[]);
 await abre(m,Z+'&fundo=white');const br=await pega();
 // sobre a telinha: transparência recuperada das duas versões (fundo preto e branco)
 const base=Buffer.from(pr);for(const[X,Y,w,h]of R)for(let y=Y;y<Y+h;y++)for(let x=X;x<X+w;x++){const i=(y*LW+x)*4,a=Math.max(0,Math.min(255,255-(br[i]-pr[i]+br[i+1]-pr[i+1]+br[i+2]-pr[i+2])/3));base[i+3]=a;for(let q=0;q<3;q++)base[i+q]=a>1?Math.min(255,pr[i+q]*255/a):0}
 await grava(`corpo/corpo-${m}.webp`,base,LW,LH,'image/webp',.95);J.corpo.push({arquivo:`corpo/corpo-${m}.webp`,janelas_dp:R.map(r=>r.map(dp))});
 // sem a marca vermelha da rodinha, que muda de lugar
 await abre(m,Z+'&fundo=black&marca=9');const sm=await pega();await abre(m,'luz=1&sinal=apagado&tecla=&fundo=black&marca=9');await luz('telinha-'+m,sm,await pega(),{quando:'opacidade = claridade atual da telinha'});
 // as outras luzes são medidas com a telinha acesa: no uso normal a soma devolve o mockup
 const Y='luz=1&sinal=apagado&tecla=&fundo=black';await abre(m,Y);const ac=await pega();
 if(m==='jogo'){await abre(m,'luz=1&sinal=procurando&tecla=&fundo=black');const v=await pega();await luz('conexao-voce',ac,v,{quando:'conexão: você'});await abre(m,'luz=1&sinal=conectados&tecla=&fundo=black');await luz('conexao-outra',v,await pega(),{quando:'conexão: a outra pessoa'})}
 for(const n of bt){if(m==='editor'&&n==='volta')continue;for(const s of['pulso','mantido']){await abre(`${m}-${n}-${s}`,Y);await luz(`botao-${n}-${s}`,ac,await pega(),{quando:s})}}
 for(const n of te){await abre(m,`luz=1&sinal=apagado&tecla=${n}&fundo=black`);await luz('tecla-'+n.toLowerCase(),ac,await pega(),{quando:'tecla escolhida'})}
 if(m==='jogo'){ // rodinha: 21 posições da marca, lado a lado, da mais alta à mais baixa
  await abre(m,Z);const r=await pg.evaluate(()=>{const x=RODA.x-4,y=RODA.y-4,w=RODA.w+8,h=RODA.h+8,o=mk(w*21,h),z=o.getContext('2d');for(let i=0;i<21;i++){MARCA=.06+.88*i/20;G.drawImage(METALNU,x,y,w,h,x,y,w,h);roda();const im=G.getImageData(x,y,w,h);ilumina(im.data,w,h,x,y);z.putImageData(im,i*w,0)}return[o.toDataURL('image/webp',.95),[x,y,w,h]]});
  fs.writeFileSync(path.join(DIR,'corpo/rodinha.webp'),Buffer.from(r[0].split(',')[1],'base64'));J.rodinha={arquivo:'corpo/rodinha.webp',posicoes:21,x_dp:dp(r[1][0]),y_dp:dp(r[1][1]),largura_dp:dp(r[1][2]),altura_dp:dp(r[1][3])}}
 // artes separadas, já com a tinta e a luz ambiente certas
 await abre(m,'luz=0');const A=await pg.evaluate(m=>{const Z=2,out=[],r1=v=>Math.round(v*100)/100,corta=(c,n,tipo)=>{const g=c.getContext('2d',{willReadFrequently:true}),d=g.getImageData(0,0,c.width,c.height).data;let x0=1e5,y0=1e5,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>2){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   const o=mk(x1-x0+1,y1-y0+1);o.getContext('2d').drawImage(c,-x0,-y0);const pr=n.startsWith('nori')?'esquerda':n.startsWith('caju')?'direita':'centro',bx=pr==='esquerda'?SX:pr==='direita'?SX+SW:SX+SW/2;out.push([n,o.toDataURL('image/webp',.95),{tipo,ancora_na_telinha:[pr,'baixo'],x_dp_da_ancora:r1((x0/Z-bx)/3),y_dp_da_ancora:r1((y0/Z-SY-SH)/3),largura_dp:r1(o.width/6),altura_dp:r1(o.height/6)}])};
  artes().forEach(([a,q],i)=>{const n=['titulo','nori','caju'][i]+'-'+m,c=mk(W*Z,H*Z),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(a,...q.map(v=>v*Z));const im=g.getImageData(0,0,W*Z,H*Z);ilumina(im.data,W*Z,H*Z,0,0,true,Z);g.putImageData(im,0,0);corta(c,n,'arte');
   const s=mk(W*Z,H*Z),z=s.getContext('2d',{willReadFrequently:true});z.imageSmoothingQuality='high';z.drawImage(_apoios[i],0,0,W*Z,H*Z);const e=z.getImageData(0,0,W*Z,H*Z),d=e.data;for(let k=3;k<d.length;k+=4)if(d[k])d[k]=Math.max(0,Math.min(255,(d[k]-127)*2.2+127));z.putImageData(e,0,0);corta(s,n+'-apoio','apoio')});
  const velho=mk,vd=desbota,F=4,sel=[];let grande;desbota=()=>{};mk=(w,h)=>{const c=velho(w*F,h*F);c.getContext('2d').scale(F,F);grande=c;return c};const sv=G.getImageData(0,0,W,H);simbolos();G.putImageData(sv,0,0);mk=velho;desbota=vd;
  const p=(n,cx,y)=>{const o=mk(SELO*F,SELO*F);o.getContext('2d').drawImage(grande,-(Math.round(cx)-SELO/2)*F,-Math.round(y)*F);sel.push(['selo-'+n,o.toDataURL()])};for(const b in LUGAR)p(b,LUGAR[b][0],LUGAR[b][1]+SELOY*D);p('contraste',RODA.x+RODA.w/2,RODA.y+RODA.h+3*D);p('ondas',W/2,(VIDROS[VI_PADRAO].h+3)*D);
  if(ED)for(const t of TECLAS){const c=mk(100,100);carimbo(c.getContext('2d'),t.d,50,50,false);sel.push(['tecla-'+t.n.toLowerCase(),c.toDataURL()])}return{out,sel}},m);
 for(const[n,u,i]of A.out){fs.writeFileSync(path.join(DIR,'artes',n+'.webp'),Buffer.from(u.split(',')[1],'base64'));J.artes.push({arquivo:`artes/${n}.webp`,...i})}for(const[n,u]of A.sel)fs.writeFileSync(path.join(DIR,'selos',n+'.png'),Buffer.from(u.split(',')[1],'base64'))}
fs.writeFileSync(path.join(DIR,'camadas.json'),JSON.stringify(J,null,1));await b.close()})()
