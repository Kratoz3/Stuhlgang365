// Ton: alles wird im Browser erzeugt, keine Dateien
let AC,hiss,roll,wind,mute=false;try{mute=localStorage.getItem('feierabend:mute')==='1'}catch(e){}
export const stumm=()=>mute;
export function schalten(){mute=!mute;if(AC)AC.out.gain.value=mute?0:.8;try{localStorage.setItem('feierabend:mute',mute?'1':'0')}catch(e){}return mute}
export const ruhe=an=>{if(an)AC?.suspend?.();else AC?.resume?.()};
export function audio(){if(AC){AC.resume();return}try{AC=new (window.AudioContext||window.webkitAudioContext)();const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.nb=b;AC.out=AC.createGain();AC.out.gain.value=mute?0:.8;AC.out.connect(AC.destination);
  const loop=(type,f,q)=>{const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl).connect(g).connect(AC.out);s.start();return{g:g.gain,f:fl.frequency}};hiss=loop('bandpass',3200,.6);roll=loop('lowpass',180,1);wind=loop('bandpass',500,.7)}catch(e){AC=null}}
export function noise(f,t,v,type='lowpass'){if(!AC)return;const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain(),n=AC.currentTime;s.buffer=AC.nb;fl.type=type;fl.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(fl).connect(g).connect(AC.out);s.start(n,Math.random());s.stop(n+t)}
export function tone(f,t,v,to=f,type='triangle',wait=0){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+wait;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(AC.out);o.start(n);o.stop(n+t)}
// Dauergeräusche: Rollen, Löscher, Fahrtwind
export const mix=(v,fire,air,w=0)=>{if(!AC)return;const n=AC.currentTime;hiss.g.setTargetAtTime(fire?.34:0,n,.03);roll.g.setTargetAtTime(air?0:v/46*.7,n,.05);roll.f.setTargetAtTime(90+v*9,n,.05);wind.g.setTargetAtTime(w*w*.5,n,.08);wind.f.setTargetAtTime(350+w*1100,n,.08)};
