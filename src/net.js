// ===== REDE =====
// Sinalização: vários brokers MQTT públicos ao mesmo tempo (basta um em comum).
// Jogo: WebRTC P2P quando a rede permite; senão, as mesmas mensagens seguem
// pelo broker. A camada confiável (n = número, k = confirmação) é igual nos dois
// caminhos, então trocar de caminho ou cair a internet não perde jogadas.
const BROKERS=window.BROKERS_TESTE||["wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt","wss://mqtt.eclipseprojects.io/mqtt","wss://test.mosquitto.org:8081/mqtt"];
const STUN=window.BROKERS_TESTE?[]:[{urls:["stun:stun.l.google.com:19302","stun:stun.cloudflare.com:3478"]}];
const TOPIC="jogo-1bit-coracao/4/", utf=new TextEncoder(), unutf=new TextDecoder();

class Broker{
  constructor(url,topics,onMessage,onReady){
    Object.assign(this,{url,topics,onMessage,onReady,ready:false,closed:false,wait:1000,heard:performance.now()});this.open();
  }
  open(){
    if(this.closed)return;
    this.heard=performance.now();let ws;try{ws=this.ws=new WebSocket(this.url,"mqtt")}catch(e){return}
    ws.binaryType="arraybuffer";let buf=new Uint8Array(0);
    ws.onopen=()=>{
      const id=utf.encode("b"+Math.random().toString(36).slice(2,14));
      this.packet(0x10,[0,4,77,81,84,84,4,2,0,60,0,id.length,...id]);
    };
    ws.onmessage=e=>{
      this.heard=performance.now();
      const more=new Uint8Array(e.data),all=new Uint8Array(buf.length+more.length);all.set(buf);all.set(more,buf.length);buf=all;
      for(;;){
        let len=0,shift=0,p=1,b=128;
        while(b&128){if(p>=buf.length)return;b=buf[p++];len|=(b&127)<<shift;shift+=7;if(shift>28){ws.close();return}}
        if(buf.length<p+len)return;
        this.handle(buf[0],buf.subarray(p,p+len));buf=buf.slice(p+len);
      }
    };
    ws.onclose=()=>{this.ready=false;clearInterval(this.ping);if(!this.closed){setTimeout(()=>{if(!this.ws||this.ws.readyState>1)this.open()},this.wait);this.wait=Math.min(15000,this.wait*2)}};
  }
  handle(type,body){
    type>>=4;
    if(type===2&&body[1]===0){
      this.topics.forEach((t,i)=>{const b=utf.encode(t);this.packet(0x82,[0,i+1,b.length>>8,b.length&255,...b,0])});
      clearInterval(this.ping);this.ping=setInterval(()=>{this.packet(0xC0,[]);this.wake()},15000);
    }
    if(type===9&&!this.ready){this.ready=true;this.wait=1000;this.onReady()}
    if(type===3){
      const n=body[0]<<8|body[1];let m;
      try{m=JSON.parse(unutf.decode(body.subarray(2+n)))}catch(e){return}
      if(m&&typeof m==="object")this.onMessage(unutf.decode(body.subarray(2,2+n)),m,this);
    }
  }
  wake(){
    if(this.closed)return;const w=this.ws;
    if(w&&w.readyState<2&&performance.now()-this.heard<40000)return;
    if(w){w.onclose=w.onmessage=w.onopen=null;try{w.close()}catch(e){}}
    clearInterval(this.ping);this.ready=false;this.open();
  }
  packet(type,body){
    if(!this.ws||this.ws.readyState!==1)return;
    const head=[type];let n=body.length;do{let b=n&127;n>>=7;head.push(n?b|128:b)}while(n);
    const out=new Uint8Array(head.length+body.length);out.set(head);out.set(body,head.length);this.ws.send(out);
  }
  publish(topic,text){
    if(!this.ready)return;
    const t=utf.encode(topic),d=utf.encode(text),b=new Uint8Array(2+t.length+d.length);
    b[0]=t.length>>8;b[1]=t.length&255;b.set(t,2);b.set(d,2+t.length);this.packet(0x30,b);
  }
  close(){this.closed=true;clearInterval(this.ping);if(this.ws)this.ws.close()}
}

// Relógio num Worker: aba em segundo plano não atrasa o sinal de vida.
function ticker(fn,ms){
  let slow=setInterval(fn,ms),w=null; // vale até o Worker dar sinal, e para sempre se ele não puder rodar
  try{w=new Worker(URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0),"+ms+")"])));w.onmessage=()=>{clearInterval(slow);fn()}}catch(e){}
  return ()=>{clearInterval(slow);if(w)w.terminate()};
}

