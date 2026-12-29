// ===== COMPARTILHAR ===== código da fase, QR Code, leitor e coleção
// ---- Fase ↔ código. Bits: versão, nome, paredes (22×13), listas, conferência.
const LETTERS=" "+CHARS, CODE=/DOBRA1\.[A-Za-z0-9_-]{40,}/, B64="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
// Campos depois da posição: [bits, valor mínimo]
const PARTS=[["boxes"],["buttons"],["doors",[7,-1],[3,0]],["plates",[2,0]],["gates",[2,0],[7,0],[1,0]],["keys",[2,0]],["locks",[2,0]],["holes"],["river",[2,0]]];
const crc=b=>{let c=0xffff;for(const x of b){c^=x<<8;for(let i=0;i<8;i++)c=c&0x8000?(c<<1^0x1021)&0xffff:c<<1&0xffff}return c};
const PARTS1=[PARTS[0],PARTS[1],["doors",[7,-1]],["goals",[2,1]],...PARTS.slice(3)]; // códigos feitos até a 1.10
function encodeLevel(level){
  const l=cleanLevel(level);if(!l)return null;
  const bits=[],put=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push(v>>i&1)},count=n=>{while(n>15){put(16|n&15,5);n>>=4}put(n,5)},pos=p=>put(p[0]+1+p[1]*22,9);
  put(2,4);const name=Array.from(l.name);put(name.length,5);name.forEach(c=>put(LETTERS.indexOf(c),7));
  const grid=new Uint8Array(286),odd=[];
  for(const w of l.walls){
    const [x,y,a,b]=w;if(x%16||y%16||a%16||(b%16&&y+b!==200)){odd.push(w);continue}
    for(let i=x/16;i<(x+a)/16;i++)for(let j=y/16;j<(y+b)/16;j++)if(i>=-1&&i<=20&&j>=0&&j<=12)grid[i+1+j*22]=1;
  }
  grid.forEach(v=>bits.push(v));count(odd.length);odd.forEach(w=>w.forEach(v=>put(v+64,10)));
  l.players.forEach(pos);
  for(const [k,...f] of PARTS){count(l[k].length);for(const p of l[k]){pos(p);f.forEach(([n,min],i)=>put(p[2+i]-min,n))}}
  while(bits.length%8)bits.push(0);
  const bytes=[];for(let i=0;i<bits.length;i+=8)bytes.push(parseInt(bits.slice(i,i+8).join(""),2));
  const c=crc(bytes);bytes.push(c>>8,c&255);
  let out="";for(let i=0;i<bytes.length;i+=3){const n=bytes[i]<<16|(bytes[i+1]||0)<<8|(bytes[i+2]||0),k=Math.min(3,bytes.length-i);for(let j=0;j<=k;j++)out+=B64[n>>18-6*j&63]}
  return "DOBRA1."+out;
}
function decodeLevel(text){
  const m=CODE.exec(String(text||""));if(!m)return null;
  const bytes=[];let acc=0,have=0;for(const ch of m[0].slice(7)){acc=(acc<<6|B64.indexOf(ch))&0xffffff;have+=6;if(have>=8){have-=8;bytes.push(acc>>have&255)}}
  if(bytes.length<45||crc(bytes.slice(0,-2))!==(bytes[bytes.length-2]<<8|bytes[bytes.length-1]))return null;
  let at=0;const end=(bytes.length-2)*8,get=n=>{let v=0;while(n--){if(at>=end)throw Error("curto");v=v<<1|bytes[at>>3]>>7-(at&7)&1;at++}return v};
  const count=()=>{let n=0,s=0,v;do{v=get(5);n|=(v&15)<<s;s+=4}while(v&16&&s<16);return n},pos=()=>{const v=get(9);return [v%22-1,Math.floor(v/22)]},times=(n,f)=>{const a=[];while(n-->0)a.push(f());return a};
  try{
    const v=get(4);if(v!==1&&v!==2)return null;
    const l={name:times(get(5),()=>LETTERS[get(7)]||"").join(""),walls:[]},grid=times(286,()=>get(1));
    for(let y=0;y<13;y++)for(let x=0;x<22;x++){ // junta as paredes em retângulos
      if(!grid[x+y*22])continue;let w=1,h=1;while(x+w<22&&grid[x+w+y*22])w++;
      while(y+h<13&&times(w,()=>0).every((_,i)=>grid[x+i+(y+h)*22]))h++;
      for(let i=0;i<w;i++)for(let j=0;j<h;j++)grid[x+i+(y+j)*22]=0;
      l.walls.push([x*16-16,y*16,w*16,Math.min(h*16,200-y*16)]);
    }
    times(count(),()=>times(4,()=>get(10)-64)).forEach(w=>l.walls.push(w));
    l.players=[pos(),pos()];
    for(const [k,...f] of v===1?PARTS1:PARTS)l[k]=times(count(),()=>pos().concat(f.map(([n,min])=>get(n)+min)));
    return cleanLevel(l);
  }catch(e){return null}
}
// ---- Gerador de QR Code (modo byte, correção M; L quando a fase é enorme)
const QR_EC={L:[7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],M:[10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28]};
const QR_BL={L:[1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],M:[1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49]};
function qrMatrix(text){
  const data=Array.from(text,c=>c.charCodeAt(0)&255);
  const raw=v=>{let r=(16*v+128)*v+64;if(v>1){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>6)r-=36}return r>>3};
  let v=0,ec="M",cap;
  for(const e of ["M","L"]){for(v=1;v<=40;v++){cap=raw(v)-QR_EC[e][v-1]*QR_BL[e][v-1];if(data.length+(v<10?2:3)<=cap)break}ec=e;if(v<=(e==="M"?22:40))break}
  if(v>40)return null;
  // dados
  const bits=[],put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>i&1)};put(4,4);put(data.length,v<10?8:16);data.forEach(b=>put(b,8));put(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
  const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(""),2));for(let p=0xEC;cw.length<cap;p^=0xEC^0x11)cw.push(p);
  // correção de erros
  const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>>7)*0x11D;z^=(y>>>i&1)*x}return z&255};
  const n=QR_EC[ec][v-1],blocks=QR_BL[ec][v-1],gen=[];for(let i=1;i<n;i++)gen.push(0);gen.push(1);let root=1;
  for(let i=0;i<n;i++){for(let j=0;j<n;j++){gen[j]=mul(gen[j],root);if(j+1<n)gen[j]^=gen[j+1]}root=mul(root,2)}
  const total=raw(v),short=blocks-total%blocks,size=Math.floor(total/blocks),parts=[];
  for(let i=0,k=0;i<blocks;i++){const d=cw.slice(k,k+size-n+(i<short?0:1));k+=d.length;const r=gen.map(()=>0);for(const b of d){const f=b^r.shift();r.push(0);gen.forEach((g,j)=>r[j]^=mul(g,f))}parts.push([d,r])}
  const out=[];for(let i=0;i<=size-n;i++)parts.forEach(p=>{if(i<p[0].length)out.push(p[0][i])});for(let i=0;i<n;i++)parts.forEach(p=>out.push(p[1][i]));
  // desenho
  const N=v*4+17,M=Array.from({length:N},()=>new Uint8Array(N)),F=Array.from({length:N},()=>new Uint8Array(N)),set=(x,y,b)=>{if(x>=0&&y>=0&&x<N&&y<N){M[y][x]=b?1:0;F[y][x]=1}};
  for(let i=0;i<N;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  for(const [cx,cy] of [[3,3],[N-4,3],[3,N-4]])for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const d=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,d!==2&&d!==4)}
  if(v>1){
    const k=Math.floor(v/7)+2,step=v===32?26:Math.ceil((v*4+4)/(k*2-2))*2,at=[6];for(let p=N-7;at.length<k;p-=step)at.splice(1,0,p);
    at.forEach((a,i)=>at.forEach((b,j)=>{if((i===0&&j===0)||(i===0&&j===k-1)||(i===k-1&&j===0))return;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)set(a+x,b+y,Math.max(Math.abs(x),Math.abs(y))!==1)}));
  }
  const format=mask=>{const d=(ec==="M"?0:1)<<3|mask;let r=d;for(let i=0;i<10;i++)r=r<<1^(r>>>9)*0x537;const b=(d<<10|r)^0x5412,g=i=>b>>>i&1;
    for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
    for(let i=0;i<8;i++)set(N-1-i,8,g(i));for(let i=8;i<15;i++)set(8,N-15+i,g(i));set(8,N-8,1)};
  format(0);
  if(v>6){let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>>11)*0x1F25;const b=v<<12|r;for(let i=0;i<18;i++){const a=N-11+i%3,c=Math.floor(i/3);set(a,c,b>>>i&1);set(c,a,b>>>i&1)}}
  let i=0;for(let right=N-1;right>=1;right-=2){if(right===6)right=5;for(let k=0;k<N;k++)for(let j=0;j<2;j++){const x=right-j,y=(right+1&2)===0?N-1-k:k;if(!F[y][x]&&i<out.length*8){M[y][x]=out[i>>3]>>>7-(i&7)&1;i++}}}
  const MASK=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
  const flip=m=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!F[y][x]&&MASK[m](x,y)===0)M[y][x]^=1};
  const cost=()=>{let c=0,dark=0;for(let y=0;y<N;y++){let a=0,b=0;for(let x=0;x<N;x++){dark+=M[y][x];a=x&&M[y][x]===M[y][x-1]?a+1:1;b=x&&M[x][y]===M[x-1][y]?b+1:1;c+=(a===5?3:a>5?1:0)+(b===5?3:b>5?1:0);if(x&&y&&M[y][x]===M[y-1][x]&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x-1])c+=3}}return c+Math.floor(Math.abs(dark*20/N/N-10))*10};
  let best=0,low=1e9;for(let m=0;m<8;m++){flip(m);format(m);const c=cost();if(c<low){low=c;best=m}flip(m)}flip(best);format(best);
  return M;
}
function drawQR(canvas,M,px){
  const n=M.length+8;canvas.width=canvas.height=n*px;const g=canvas.getContext("2d");g.fillStyle=LIGHT;g.fillRect(0,0,n*px,n*px);g.fillStyle=DARK;
  M.forEach((row,y)=>row.forEach((b,x)=>{if(b)g.fillRect((x+4)*px,(y+4)*px,px,px)}));
}
// ---- Coleção: fases dos amigos que a pessoa jogou ou leu
function findLevel(def){const code=encodeLevel(def);for(const list of ["levels","custom","friends"]){const i=project[list].findIndex(l=>encodeLevel(l)===code);if(i>=0)return {list,i,old:true}}return null}
function collect(def){
  const l=cleanLevel(def),had=l&&findLevel(l);if(!l||had)return had;
  if(project.friends.length>=300)return null;
  project.friends.push(Object.assign(copy(l),{id:newId(),next:{},pos:freeSlot(project.friends)}));
  store.set("projeto:"+PID,project);editor.forget();return {list:"friends",i:project.friends.length-1,old:false};
}
// Fase da História que mudou numa versão nova: troca a salva, só se a pessoa não mexeu nela.
function refreshShipped(){
  let any=false;
  for(const o of ORIGINAL.levels)if(o.was){const l=project.levels.find(x=>x.id===o.id);if(l&&o.was.some(w=>encodeLevel(decodeLevel(w))===encodeLevel(l))){Object.assign(l,copy(o),{pos:l.pos,next:l.next});any=true}}
  if(any)store.set("projeto:"+PID,project);
}
// ---- Janela por cima do jogo e do editor
let sheet=null; // {stop}
function closeSheet(){if(!sheet)return;const s=sheet;sheet=null;if(s.stop)s.stop();$("sheet").hidden=true;$("card").replaceChildren();dirty=true}
function openSheet(title){
  closeSheet();clearInput();sheet={};const c=$("card"),head=el("div","sheethead"),x=el("button","","✕");head.append(el("b","",title),x);x.setAttribute("aria-label","Fechar");x.onclick=closeSheet;c.append(head);$("sheet").hidden=false;fitSheet();return c;
}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
// Acompanha a rotação escolhida nas opções.
function fitSheet(){
  const t=root.hidden?0:turn,W=innerWidth,H=innerHeight,s=$("sheet").style;s.width=(t%2?H:W)+"px";s.height=(t%2?W:H)+"px";
  s.transform=["none","translate("+W+"px,0) rotate(90deg)","translate("+W+"px,"+H+"px) rotate(180deg)","translate(0,"+H+"px) rotate(-90deg)"][t];
  if(sheet&&sheet.fit)sheet.fit(t%2?H:W,t%2?W:H);
}
addEventListener("resize",()=>{if(sheet)setTimeout(fitSheet,60)});
function say(t){const n=$("sheetnote");if(n)n.textContent=t}
function copyText(t){
  if(window.App&&App.copy){App.copy(t);return Promise.resolve()}
  const old=()=>{const a=el("textarea");a.value=t;$("card").append(a);a.select();const ok=document.execCommand("copy");a.remove();return ok?Promise.resolve():Promise.reject(Error("copy"))};
  return navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).catch(old):old();
}
function shareLevel(level){
  const l=cleanLevel(level);if(!l)return false;
  const code=encodeLevel(l),M=qrMatrix(code),text='Fase "'+l.name+'" do DOBRADINHA. No jogo, abra o mapa, toque em ler QR e cole este código:\n'+code;
  const c=openSheet(l.name),qr=el("canvas","qr"),row=el("div","sheetrow"),note=el("p","note");note.id="sheetnote";
  if(M){c.append(qr);sheet.fit=(w,h)=>{const r=window.devicePixelRatio||1,n=M.length+8,px=Math.max(1,Math.floor(Math.min(w-32,h-190,460)*r/n));drawQR(qr,M,px);qr.style.width=qr.style.height=n*px/r+"px"}}
  const png=()=>{const k=el("canvas");drawQR(k,M,8);return k.toDataURL("image/png")},file=l.name.replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"")||"fase";
  const add=(t,f,main)=>{const b=el("button",main?"primary":"",t);b.onclick=f;row.append(b)};
  if(window.App&&App.share)add("Enviar",()=>App.share(text,M?png().split(",")[1]:""),true);
  else if(navigator.share)add("Enviar",()=>{
    const o={title:"DOBRADINHA",text};
    try{if(M){const s=atob(png().split(",")[1]),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);const f=new File([b],file+".png",{type:"image/png"});if(navigator.canShare&&navigator.canShare({files:[f]}))o.files=[f]}}catch(e){}
    navigator.share(o).catch(e=>{if(e.name!=="AbortError")say("Não deu para enviar. Copie o código.")});
  },true);
  else{add("WhatsApp",()=>window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank","noopener"),true);add("E-mail",()=>{location.href="mailto:?subject="+encodeURIComponent("Fase do DOBRADINHA")+"&body="+encodeURIComponent(text)})}
  add("Copiar código",()=>copyText(text).then(()=>say("Código copiado."),()=>say("Não deu para copiar.")));
  if(M)add("Salvar imagem",()=>{if(window.App&&App.savePng){App.savePng(file+".png",png().split(",")[1]);return}const a=el("a");a.href=png();a.download=file+".png";a.click();say("Imagem salva.")});
  note.textContent=M?"Só o DOBRADINHA lê este QR: no mapa, toque em ler QR.":"Fase grande demais para um QR. Envie o código.";
  c.append(row,note);fitSheet();return true;
}
function receiveLevel(text){
  const l=decodeLevel(text);if(!l)return false;
  const where=collect(l);if(!where){say("Coleção cheia: apague alguma fase no editor.");return true}
  closeSheet();sound("pair");
  if(mode==="editor"){editor.show(where.list,where.i);editor.status(where.old?"Você já tem esta fase.":"Fase recebida.");return true}
  map.tab=where.list;map.sel=where.i;if(mode!=="map")go("map");else shareMap();toast(where.old?"VOCE JA TEM ESTA":"FASE RECEBIDA!",l.name);return true;
}
function readImage(source,w,h,tries){
  const k=el("canvas"),g=k.getContext("2d");
  for(const max of tries){
    const s=Math.min(1,max/Math.max(w,h));k.width=Math.round(w*s);k.height=Math.round(h*s);g.fillStyle="#fff";g.fillRect(0,0,k.width,k.height);g.drawImage(source,0,0,k.width,k.height);
    const r=jsQR(g.getImageData(0,0,k.width,k.height).data,k.width,k.height,{inversionAttempts:"attemptBoth"});if(r&&r.data)return r.data;
  }
  return "";
}
function scanLevel(){
  const c=openSheet("Ler fase"),me=sheet,view=el("div","view"),video=el("video"),row=el("div","sheetrow"),note=el("p","note","Abrindo a câmera..."),pick=el("input"),box=el("input","code");note.id="sheetnote";
  video.muted=true;video.setAttribute("playsinline","");video.autoplay=true;view.append(video,el("i"));
  pick.type="file";pick.accept="image/*";pick.hidden=true;box.type="text";box.placeholder="ou cole o código aqui";box.autocomplete="off";box.setAttribute("aria-label","Código da fase");
  const bad=()=>say("Não achei uma fase do DOBRADINHA aí.");
  pick.onchange=()=>{const f=pick.files[0];pick.value="";if(!f)return;const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);if(sheet===me&&!receiveLevel(readImage(im,im.naturalWidth,im.naturalHeight,[1000,600,1800,360])))bad()};im.onerror=()=>{URL.revokeObjectURL(u);bad()};im.src=u};
  box.oninput=()=>{if(box.value.length>40&&!receiveLevel(box.value))bad()};
  const b1=el("button","","Usar imagem"),b2=el("button","","Colar código");b1.onclick=()=>pick.click();
  b2.onclick=()=>{const use=t=>{box.value=t||"";if(!receiveLevel(t))bad()};if(window.App&&App.paste)use(App.paste());else if(navigator.clipboard&&navigator.clipboard.readText)navigator.clipboard.readText().then(use,()=>{box.focus();say("Cole no campo abaixo.")});else{box.focus();say("Cole no campo abaixo.")}};
  row.append(b1,b2);c.append(view,row,box,note,pick);
  me.fit=(w,h)=>{const s=Math.max(120,Math.min(w-32,h-230,420));view.style.width=view.style.height=s+"px"};fitSheet();
  let stream=null,timer=0;me.stop=()=>{clearInterval(timer);if(stream)stream.getTracks().forEach(t=>t.stop())};
  const none=()=>{if(sheet===me){view.hidden=true;say("Sem câmera por aqui. Use uma imagem do QR ou cole o código.")}};
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){none();return}
  navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:"environment",width:{ideal:1280},height:{ideal:720}}}).then(s=>{
    if(sheet!==me){s.getTracks().forEach(t=>t.stop());return}
    stream=s;video.srcObject=s;const p=video.play();if(p)p.catch(()=>{});say("Aponte para o QR Code da fase.");
    const k=el("canvas"),g=k.getContext("2d");
    timer=setInterval(()=>{ // lê o quadrado que aparece na tela
      const w=video.videoWidth,h=video.videoHeight;if(!w||video.readyState<2||document.hidden)return;
      const q=Math.min(w,h),n=Math.min(q,600);k.width=k.height=n;g.drawImage(video,(w-q)/2,(h-q)/2,q,q,0,0,n,n);
      const r=jsQR(g.getImageData(0,0,n,n).data,n,n,{inversionAttempts:"dontInvert"});if(r&&r.data&&!receiveLevel(r.data))bad();
    },140);
  }).catch(none);
}
