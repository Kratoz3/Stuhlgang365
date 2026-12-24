// Runde Haufen, die zum Boden gehören: Man kommt aus jeder Richtung hinauf. Gemeinsam für alle neueren Karten
// Je Haufen: Grat von a nach b, Fuß r Meter davon entfernt, y = Höhe des Grats. Oben eine kleine Kuppe, dazwischen gleichmäßig schräg, unten sanft auslaufend. rund = als Kuppel gewölbt
import {clamp,sin} from '../sim.js';
const HF=16,KUPPE=1.4,RUND=.26;
export function huegelwerk(kahl){let L=[],feld=new Map;
  const setze=N=>{const alt=L;L=N;feld=new Map;for(const h of L){const r=h.r*1.15;for(let i=Math.floor((Math.min(h.ax,h.bx)-r)/HF);i<=Math.floor((Math.max(h.ax,h.bx)+r)/HF);i++)for(let j=Math.floor((Math.min(h.az,h.bz)-r)/HF);j<=Math.floor((Math.max(h.az,h.bz)+r)/HF);j++){const k=i*4096+j;if(!feld.has(k))feld.set(k,[]);feld.get(k).push(h)}}return alt};
  const auf=(h,x,z,y)=>{const ex=h.bx-h.ax,ez=h.bz-h.az,l=ex*ex+ez*ez,t=l>0?clamp(((x-h.ax)*ex+(z-h.az)*ez)/l,0,1):0,dx=x-h.ax-ex*t,dz=z-h.az-ez*t;let d=Math.sqrt(dx*dx+dz*dz),f;
    if(h.rund){const q=d/h.r;if(q>=1)return y;const e=1-q*q;f=q<.72?1-q*q*.79:e*e*2.545}else{d*=1+.06*sin(x*.23+h.az)+.05*sin(z*.27+h.ax);const u=1-(d-KUPPE)/(h.r-KUPPE);if(u<=0)return y;f=u>=1?1:u<RUND?u*u/(2*RUND)/(1-RUND):u>1-RUND?1-(1-u)*(1-u)/(2*RUND)/(1-RUND):(u-RUND/2)/(1-RUND)}
    return h.y>y?y+(h.y-y)*f:y};
  const ground=(x,z)=>{const y=kahl(x,z),N=feld.get(Math.floor(x/HF)*4096+Math.floor(z/HF));if(!N)return y;let m=y;for(const h of N){const v=auf(h,x,z,y);if(v>m)m=v}return m};
  return{setze,ground,auf}}
// Rinne im Hang (Rutsche, Bobbahn): Punkte [z, x], B halbe Breite, tief unter dem Hang, rand = Wandhöhe
export function rinne(BOGEN,B,natur,{tief=2,rand=4.6,aus=21}={}){const n=BOGEN.length,z0=BOGEN[0][0],z1=BOGEN[n-1][0],st=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)},ease=t=>t*t*(3-2*t);
  const mitte=z=>{if(z<=z0)return BOGEN[0][1];for(let i=1;i<n;i++)if(z<BOGEN[i][0]){const [a,u]=BOGEN[i-1],[b,v]=BOGEN[i],t=(z-a)/(b-a);return u+(v-u)*(.45*t+.55*ease(t))}return BOGEN[n-1][1]},ab=(x,z)=>{const m=(mitte(z+1)-mitte(z-1))/2;return(x-mitte(z))/Math.sqrt(1+m*m)};
  const X0=Math.min(...BOGEN.map(q=>q[1]))-aus*2,X1=Math.max(...BOGEN.map(q=>q[1]))+aus*2;
  return{z0,z1,B,mitte,ab,auf:(x,z)=>z>z0&&z<z1&&x>X0&&x<X1&&Math.abs(ab(x,z))<B,grabe:(x,z,y)=>{if(x<X0||x>X1||z<z0-26||z>z1+26)return y;const m=st(z0-22,z0+6,z)*(1-st(z1-4,z1+24,z));if(m<=0)return y;const d=Math.abs(ab(x,z));if(d>=aus)return y;const c=natur(mitte(z),z)-tief,w=B+1.6,h=d<w?c+rand*(d/w)*(d/w):c+rand+(y-c-rand)*st(w,aus,d);return y+(h-y)*m}}}
