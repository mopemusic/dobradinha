// Motor de pincel: cada linha é uma curva com largura própria em cada ponto [x, y, largura, canto?]
// tintas do DOBRADINHA: escuro, verde de alga (Nori), laranja de caju (Caju), pêssego e branco
const INK='#14202a', VER='#1f8063', LAR='#ea5b2c', PES='#f8bf78', WHI='#fbf7ec';
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function noise1(seed){const r=rng(seed),v=Array.from({length:512},()=>r()*2-1);return x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return v[i&511]*(1-u)+v[(i+1)&511]*u}}
function curve(pts,closed){ // Catmull-Rom; quarto valor = canto vivo
  const n=pts.length,out=[],P=i=>closed?pts[(i+n)%n]:pts[Math.max(0,Math.min(n-1,i))];
  for(let i=0;i<(closed?n:n-1);i++){
    const b=P(i),c=P(i+1);let a=b[3]?null:P(i-1),d=c[3]?null:P(i+2);
    if(!a||a===b)a=[b[0]-(c[0]-b[0])*.5,b[1]-(c[1]-b[1])*.5]; if(!d||d===c)d=[c[0]+(c[0]-b[0])*.5,c[1]+(c[1]-b[1])*.5];
    const L=Math.hypot(c[0]-b[0],c[1]-b[1]),k=Math.max(2,Math.ceil(L/3));
    const la=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ld=Math.hypot(d[0]-c[0],d[1]-c[1])||1;
    const t1=[(c[0]-a[0])/(la+L)*L,(c[1]-a[1])/(la+L)*L],t2=[(d[0]-b[0])/(ld+L)*L,(d[1]-b[1])/(ld+L)*L];
    for(let j=0;j<k;j++){const t=j/k,t_2=t*t,t3=t_2*t,h1=2*t3-3*t_2+1,h2=t3-2*t_2+t,h3=-2*t3+3*t_2,h4=t3-t_2,s=t*t*(3-2*t);
      out.push([h1*b[0]+h2*t1[0]+h3*c[0]+h4*t2[0],h1*b[1]+h2*t1[1]+h3*c[1]+h4*t2[1],(b[2]||0)*(1-s)+(c[2]||0)*s,j==0&&b[3]])}
  }
  if(!closed)out.push([...pts[n-1].slice(0,3)]);return out}
