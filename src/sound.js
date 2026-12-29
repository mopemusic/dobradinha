// ===== SOM =====
// Sintetizado na hora: só onda quadrada e ruído de 1 bit, sem arquivos de áudio.
// Nota: [frequência, início, duração, frequência final, volume, onda]. Frequência 0 = ruído
// (e "frequência final" vira a velocidade dele: menor = mais abafado).
const SOUNDS={
  step:[[0,0,.022,.22,.3]],push:[[92,0,.055,64,.55,"triangle"],[0,.005,.04,.09,.16]],bump:[[98,0,.05,72,.5,"triangle"]],
  button:[[523,0,.05],[784,.05,.09]],door:[[131,0,.07],[165,.07,.07],[196,.14,.07],[262,.21,.14]],
  gate:[[165,0,.04,0,.6],[220,.05,.05,0,.6]],shut:[[196,0,.04,0,.5],[147,.05,.05,0,.5]],
  key:[[784,0,.05,0,.7],[1047,.05,.05,0,.7],[1319,.1,.09,0,.7]],unlock:[[262,0,.04],[0,.05,.05,.5,.4],[523,.1,.1]],
  hole:[[196,0,.13,58,.9,"triangle"],[0,.12,.06,.1,.4]],splash:[[0,0,.05,.5,.35],[0,.05,.14,.22,.3]],
  exit:[[392,0,.06],[523,.06,.06],[659,.12,.1]],
  win:[[523,0,.08],[659,.08,.08],[784,.16,.08],[1047,.24,.2]],
  end:[[523,0,.12],[523,.14,.06],[523,.22,.06],[698,.3,.18],[880,.5,.12],[784,.64,.12],[880,.78,.12],[1047,.92,.4]],
  start:[[262,0,.06],[392,.07,.1]],restart:[[392,0,.05],[262,.05,.08]],undo:[[523,0,.09,262]],swap:[[330,0,.04,0,.6],[494,.04,.05,0,.6]],
  move:[[330,0,.025,0,.6]],ok:[[440,0,.04],[660,.04,.06]],back:[[440,0,.04],[294,.04,.06]],emote:[[587,0,.035,0,.6],[880,.045,.05,0,.6]],
  pair:[[392,0,.08],[523,.08,.08],[392,.18,.08],[659,.26,.18]],msg:[[784,0,.05],[988,.08,.08]],lost:[[330,0,.12],[262,.13,.12],[196,.26,.25]]
};
let audio=null,volume=null,noise=null;
function wakeAudio(){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC||!settings.sound)return;
  if(!audio){
    try{audio=new AC({latencyHint:"interactive"})}catch(e){return}
    volume=audio.createGain();volume.gain.value=.07;volume.connect(audio.destination);
    noise=audio.createBuffer(1,audio.sampleRate>>1,audio.sampleRate);const d=noise.getChannelData(0);let v=1;
    for(let i=0;i<d.length;i++){if(i%6===0)v=Math.random()<.5?-1:1;d[i]=v}
  }
  if(audio.state!=="running")audio.resume().catch(()=>{});
}
function sound(name){
  window.lastSound=name;
  if(!settings.sound||!audio||audio.state!=="running")return;
  const vary=name==="step"||name==="push"?.88+Math.random()*.24:1; // passos nunca soam idênticos
  for(const [f,at,time,to,vol,wave] of SOUNDS[name]){
    const t=audio.currentTime+at,g=audio.createGain();let o;
    if(f){o=audio.createOscillator();o.type=wave||"square";o.frequency.setValueAtTime(f*vary,t);if(to)o.frequency.linearRampToValueAtTime(to*vary,t+time)}
    else{o=audio.createBufferSource();o.buffer=noise;o.playbackRate.value=(to||1)*vary}
    g.gain.setValueAtTime(vol||1,t);if(vol)g.gain.linearRampToValueAtTime(0,t+time);
    o.connect(g);g.connect(volume);o.start(t);o.stop(t+time);
  }
}
// O navegador só libera o som depois do primeiro toque ou tecla.
for(const e of ["pointerdown","pointerup","keydown"])addEventListener(e,wakeAudio,true);
document.addEventListener("visibilitychange",()=>{if(audio)document.hidden?audio.suspend():settings.sound&&audio.resume()});