const net={
  on:false,paired:false,host:false,peer:null,
  // sou: 0 menino, 1 menina. cb: {pair(host), message(m), end(motivo)}
  start(sou,door,cb){
    this.stop();
    const a=crypto.getRandomValues(new Uint8Array(9));
    Object.assign(this,{on:true,paired:false,host:false,peer:null,sou,door,cb,id:Array.from(a,x=>(x%36).toString(36)).join("")+Date.now().toString(36),
      since:performance.now(),phase:"idle",until:0,out:[],nOut:0,nIn:0,early:new Map(),seen:0,beat:0,ack:false,go:null,heard:false,pc:null,dc:null,gen:0,fast:null,help:0,dcSeen:0,beats:0});
    this.lobby=TOPIC+door+"/sala";
    this.brokers=BROKERS.map(u=>new Broker(u,[this.lobby,TOPIC+door+"/"+this.id],(t,m,b)=>{if(this.on)t===this.lobby?this.onLobby(m):this.onDirect(m,b)},()=>this.announce()));
    this.last=performance.now();this.halt=ticker(()=>{if(this.on)this.tick()},250);
  },
  stop(){
    if(!this.on)return;
    if(this.paired)this.raw({b:1},true);
    this.on=this.paired=false;this.halt();this.closeRtc();
    const b=this.brokers;setTimeout(()=>b.forEach(x=>x.close()),300);
  },
  get online(){return this.on&&this.brokers.some(b=>b.ready)},
  get p2p(){return !!(this.dc&&this.dc.readyState==="open"&&this.pc&&["connected","completed"].includes(this.pc.iceConnectionState)&&performance.now()-this.dcSeen<6000)},
  get stale(){return this.paired&&performance.now()-this.seen>5000},
  pub(topic,o){const t=JSON.stringify(o);this.brokers.forEach(b=>b.publish(topic,t))},
  waited(){return Math.round(performance.now()-this.since)},
  announce(){if(this.phase==="idle")this.pub(this.lobby,{i:this.id,g:this.sou,w:this.waited()})},
  tell(id,o){this.pub(TOPIC+this.door+"/"+id,Object.assign({i:this.id},o))},

  // Encontro: a menina convida, o menino aceita, a menina confirma.
  // Assim ninguém fica com dois pares, mesmo com muita gente na mesma porta.
  onLobby(m){
    if(this.sou!==1||this.phase!=="idle"||m.g!==0||typeof m.i!=="string"||!/^[a-z0-9]{8,40}$/.test(m.i))return;
    this.phase="ask";this.peer=m.i;this.until=performance.now()+2500;this.tell(m.i,{a:"ask"});
  },
  onDirect(m,broker){
    if(typeof m.i!=="string"||!/^[a-z0-9]{8,40}$/.test(m.i))return;
    if(this.paired){if(m.i===this.peer&&!m.a)this.receive(m,broker);return}
    if(m.a==="ask"&&this.sou===0&&(this.phase==="idle"||m.i===this.peer)){
      this.phase="yes";this.peer=m.i;this.until=performance.now()+4000;this.tell(m.i,{a:"yes",w:this.waited()});
    }else if(m.a==="yes"&&this.phase==="ask"&&m.i===this.peer){
      const mine=this.waited(),his=Number(m.w)||0;
      this.go={a:"go",h:mine>his?this.id:m.i};this.tell(m.i,this.go);this.pair(mine>his); // quem chegou primeiro hospeda
    }else if(m.a==="go"&&this.sou===0&&(this.phase==="idle"||m.i===this.peer)){
      this.peer=m.i;this.pair(m.h===this.id);
    }
  },
  pair(host){
    this.paired=true;this.phase="paired";this.host=host;this.seen=performance.now();this.raw({k:0},true);
    this.cb.pair(host);if(host)this.offer();
  },
  unpair(){
    this.closeRtc();Object.assign(this,{paired:false,phase:"idle",peer:null,out:[],nOut:0,nIn:0,go:null,heard:false,gen:0});this.early.clear();
  },

  send(d){if(!this.paired)return;const o={n:++this.nOut,d,at:performance.now()};this.out.push(o);this.raw({n:o.n,d})},
  raw(f,all){
    f.i=this.id;f.k=this.nIn;this.ack=false;if(performance.now()-this.seen>3500)f.s=1; // "não estou te ouvindo"
    all=all||performance.now()<this.help;const t=JSON.stringify(f);
    if(this.p2p)try{this.dc.send(t);if(!all)return}catch(e){}
    const topic=TOPIC+this.door+"/"+this.peer;
    if(!all&&this.fast&&this.fast.ready)this.fast.publish(topic,t);else this.brokers.forEach(b=>b.publish(topic,t));
  },
  receive(f,broker){
    this.seen=performance.now();this.heard=true;if(broker===undefined)this.dcSeen=this.seen;
    if(f.s)this.help=this.seen+10000; // o par não me ouve: usa todos os caminhos
    if(f.b){this.on=false;this.halt();this.closeRtc();this.brokers.forEach(b=>b.close());this.paired=false;this.cb.end("saiu");return}
    if(Number.isInteger(f.k))this.out=this.out.filter(o=>o.n>f.k);
    if(!Number.isInteger(f.n))return;
    this.ack=true;
    if(f.n<=this.nIn||f.n>this.nIn+500||this.early.has(f.n))return;
    if(broker)this.fast=broker; // o broker que entregou primeiro é o mais rápido
    this.early.set(f.n,f.d);
    while(this.paired&&this.early.has(this.nIn+1)){
      const d=this.early.get(++this.nIn);this.early.delete(this.nIn);
      if(!d||typeof d!=="object")continue;
      if(d.t==="rtc")this.onRtc(d);else try{this.cb.message(d)}catch(e){console.warn(e)}
    }
  },
  tick(){
    const now=performance.now();
    // Voltou de uma suspensão (celular bloqueado): recomeça a contagem em vez de desistir.
    if(now-this.last>5000){this.seen=Math.max(this.seen,now-5500);this.brokers.forEach(b=>b.wake())}
    this.last=now;
    if(!this.paired){
      if(this.phase!=="idle"&&now>this.until){this.phase="idle";this.peer=null}
      if(now-this.beat>1200){this.beat=now;this.announce()}
      return;
    }
    if(this.go&&!this.heard){
      if(now-this.seen>10000){this.unpair();this.cb.end("desistiu");return}
      if(now-this.beat>800){this.beat=now;this.tell(this.peer,this.go)}
    }
    if(now-this.seen>90000){this.stop();this.cb.end("caiu");return}
    const late=this.p2p?900:1500;let k=0;
    for(const o of this.out)if(now-o.at>late){o.at=now;this.raw({n:o.n,d:o.d},true);if(++k>=8)break}
    if(this.ack||now-this.beat>1500){this.beat=now;this.raw({},this.stale||++this.beats%2===0)}
  },

  // P2P direto. Só a hospedagem oferece; se cair, tenta de novo sem parar o jogo.
  closeRtc(){if(this.dc)try{this.dc.close()}catch(e){}if(this.pc)try{this.pc.close()}catch(e){}this.pc=this.dc=null},
  rtc(gen){
    this.closeRtc();if(typeof RTCPeerConnection==="undefined"||window.SEM_P2P)return null;
    let pc;try{pc=this.pc=new RTCPeerConnection({iceServers:STUN})}catch(e){return null}
    this.gen=gen;
    pc.onicecandidate=e=>{if(e.candidate&&this.pc===pc)this.send({t:"rtc",g:gen,c:e.candidate.toJSON()})};
    pc.oniceconnectionstatechange=()=>{if(this.host&&this.pc===pc&&pc.iceConnectionState==="failed"&&gen<4)setTimeout(()=>{if(this.paired&&this.pc===pc)this.offer()},3000)};
    return pc;
  },
  channel(dc){this.dc=dc;this.dcSeen=performance.now();dc.onopen=()=>this.dcSeen=performance.now();dc.onmessage=e=>{let f;try{f=JSON.parse(e.data)}catch(x){return}if(f&&f.i===this.peer&&this.paired&&this.dc===dc)this.receive(f)}},
  async offer(){
    const pc=this.rtc(this.gen+1);if(!pc)return;
    try{this.channel(pc.createDataChannel("jogo"));await pc.setLocalDescription(await pc.createOffer());this.send({t:"rtc",g:this.gen,s:{type:"offer",sdp:pc.localDescription.sdp}})}catch(e){this.closeRtc()}
  },
  onRtc(d){
    // Em fila: um candidato nunca é aplicado antes da descrição.
    this.chain=(this.chain||Promise.resolve()).then(async()=>{
      if(!this.paired)return;
      if(d.s&&d.s.type==="offer"&&!this.host){
        const pc=this.rtc(d.g);if(!pc)return;
        pc.ondatachannel=e=>this.channel(e.channel);
        await pc.setRemoteDescription(d.s);await pc.setLocalDescription(await pc.createAnswer());
        this.send({t:"rtc",g:d.g,s:{type:"answer",sdp:pc.localDescription.sdp}});
      }else if(this.pc&&d.g===this.gen){
        if(d.s&&d.s.type==="answer"&&this.host)await this.pc.setRemoteDescription(d.s);
        if(d.c)await this.pc.addIceCandidate(d.c);
      }
    }).catch(()=>{});
  }
};
addEventListener("pagehide",()=>net.stop()); // avisa o par ao fechar