class Plate{
  constructor(W,H,ox,oy,s,seed){Object.assign(this,{W,H,ox,oy,s,seed});this.n=seed*97;
    this.C=this.mk();this.I=this.mk()}
  mk(){const c=document.createElement('canvas');c.width=this.W*this.s;c.height=this.H*this.s;const g=c.getContext('2d',{willReadFrequently:true});g.scale(this.s,this.s);g.translate(this.ox,this.oy);return g}
  poly(g,p){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()}
  jit(p,amp=1.3){const a=noise1(++this.n),b=noise1(++this.n);let d=0;return p.map((q,i)=>{if(i)d+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);return[q[0]+a(d/38)*amp,q[1]+b(d/38)*amp,q[2],q[3]]})}
  strokePath(g,p,closed){
    const e1=noise1(++this.n),e2=noise1(++this.n),f=noise1(++this.n);let d=0;const L=[],R=[],n=p.length;
    for(let i=0;i<n;i++){const a=closed?p[(i-1+n)%n]:p[Math.max(0,i-1)],b=closed?p[(i+1)%n]:p[Math.min(n-1,i+1)];
      let dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;if(i)d+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
      const w0=p[i][2],w=(w0>8?w0+(w0-8)*.55:w0)/2,g1=w*(1+e1(d/24)*.17)+e1(d/7+90)*.45*Math.min(1,w/2),g2=w*(1+e2(d/29)*.17)+f(d/6)*.45*Math.min(1,w/2);
      L.push([p[i][0]-dy*g1,p[i][1]+dx*g1]);R.push([p[i][0]+dy*g2,p[i][1]-dx*g2])}
    g.beginPath();
    const q=closed?n:n-1;for(let i=0;i<q;i++){const j=(i+1)%n; // quads + juntas: sem furos em curva fechada
      g.moveTo(...L[i]);g.lineTo(...L[j]);g.lineTo(...R[j]);g.lineTo(...R[i]);g.closePath()}
    g.fill();
    for(let i=0;i<n;i++)if(p[i][2]>1.4){g.beginPath();g.arc((L[i][0]+R[i][0])/2,(L[i][1]+R[i][1])/2,Math.hypot(L[i][0]-R[i][0],L[i][1]-R[i][1])/2*.985,0,7);g.fill()}
  }
  // forma com cor chapada + contorno de pincel; apaga a tinta que estiver atrás
  shape(col,pts,o={}){const p=this.jit(curve(pts,true),1.1);
    if(!o.keep){this.I.globalCompositeOperation='destination-out';this.poly(this.I,p);this.I.fill();this.I.globalCompositeOperation='source-over'}
    if(col){this.C.fillStyle=col;this.poly(this.C,p);this.C.fill()}
    this.last=p;if(!o.noink){this.I.fillStyle=INK;this.strokePath(this.I,p,true)}return this}
  flat(col,pts){const p=this.jit(curve(pts,true),1.6);const g=this.C;g.save();if(this.last){this.poly(g,this.last);g.clip()}g.fillStyle=col;this.poly(g,p);g.fill();g.restore();return this}
  blot(pts){const p=this.jit(curve(pts,true),1);this.I.fillStyle=INK;this.poly(this.I,p);this.I.fill();return this}
  ink(...ls){for(const l of ls){this.I.fillStyle=INK;this.strokePath(this.I,this.jit(curve(l,false),1),false)}return this}
  cstroke(col,...ls){for(const l of ls){this.C.fillStyle=col;this.strokePath(this.C,this.jit(curve(l,false),1),false)}return this}
  // hastes de cor com contorno de tinta (minhoca, espinha)
  outl(col,ex,...ls){for(const l of ls){this.I.fillStyle=INK;this.strokePath(this.I,curve(l.map(p=>[p[0]+1,p[1]+1,p[2]+ex]),false),false)}
    for(const l of ls){const c=curve(l,false);this.I.globalCompositeOperation='destination-out';this.strokePath(this.I,c,false);this.I.globalCompositeOperation='source-over';this.C.fillStyle=col;this.strokePath(this.C,c,false)}return this}
  nick(...ls){this.I.globalCompositeOperation='destination-out';for(const l of ls)this.strokePath(this.I,this.jit(curve(l,false),1),false);this.I.globalCompositeOperation='source-over';return this}
  dots(col,pts,o={}){const g=this.C,sp=o.sp||11,an=o.an||.5,c=curve(pts,true),r=o.r||3.6,N=noise1(++this.n);g.save();if(this.last){this.poly(g,this.last);g.clip()}this.poly(g,c);g.clip();g.fillStyle=col;
    const xs=c.map(q=>q[0]),ys=c.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),cx=(x0+x1)/2,cy=(y0+y1)/2,M=Math.hypot(x1-x0,y1-y0);
    const [gx,gy]=o.dir||[0,1];
    for(let i=-M;i<M;i+=sp)for(let j=-M;j<M;j+=sp){const x=cx+i*Math.cos(an)-j*Math.sin(an),y=cy+i*Math.sin(an)+j*Math.cos(an);
      const t=.5+((x-cx)*gx/(x1-x0||1)+(y-cy)*gy/(y1-y0||1));const rr=r*(.16+.92*Math.max(0,Math.min(1,t)))*(1+N(x*.3+y*.7)*.08);g.beginPath();g.arc(x,y,rr,0,7);g.fill()}
    g.restore();return this}
  // tinta "assenta": borra e corta, arredondando encontros como nanquim; pequenas falhas
  settle(g,rad,fail){const c=g.canvas,t=document.createElement('canvas');t.width=c.width;t.height=c.height;const h=t.getContext('2d',{willReadFrequently:true});
    h.filter=`blur(${rad*this.s}px)`;h.drawImage(c,0,0);const d=h.getImageData(0,0,t.width,t.height),a=d.data,W=t.width,N=grain(this.seed+7);
    const col=[parseInt(INK.slice(1,3),16),parseInt(INK.slice(3,5),16),parseInt(INK.slice(5,7),16)];
    for(let i=0,k=0;i<a.length;i+=4,k++){if(!a[i+3])continue;const x=(k%W)/this.s,y=(k/W|0)/this.s;
      const n=N(x*.16,y*.16),m=N(x*.55+40,y*.55),th=122+n*26+m*16;let v=(a[i+3]-th)*(5.5/this.s)+127;
      if(fail){const q=N(x*.03+9,y*.03)*.55+N(x*.42+y*.2,y*.42-x*.2+70)*.7; if(q>.78)v-=(q-.78)*2600}
      a[i]=col[0];a[i+1]=col[1];a[i+2]=col[2];a[i+3]=v<0?0:v>255?255:v}
    h.putImageData(d,0,0);return t}
  // junta as chapas: base branca, cores fora de registro, tinta
  compose(o={}){const out=document.createElement('canvas');out.width=this.W*this.s;out.height=this.H*this.s;const g=out.getContext('2d'),s=this.s;
    const ink=this.settle(this.I,2.0,true),b=document.createElement('canvas');b.width=out.width;b.height=out.height;const h=b.getContext('2d');
    const u=o.under??0;if(u)for(let i=0;i<20;i++){const a=i/20*6.283;h.drawImage(ink,Math.cos(a)*u*s,Math.sin(a)*u*s);h.drawImage(this.C.canvas,Math.cos(a)*u*s,Math.sin(a)*u*s)}
    h.globalCompositeOperation='source-in';h.fillStyle=WHI;h.fillRect(0,0,b.width,b.height);
    if(u)g.drawImage(b,0,0);const [rx,ry]=o.reg||[3,2];g.drawImage(this.C.canvas,rx*s,ry*s);g.drawImage(ink,0,0);return out}
}
function grain(seed){const r=rng(seed),S=256,v=new Float32Array(S*S);for(let i=0;i<v.length;i++)v[i]=r()*2-1;
  return(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const A=(a,b)=>v[(b&255)*S+(a&255)];
    return(A(i,j)*(1-f)+A(i+1,j)*f)*(1-g)+(A(i,j+1)*(1-f)+A(i+1,j+1)*f)*g}}
