// ===== ARTE NOVA ===== (# escuro, o claro, . transparente; mesma resolução do jogo)
const DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
const EMOTES=[
  [".##...##.",".##...##.",".........","##.....##",".##...##.","..#####..","........."],
  [".##...##.","####.####","#########",".#######.","..#####..","...###...","....#...."],
  [".##...##.",".##...##.",".........","..#####..",".##...##.","##.....##","........."],
  ["...###...","...###...","...###...","....#....",".........","...###...","...###..."],
  ["..####...",".##..##..",".....##..","....##...","....##...",".........","....##..."],
  [".........",".......##","......##.","##...##..",".##.##...","..###....","...#....."],
  [".##...##.","..##.##..","...###...","...###...","..##.##..",".##...##.","........."],
  [".#######.","..#...#..","...#.#...","....#....","...#.#...","..#.#.#..",".#######."]];
const SYMBOLS=[
  ["..###..",".#####.","#######","#######","#######",".#####.","..###.."],
  ["#######","#######","#######","#######","#######","#######","#######"],
  ["...#...","...#...","..###..","..###..",".#####.",".#####.","#######"],
  ["..###..","..###..","#######","#######","#######","..###..","..###.."]];
const TILES={
  plate:["..############..",".#............#.","#..##########..#","#.#..........#.#","#.#..........#.#","#.#..........#.#","#.#..........#.#","#.#..........#.#","#.#..........#.#","#.#..........#.#","#.#..........#.#","#.#..........#.#","#.#..........#.#","#..##########..#",".#............#.","..############.."],
  plateOn:["................","................","...##########...","..############..","..############..","..############..","..############..","..############..","..############..","..############..","..############..","..############..","..############..","...##########...","................","................"],
  gate:["################","#oooooooooooooo#","################","#oo##oo##oo##oo#","#oo##oo##oo##oo#","#oo##oo##oo##oo#","#oo##oo##oo##oo#","################","#oo##oo##oo##oo#","#oo##oo##oo##oo#","#oo##oo##oo##oo#","#oo##oo##oo##oo#","#oo##oo##oo##oo#","################","#oooooooooooooo#","################"],
  gateOpen:["##............##","##............##","................","................","................","................","................","................","................","................","................","................","................","................","##............##","##............##"],
  // Portão sobre o rio: comporta de duas folhas, atravessada na água (aqui, para rio que corre na vertical).
  sluice:["................","................","ooo..........ooo","o#oooooooooooo#o","o#o####oo####o#o","o#o#oo#oo#oo#o#o","o#o#oo#oo#oo#o#o","o#o#oo#oo#oo#o#o","o#o#oo#oo#oo#o#o","o#o#oo#oo#oo#o#o","o#o#oo#oo#oo#o#o","o#o####oo####o#o","o#oooooooooooo#o","ooo..........ooo","................","................"],
  sluiceOpen:["................","oooo........oooo","o#oo........oo#o","o#oo........oo#o","o#oo........oo#o","o#oo........oo#o","o#oo........oo#o","o#oo........oo#o","o#oo........oo#o","o#oo........oo#o","o#oo........oo#o","o#oo........oo#o","o#oo........oo#o","o#oo........oo#o","oooo........oooo","................"],
  hole:["..############..",".##############.","###oooooooooo###","##o##########o##","##############o#","################","################","################","################","################","################","################","################","################",".##############.","..############.."],
  raft:["################","#oooooooooooooo#","#oooooooooooooo#","#oooooooooooooo#","################","#oooooooooooooo#","#oooooooooooooo#","#oooooooooooooo#","#oooooooooooooo#","#oooooooooooooo#","################","#oooooooooooooo#","#oooooooooooooo#","#oooooooooooooo#","#oooooooooooooo#","################"],
  key:["................",".....######.....","....########....","....##....##....","....##....##....","....##....##....","....########....",".....######.....",".......##.......",".......##.......",".......##.......",".......#####....",".......##.......",".......####.....",".......##.......","................"],
  keyhole:[".ooo.","ooooo","ooooo",".ooo.","..o..",".ooo.",".ooo."],
  miniKey:["ooooooo","o#####o","o#ooo#o","o#ooo#o","o#####o","ooo#ooo","..o#oo.","..o##o.","..o#oo.","..o##o.","..oooo."]
};
function bake(rows,dark=DARK,light=LIGHT){
  const c=document.createElement("canvas");c.width=rows[0].length;c.height=rows.length;const g=c.getContext("2d");
  rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]!=="."){g.fillStyle=r[x]==="#"?dark:light;g.fillRect(x,y,1,1)}});return c;
}
const art={};
function makeArt(){
  const on=(base,top,x,y)=>{const c=document.createElement("canvas");c.width=c.height=16;const g=c.getContext("2d");g.drawImage(base,0,0);if(top)g.drawImage(top,x,y);return c};
  const dark=SYMBOLS.map(s=>bake(s)),t={};for(const k in TILES)t[k]=bake(TILES[k]);
  art.emote=EMOTES.map(e=>bake(e));art.emoteLight=EMOTES.map(e=>bake(e,LIGHT));
  art.contrast=bake(["..ooooo..",".oooo..o.","ooooo...o","ooooo...o","ooooo...o","ooooo...o","ooooo...o",".oooo..o.","..ooooo.."]);
  // No jogo nada diz qual botão abre qual portão; os símbolos são só do editor.
  art.plate=t.plate;art.plateOn=t.plateOn;art.gate=t.gate;art.gateOpen=t.gateOpen;art.key=t.key;art.miniKey=t.miniKey;
  art.lock=on(sprites["porta-animation 1-000.png"],t.keyhole,5,6);
  // [atravessada para rio na horizontal, para rio na vertical]
  const deita=rows=>rows.map((_,y)=>rows.map(r=>r[y]).join(""));
  art.sluice=[bake(deita(TILES.sluice)),t.sluice];art.sluiceOpen=[bake(deita(TILES.sluiceOpen)),t.sluiceOpen];
  const tag=(base,s)=>{const c=on(base,null),g=c.getContext("2d");g.fillStyle=LIGHT;g.fillRect(3,3,10,10);g.drawImage(s,5,5);return c};
  art.plateTag=dark.map(s=>tag(t.plate,s));art.gateTag=dark.map(s=>tag(t.gate,s));art.sluiceTag=art.sluice.map(b=>dark.map(s=>tag(b,s)));
  art.halo=["p1-animation 1-000.png","p2-animation 1-000.png"].map(n=>{const c=document.createElement("canvas");c.width=c.height=16;const g=c.getContext("2d");g.drawImage(sprites[n],0,0);g.globalCompositeOperation="source-in";g.fillStyle=LIGHT;g.fillRect(0,0,16,16);return c});
  art.share=bake([".....o.....","....ooo....","...o.o.o...",".....o.....",".....o.....","oo...o...oo","o....o....o","o.........o","o.........o","o.........o","ooooooooooo"]);
  art.scan=bake(["oooo...oooo","o.........o","o.oo.o.oo.o","o.oo...oo.o",".....o.....","..o.ooo.o..",".....o.....","o.oo...o..o","o.oo.o..o.o","o.........o","oooo...oooo"]);
  art.hole=t.hole;art.raft=t.raft;
  // Caixa boiando: a mesma caixa, com fundo claro para aparecer sobre a água.
  const box=sprites["caixa-animation 1-000.png"];
  art.float=(()=>{const c=document.createElement("canvas");c.width=c.height=16;const g=c.getContext("2d");g.fillStyle=LIGHT;g.fillRect(1,1,14,14);g.drawImage(box,0,0);return c})();
  // Buraco tapado: a caixa afundada, com metade dos pixels.
  art.filled=(()=>{const c=document.createElement("canvas");c.width=c.height=16;const g=c.getContext("2d");g.drawImage(box,0,0);for(let y=0;y<16;y++)for(let x=0;x<16;x++)if((x+y)&1)g.clearRect(x,y,1,1);return c})();
  // Rio: setas claras correndo no sentido da correnteza, 8 quadros.
  art.river=DIRS.map(([dx,dy])=>Array.from({length:8},(_,f)=>{
    const c=document.createElement("canvas");c.width=c.height=16;const g=c.getContext("2d");g.fillStyle=DARK;g.fillRect(0,0,16,16);g.fillStyle=LIGHT;
    for(const [along,across] of [[0,4],[8,12]])for(let k=-2;k<=2;k++){
      const a=(along+f*2-Math.abs(k)+32)%16,b=across+k;dx?g.fillRect(dx>0?a:15-a,b,1,1):g.fillRect(b,dy>0?a:15-a,1,1);
    }
    return c;
  }));
}
const blit=(im,x,y,c=ctx)=>c.drawImage(im,Math.round(x),Math.round(y));
