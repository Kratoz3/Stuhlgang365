// Sucht dem Praktikanten schnelle Fahrten. Probiert von vielen Zwischenständen aus immer wieder mehrere Eingaben für die nächsten Zehntelsekunden
// und behält die aussichtsreichsten. spur = Funktion x -> z für einen bestimmten Weg, zug = wie streng er sich daran hält. wunsch = Orte, für die er einen Umweg in Kauf nimmt. seh = Menge, in der alle unterwegs gesehenen Orte landen. bahn = ungefähre Spur (z), damit nicht alle Fahrten gleich aussehen. tempo = ab hier nimmt er den Finger vom Löscher
import * as S from '../public/sim.js';
const TAU=6.283185307179586;
const kopie=p=>({...p,combo:p.combo.slice(),got:new Set(p.got),gone:new Set(p.gone),ways:new Set(p.ways),cpt:p.cpt.slice(),safe:p.safe.slice(),tr:p.tr&&{...p.tr},rec:[],log:[],ev:[]});
// Karten mit Checkpoints: bahn ist dann eine Liste von Wegpunkten [x,z] vom Start bis nach Hause. Gewertet wird, wie weit er auf dieser Linie ist
function linie(P){const L=[];let s=0;for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1],l=Math.hypot(bx-ax,bz-az);L.push({ax,az,dx:(bx-ax)/l,dz:(bz-az)/l,l,s});s+=l}
  const at=u=>{u=Math.max(0,u);const e=L.findLast(e=>e.s<=u)||L[0],d=Math.min(u-e.s,e===L.at(-1)?1e9:e.l);return[e.ax+e.dx*d,e.az+e.dz*d,e.dx,e.dz]};
  const ort=(x,z,u0)=>{let b=null;for(const e of L){if(e.s>u0+75||e.s+e.l<u0-40)continue;const t=S.clamp((x-e.ax)*e.dx+(z-e.az)*e.dz,0,e===L.at(-1)?1e9:e.l),qx=x-e.ax-e.dx*t,qz=z-e.az-e.dz*t,d=Math.hypot(qx,qz);if(!b||d<b.d)b={d,u:e.s+t,q:qx*e.dz-qz*e.dx,e}}return b};return{L,at,ort,lang:s}}
