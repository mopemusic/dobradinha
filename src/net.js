// ===== REDE =====
// Sinalização: vários brokers MQTT públicos ao mesmo tempo (basta um em comum).
// Jogo: WebRTC P2P quando a rede permite; senão, as mesmas mensagens seguem
// pelo broker. A camada confiável (n = número, k = confirmação) é igual nos dois
// caminhos, então trocar de caminho ou cair a internet não perde jogadas.
const BROKERS=window.BROKERS_TESTE||["wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt","wss://mqtt.eclipseprojects.io/mqtt","wss://test.mosquitto.org:8081/mqtt"];
const STUN=window.BROKERS_TESTE?[]:[{urls:["stun:stun.l.google.com:19302","stun:stun.cloudflare.com:3478"]}];
const TOPIC="jogo-1bit-coracao/6/", utf=new TextEncoder(), unutf=new TextDecoder();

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
      this.topics.forEach(t=>{const b=utf.encode(t);this.packet(0x82,[...this.num(),b.length>>8,b.length&255,...b,0])});
      clearInterval(this.ping);this.ping=setInterval(()=>{this.packet(0xC0,[]);this.wake()},15000);
    }
    if(type===9&&!this.ready){this.ready=true;this.wait=1000;this.onReady()}
    if(type===3){
      const n=body[0]<<8|body[1];let m;
      try{m=JSON.parse(unutf.decode(body.subarray(2+n)))}catch(e){return}
      if(m&&typeof m==="object")this.onMessage(unutf.decode(body.subarray(2,2+n)),m,this);
    }
  }
  sub(t){if(this.topics.includes(t))return;this.topics.push(t);if(this.ready){const b=utf.encode(t);this.packet(0x82,[...this.num(),b.length>>8,b.length&255,...b,0])}}
  unsub(t){const i=this.topics.indexOf(t);if(i<0)return;this.topics.splice(i,1);if(this.ready){const b=utf.encode(t);this.packet(0xA2,[...this.num(),b.length>>8,b.length&255,...b])}}
  num(){this.n=(this.n||0)%60000+1;return [this.n>>8,this.n&255]}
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

// Sala: cada porta é uma sala. Quem está nela se anuncia de tempos em tempos, e quanto mais gente, mais espaçado:
// o total de recados fica quase igual com 5 ou com 50 pessoas.
const ID=/^[a-z0-9]{8,40}$/,TOCA=25000,ESPERA=window.ESPERA_TESTE||300000; // por quanto tempo um convite fica chamando; quanto se espera por quem sumiu no meio da partida
const sorteia=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>(x%36).toString(36)).join("");
const limpaApelido=t=>String(t||"").normalize("NFD").toUpperCase().replace(/[^A-Z0-9 ]/g,"").replace(/ +/g," ").trim().slice(0,8).trim();

