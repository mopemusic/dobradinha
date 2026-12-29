// DOBRADINHA em dupla impressão: laranja e verde se encostam e escurecem onde se cruzam; o contorno de pincel vem fora de registro
const c1=1,GL={
 D:[114,[[6,8,0,1],[58,2],[106,36],[112,88],[90,140],[50,160],[4,158,0,1],[10,84]],[[[45,44,0,1],[64,50],[73,84],[62,114],[43,120,0,1]]]],
 O:[122,[[60,0],[104,22],[120,78],[106,136],[62,162],[18,142],[2,84],[16,24]],[[[62,44],[79,80],[62,120],[43,82]]]],
 B:[110,[[6,6,0,1],[60,0],[98,22],[98,58],[86,76],[108,102],[104,142],[64,162],[4,158,0,1],[10,80]],[[[43,36,0,1],[63,40],[62,58],[43,62,0,1]],[[43,94,0,1],[67,98],[66,120],[42,125,0,1]]]],
 R:[116,[[6,6,0,1],[64,0],[104,26],[102,72],[82,94],[116,156,0,1],[74,164,0,1],[52,110,0,1],[46,110,0,1],[48,160,0,1],[4,160,0,1],[10,80]],[[[43,36,0,1],[65,42],[63,64],[43,70,0,1]]]],
 A:[126,[[42,4,0,1],[86,0,0,1],[126,156,0,1],[84,162,0,1],[77,130,0,1],[48,132,0,1],[42,164,0,1],[0,158,0,1]],[[[62,50,0,1],[73,102,0,1],[53,104,0,1]]]],
 I:[54,[[6,8,0,1],[50,2,0,1],[46,80],[52,156,0,1],[4,162,0,1],[10,84]],[]],
 N:[118,[[6,8,0,1],[44,2,0,1],[76,76,0,1],[74,6,0,1],[114,2,0,1],[111,82],[116,158,0,1],[80,160,0,1],[44,88,0,1],[48,160,0,1],[4,162,0,1],[10,84]],[]],
 H:[116,[[6,6,0,1],[48,2,0,1],[46,58,0,1],[72,56,0,1],[70,4,0,1],[112,2,0,1],[108,80],[114,158,0,1],[72,162,0,1],[72,96,0,1],[46,98,0,1],[50,160,0,1],[4,162,0,1],[10,84]],[]]};
const NOME='DOBRADINHA',TITW=1260,TITL=[]; // sobreposição entre letras vizinhas, em unidades: menor em DINHA, que é onde aperta
const ENTRA=[22,22,22,20,20,4,4,8,14];
function titulo(){const k=1.2,xs=[];let x=0;[...NOME].forEach((ch,i)=>{xs.push(x);x+=GL[ch][0]*k-(ENTRA[i]??0)});
 const P=new Plate(x+100,290,50,40,3,109),g=P.C,dy=[4,-4,3,-3,5,-5,3,-2,4,-3],fs=[...NOME].map((c,i)=>q=>[xs[i]+q[0]*k,q[1]*1.3+dy[i]*2,q[2],q[3]]);
 P.meio=x/2;const forma=(ch,i,dx,dy2)=>[GL[ch][1].map(fs[i]).map(q=>[q[0]+dx,q[1]+dy2,q[2],q[3]])];
 // terceira tinta por baixo, do tamanho do contorno: é ela que aparece na fresta entre a cor e a linha, no metal e no preto do apoio
 [...NOME].forEach((ch,i)=>{const n=P.n;solta(g,[P.jit(curve(forma(ch,i,-7,-6)[0],true),1.1),...furos(P,ch,fs[i])],PES)});
 const c=document.createElement('canvas');c.width=g.canvas.width;c.height=g.canvas.height;const z=c.getContext('2d');z.setTransform(g.getTransform());z.globalCompositeOperation='multiply';
 [...NOME].forEach((ch,i)=>solta(z,[P.jit(curve(forma(ch,i,0,0)[0],true),1.6),...furos(P,ch,fs[i])],i%2?VER:LAR));
 g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(c,0,0);g.restore();
 [...NOME].forEach((ch,i)=>P.shape(null,GL[ch][1].map(q=>[q[0],q[1],4+7*Math.max(0,(q[0]/GL[ch][0]+q[1]/160-.5))/1.2,q[3]]).map(fs[i]).map(q=>[q[0]-7,q[1]-6,q[2],q[3]]),{keep:true}));
 return P}
const furos=(P,ch,f)=>GL[ch][2].map(q=>P.jit(curve(q.map(q=>[q[0]+(q[0]-62)*-.12,80+(q[1]-80)*.92,0,q[3]]).map(f),true),1.2));
function solta(g,ps,col){g.beginPath();for(const s of ps){s.forEach((q,j)=>j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()}g.fillStyle=col;g.fill('evenodd')}