export function suche({bahn=0,tempo=99,breite=150,takt=9,seed=1,max=70,seh=null,spur=null,zug=.12,wunsch=null,lohn=60}={}){const R=S.rng(seed),H=S.HOME,Z=H.z||0,x0=S.START.x,x1=H.gate,W=Array.isArray(bahn)?linie(bahn):null,CU=W?S.CPS.map(c=>{let b=[1e9,0];for(let u=0;u<W.lang;u+=2){const [x,z]=W.at(u),d=Math.hypot(x-c.x,z-c.z);if(d<b[0])b=[d,u]}return b[1]}):[];
  const s0=S.newRun();s0.quiet=true;let feld=[{p:s0,l:0,v:null,c:[],s:0,u:0,q:0}],best=null;
  const ziel=p=>{if(spur)return spur(p.x);const u=(p.x-x0)/(x1-x0);return u>.82?Z:u<.06?p.z*.6:bahn};
  const wert=n=>{const p=n.p,dx=x1-p.x,sp=Math.hypot(p.vx,p.vz),z=ziel(p),e=x1-p.x<160?Math.max(0,Math.abs(p.z-Z)-H.w*.6)*1.6:0;return p.x+p.vx*.9+p.pr*.07-Math.abs(p.z-z)*zug-e-(p.down>0?60:0)-p.crashes*80-n.s*.35+(p.tr?1:0)+(wunsch?wunsch.reduce((s,w)=>s+(p.ways.has(w)?lohn:0),0):0)-(dx<60&&sp>0?Math.abs(p.z+p.vz*dx/Math.max(8,p.vx)-Z)*.5:0)};
  // Fortschritt auf der Linie, Tempo entlang der Linie, Abstand davon. Wer an einem Checkpoint vorbeifährt, ist raus
  const wertW=n=>{const p=n.p,o=W.ort(p.x,p.z,n.v.u);if(!o)return-1e9;n.u=o.u;n.q=o.q;const vor=W.at(o.u+Math.hypot(p.vx,p.vz)*.35);if(p.cp<CU.length&&o.u>CU[p.cp]+24)return-1e9;const nah=W.lang-o.u;
    return o.u+(p.vx*vor[2]+p.vz*vor[3])*.9+p.pr*.07-Math.max(0,o.d-6)*zug*3-(nah<150?Math.max(0,Math.abs(p.z-Z)-H.w*.6)*1.6:0)+(nah<60&&p.vx>4?-Math.abs(p.z+p.vz*(x1-p.x)/Math.max(8,p.vx)-Z)*.5:0)+p.cp*14-(p.down>0?60:0)-p.crashes*80-n.s*.35+(p.tr?1:0)+(wunsch?wunsch.reduce((s,w)=>s+(p.ways.has(w)?lohn:0),0):0)};
  for(let i=0;i*takt*2/120<max;i++){const neu=[];
    for(const n of feld){const p=n.p;let d;if(W){const [x,z]=W.at(n.u+Math.max(14,S.speed(p)*.75));d=Math.atan2(x-p.x,z-p.z)}else{const z=ziel(p),dx=Math.min(70,x1+20-p.x);d=Math.atan2(dx,z-p.z)}let e=d-p.h;e-=Math.round(e/TAU)*TAU;const hin=S.clamp(-e*1.7,-1,1),L=[hin,n.l*.6,S.clamp(hin+(R()-.5)*.9,-1,1),0,S.clamp(n.l+(R()-.5)*.8,-1,1)],feuer=S.speed(p)<tempo*S.FAHRT;
      L.forEach((l,k)=>{for(const m of k<2?[0,1]:[k&1]){const q=kopie(p),c=[];let f=feuer&&(p.fire?q.pr>4:q.pr>16);for(let j=0;j<takt&&!q.end;j++){if(q.pr<3)f=false;const a=S.code(l,f,false,m&&j===0);c.push(a);S.drive(q,a);if(!q.end)S.drive(q,a);q.ev.length=0;if(q.down>0)break}
        if(seh&&!q.crashes)for(const w of q.ways)seh.add(w);if(q.down>0||!isFinite(q.x))continue;const o={p:q,l,v:n,c,s:n.s*.9+Math.abs(l-n.l)};if(q.end){if(!best||q.t<best.p.t)best=o;continue}o.w=W?wertW(o):wert(o);if(o.w>-1e8)neu.push(o)}})}
    if(best)break;if(!neu.length){if(process.env.SPUR)console.log('Ende bei',feld[0]?.p.t.toFixed(1),feld.slice(0,4).map(n=>[n.p.x|0,n.p.z|0,n.p.y|0,n.u|0,n.p.cp]).join(' | '));return null}
    // Vielfalt: höchstens sechs Stände je Gegend und Höhe
    neu.sort((a,b)=>b.w-a.w);const zahl=new Map;feld=[];for(const n of neu){const k=Math.round((W?n.q:n.p.z)/7)+'/'+(n.p.air?1:0)+'/'+Math.round((n.p.y-S.ground(n.p.x,n.p.z))/4)+(W?'/'+Math.round(n.p.h*2.5)+'/'+Math.round(S.speed(n.p)/9):''),c=zahl.get(k)||0;if(c>=(W?4:6))continue;zahl.set(k,c+1);feld.push(n);if(feld.length>=breite)break}}
  if(!best)return null;const L=[];for(let n=best;n;n=n.v)L.unshift(n.c);const log=S.enc(L.flat()),p=S.resim(log);return p&&{log,t:p.t,tricks:p.tricks,crashes:p.crashes,ways:[...p.ways]}}