const net={
  on:false,paired:false,host:false,peer:null,door:0,phase:"idle",people:new Map(),
  // cb: {pair(host,sou,nome), message(m), end(motivo), change(), invite(quem), over(motivo), friend(amigo,m), away(saiu)}
  // over: o convite acabou sem jogo: "nao", "sumiu" ou "cancelou".
  start(sou,name,cb){
    this.stop();
    Object.assign(this,{on:true,sou,name,cb,id:this.newId(),door:0,friends:[],people:new Map(),refused:new Map(),since:performance.now(),beat:0,said:0,friendBeat:0,reply:0,hidden:document.hidden,ex:null});
    this.clear();
    this.brokers=BROKERS.map(u=>new Broker(u,[this.mine()],(t,m,b)=>{if(this.on)this.route(t,m,b)},()=>{this.announce(true);this.greet(true);this.cb.change()}));
    this.last=performance.now();this.halt=ticker(()=>{if(this.on)this.tick()},250);
  },
  clear(){Object.assign(this,{paired:false,host:false,peer:null,phase:"idle",until:0,ring:0,out:[],nOut:0,nIn:0,early:new Map(),seen:0,ack:false,go:null,heard:false,pc:null,dc:null,gen:0,fast:null,help:0,dcSeen:0,beats:0,away:false,woke:0,tries:0})},
  stop(){
    if(!this.on)return;
    if(this.paired)this.raw({b:1},true);
    this.bye();this.on=this.paired=false;this.halt();this.closeRtc();
    const b=this.brokers;setTimeout(()=>b.forEach(x=>x.close()),300);
  },
  newId(){return sorteia(9)+Date.now().toString(36)},
  mine(){return TOPIC+"p/"+this.id},
  hall(d=this.door){return TOPIC+d+"/sala"},
  get online(){return this.on&&this.brokers.some(b=>b.ready)},
  get p2p(){return !!(this.dc&&this.dc.readyState==="open"&&this.pc&&["connected","completed"].includes(this.pc.iceConnectionState)&&performance.now()-this.dcSeen<6000)},
  get stale(){return this.paired&&performance.now()-this.seen>5000},
  get waiting(){return this.stale||(this.paired&&this.away)}, // o par está fora: a partida espera
  // Saí do app ou voltei: o par fica sabendo na hora. Enquanto eu estiver fora, todo recado leva z.
  hide(h){
    if(!this.on||this.hidden===h)return;this.hidden=h;
    if(this.paired)this.raw({},true);else this.announce();
    if(!h){this.woke=performance.now();this.brokers.forEach(b=>b.wake())}
  },
  pub(topic,o){const t=JSON.stringify(o);this.brokers.forEach(b=>b.publish(topic,t))},
  waited(){return Math.round(performance.now()-this.since)},
  tell(id,o){this.pub(TOPIC+"p/"+id,Object.assign({i:this.id},o))},
  route(t,m,b){
    if(t===this.mine())this.onDirect(m,b);
    else if(this.ex&&t===TOPIC+"p/"+this.ex.id){ // o par voltou para uma partida que já acabou
      const now=performance.now();if(m.i===this.ex.peer&&!m.a&&!m.b&&now-this.ex.at>800){this.ex.at=now;this.pub(TOPIC+"p/"+m.i,{i:this.ex.id,b:1})}
    }
    else if(this.door&&!this.paired&&t===this.hall())this.onHall(m);
    else{const f=this.friends.find(f=>t===TOPIC+"c/"+f.k);if(f&&m.u!==f.eu&&typeof m.u==="string"&&typeof m.i==="string"&&ID.test(m.i))this.onFriend(f,m)}
  },

  // ---- Sala
  every(){return clamp((this.people.size+1)*.5,4,20)}, // segundos entre um anúncio e outro
  announce(novo){
    if(!this.door||this.paired)return;this.said=performance.now();this.reply=0;
    const o={i:this.id,g:this.sou,n:this.name,e:Math.round(this.every())};if(novo)o.j=1;if(this.hidden)o.z=1;this.pub(this.hall(),o);
  },
  enter(d){
    if(this.door)this.exit();this.door=d;this.people.clear();this.since=performance.now();
    this.brokers.forEach(b=>b.sub(this.hall()));this.announce(true);this.greet();
  },
  exit(){
    if(!this.door)return;if(!this.paired){this.cancel();this.pub(this.hall(),{i:this.id,x:1})}
    this.brokers.forEach(b=>b.unsub(this.hall()));this.door=0;this.people.clear();
  },
  onHall(m){
    if(typeof m.i!=="string"||!ID.test(m.i)||m.i===this.id)return;
    const p=this.people.get(m.i),now=performance.now();
    if(m.x){if(p){this.people.delete(m.i);this.cb.change()}return}
    if(m.g!==0&&m.g!==1||(!p&&this.people.size>=80))return;
    const n=limpaApelido(m.n)||(m.g?"CAJU":"NORI"),fresh=!p||p.n!==n||p.g!==m.g||p.z!==!!m.z;
    this.people.set(m.i,{id:m.i,g:m.g,n,z:!!m.z,until:now+clamp(Number(m.e)||5,4,20)*2500+2000});if(fresh)this.cb.change();
    // Alguém acabou de entrar: responde logo, cada um num momento, para não falarem todos juntos.
    if(m.j&&!this.reply)this.reply=Math.max(now,this.said+500)+Math.random()*Math.min(1500,this.people.size*120);
  },

  // ---- Amigos: um canal secreto por amizade. Só quem deu o coração escuta e fala nele;
  // ouvir o outro ali já prova que os dois deram.
  setFriends(l){
    const old=this.friends.map(f=>f.k),now=l.map(f=>f.k);this.friends=l.slice();
    this.brokers.forEach(b=>{old.forEach(k=>{if(!now.includes(k))b.unsub(TOPIC+"c/"+k)});now.forEach(k=>{if(!old.includes(k))b.sub(TOPIC+"c/"+k)})});
    this.greet(true);
  },
  spot:0, // porta para onde estou olhando antes de entrar
  where(){return this.paired?["p",this.door]:this.door?["s",this.door]:["o",this.spot]},
  greet(ask,only,st){
    if(!this.on)return;if(!only)this.friendBeat=performance.now();const [s,d]=st||this.where();
    (only?[only]:this.friends).forEach(f=>{const o={i:this.id,u:f.eu,n:this.name,s,d,e:Math.round(this.friendEvery())};if(ask)o.q=1;this.pub(TOPIC+"c/"+f.k,o)});
  },
  friendEvery(){return clamp(this.friends.length*.5,5,20)*(this.paired?2:1)},
  onFriend(f,m){if(m.q)this.greet(false,f);this.cb.friend(f,{id:m.i,n:limpaApelido(m.n),s:["o","s","p"].includes(m.s)?m.s:"",d:clamp(m.d|0,0,5),until:performance.now()+clamp(Number(m.e)||5,4,40)*2500+2000})},
  look(d){if(this.spot===d)return;this.spot=d;if(this.on&&!this.door)this.friendBeat=Math.min(this.friendBeat,performance.now()-this.friendEvery()*1000+250)},
  bye(){if(this.door&&!this.paired){this.cancel();this.pub(this.hall(),{i:this.id,x:1})}this.greet(false,null,["x",0])},

  // ---- Convite: quem chama pergunta, o outro aceita, quem chamou confirma.
  // Se os dois se chamarem ao mesmo tempo, vale como aceito. Quem chama troca de personagem se forem iguais.
  invite(id){
    if(this.phase!=="idle"||!this.people.has(id))return false;
    this.phase="ask";this.peer=id;this.peerName=this.people.get(id).n;this.until=performance.now()+TOCA;this.call();return true;
  },
  call(){this.ring=performance.now();this.tell(this.peer,{a:"ask",w:this.waited(),g:this.sou,n:this.name})},
  cancel(){if(this.phase==="ask"||this.phase==="yes")this.tell(this.peer,{a:"off"});else if(this.phase==="asked")this.answer(false);if(!this.paired){this.phase="idle";this.peer=null}},
  answer(ok){
    if(this.phase!=="asked")return;
    if(ok){this.phase="yes";this.until=performance.now()+6000;this.ring=performance.now();this.tell(this.peer,{a:"yes",w:this.waited(),g:this.sou})}
    else{this.refused.set(this.peer,performance.now()+30000);this.tell(this.peer,{a:"no"});this.phase="idle";this.peer=null}
  },
  over(why){this.phase="idle";this.peer=null;this.cb.over(why)},
  onDirect(m,broker){
    if(typeof m.i!=="string"||!ID.test(m.i))return;
    if(this.paired){if(m.i===this.peer&&!m.a)this.receive(m,broker);return}
    if(!this.door)return;const now=performance.now(),dele=m.i===this.peer,nome=limpaApelido(m.n)||(m.g?"CAJU":"NORI");
    if(m.a==="ask"){
      if(this.refused.get(m.i)>now){this.tell(m.i,{a:"no"});return}
      if(this.phase==="idle"){this.phase="asked";this.peer=m.i;this.peerName=nome;this.until=now+4500;this.cb.invite({id:m.i,g:m.g?1:0,n:nome})}
      else if(dele&&this.phase==="asked")this.until=now+4500;
      else if(dele&&this.phase==="ask"&&this.id<m.i){this.phase="asked";this.answer(true)}
    }else if(!dele)return;
    else if(m.a==="off"&&(this.phase==="asked"||this.phase==="yes"))this.over("cancelou");
    else if(m.a==="no"&&this.phase==="ask")this.over("nao");
    else if(m.a==="yes"&&this.phase==="ask"){
      const mine=this.waited(),his=Number(m.w)||0,h=mine>his; // quem chegou primeiro hospeda
      this.go={a:"go",h:h?this.id:m.i};this.tell(m.i,this.go);this.pair(h,m.g===this.sou?1-this.sou:this.sou);
    }else if(m.a==="go"&&this.phase==="yes")this.pair(m.h===this.id,this.sou);
  },
  pair(host,sou){
    this.pub(this.hall(),{i:this.id,x:1});this.brokers.forEach(b=>b.unsub(this.hall()));this.people.clear();
    this.paired=true;this.phase="paired";this.host=host;this.seen=performance.now();this.raw({k:0},true);
    this.cb.pair(host,sou,this.peerName);this.greet();if(host)this.offer();
  },
  // Fim da partida: continua conectado, mas com endereço novo, para nenhum recado atrasado entrar na próxima.
  leave(why){
    if(!this.paired)return;if(!why)this.raw({b:1},true);this.closeRtc();
    // O endereço antigo ainda fica ouvindo: se o par voltar depois, recebe a resposta de que acabou.
    if(this.ex)this.brokers.forEach(b=>b.unsub(TOPIC+"p/"+this.ex.id));
    this.ex={id:this.id,peer:this.peer,at:0};this.id=this.newId();this.clear();this.door=0;this.brokers.forEach(b=>b.sub(this.mine()));
    this.greet();if(why)this.cb.end(why);
  },

  send(d){if(!this.paired)return;const o={n:++this.nOut,d,at:performance.now()};this.out.push(o);this.raw({n:o.n,d})},
  raw(f,all){
    f.i=this.id;f.k=this.nIn;this.ack=false;if(performance.now()-this.seen>3500)f.s=1; // "não estou te ouvindo"
    if(this.hidden)f.z=1;
    all=all||performance.now()<this.help;const t=JSON.stringify(f);
    if(this.p2p)try{this.dc.send(t);if(!all)return}catch(e){}
    const topic=TOPIC+"p/"+this.peer;
    if(!all&&this.fast&&this.fast.ready)this.fast.publish(topic,t);else this.brokers.forEach(b=>b.publish(topic,t));
  },
  receive(f,broker){
    if(f.b){this.leave("saiu");return}
    const sumido=performance.now()-this.seen>8000;this.seen=performance.now();this.heard=true;this.woke=0;
    if(this.away!==!!f.z){this.away=!!f.z;this.cb.away(this.away)}
    if(sumido&&this.host){this.tries=0;setTimeout(()=>{if(this.paired&&!this.p2p)this.offer()},400)} // tenta de novo a conexão direta
    if(broker===undefined)this.dcSeen=this.seen;
    if(f.s)this.help=this.seen+10000; // o par não me ouve: usa todos os caminhos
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
    if(now-this.last>5000){this.seen=Math.max(this.seen,now-5500);if(!this.woke)this.woke=now;this.brokers.forEach(b=>b.wake())}
    this.last=now;
    if(now-this.friendBeat>this.friendEvery()*1000)this.greet();
    if(!this.paired){
      if(this.phase!=="idle"&&now>this.until){if(this.phase==="ask")this.tell(this.peer,{a:"off"});this.over("sumiu")}
      if(this.phase==="ask"&&now-this.ring>1200)this.call();
      if(this.phase==="yes"&&now-this.ring>1200){this.ring=now;this.tell(this.peer,{a:"yes",w:this.waited(),g:this.sou})}
      if(this.door){
        if(this.reply?now>this.reply:now-this.said>this.every()*1000)this.announce();
        let n=0;this.people.forEach((p,k)=>{if(now>p.until){this.people.delete(k);n++}});if(n)this.cb.change();
      }
      return;
    }
    if(this.go&&!this.heard){
      if(now-this.seen>10000){this.leave("desistiu");return}
      if(now-this.beat>800){this.beat=now;this.tell(this.peer,this.go)}
    }
    if(!this.online&&this.woke)this.woke=now;
    // Voltei, estou conectado e ninguém responde: o par já foi embora.
    if(now-this.seen>ESPERA||(this.woke&&!this.away&&now-this.woke>30000)){this.leave("caiu");return}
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
    pc.oniceconnectionstatechange=()=>{if(this.host&&this.pc===pc&&pc.iceConnectionState==="failed"&&++this.tries<4)setTimeout(()=>{if(this.paired&&this.pc===pc)this.offer()},3000)};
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
document.addEventListener("visibilitychange",()=>net.hide(document.hidden));
addEventListener("pagehide",()=>net.stop()); // avisa o par ao fechar
