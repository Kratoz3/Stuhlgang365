// Fahrer, Stühle, Kostüme und Geister. Blick nach +z, Ursprung am Boden unter dem Stuhl
import {OPT,LK} from './items.js';
import {lerp} from './sim.js';
import * as T from './three.module.min.js';
export function fahrer({scene,part,text,glow}){
/* ---------- Fahrer und Stuhl (Blick nach +z) ---------- */
function makeRacer(L){
  const G=()=>new T.Group(),g=G(),piv=G(),inner=G(),chair=G(),man=G(),mov=[];g.add(piv);piv.position.y=.8;piv.add(inner);inner.position.y=-.8;inner.add(chair,man);
  const is=k=>OPT[k][L[k]]??OPT[k][0],skin=is('skin'),hair=is('hair'),shirt=is('shirt'),sc=is('chair'),cut=is('cut'),ex=is('extra'),face=is('face'),fit=is('fit'),seat=is('seat'),fuel=is('fuel');
  const sub=(to,x,y,z,list,fn,mat)=>{const q=G();part(q,list,mat);q.position.set(x,y,z);to.add(q);mov.push([q,fn]);return q};
  const DK='#2f2a3d',W='#f7f4ee',GOLD='#f3c23c',GR='#aab2ba',H=Math.PI/2,both=f=>[-1,1].flatMap(f),wheels=(x,z)=>both(a=>both(b=>[['ball',[a*x,.08,b*z],[.16,.16,.16],'#15121c']]));
  /* ----- Sitz ----- */
  let gx=-.5;const c=[];
  if(seat==='Bürostuhl'){c.push(['cyl',[0,.36,0],[.1,.36,.1],'#8b8494'],['box',[0,.56,0],[.62,.12,.6],DK],['box',[0,.95,-.3],[.56,.6,.1],sc,[-.12,0,0]],['box',[0,.66,-.3],[.12,.3,.08],DK]);
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5+.3;c.push(['box',[Math.sin(a)*.2,.17,Math.cos(a)*.2],[.08,.06,.42],DK,[0,a,0]],['ball',[Math.sin(a)*.4,.08,Math.cos(a)*.4],[.16,.16,.16],'#15121c'])}
    for(const d of[-1,1])c.push(['box',[d*.36,.78,0],[.07,.05,.4],DK],['box',[d*.36,.67,0],[.05,.22,.06],DK])}
  if(seat==='Klo'){c.push(['box',[0,.15,0],[.66,.06,1.15],'#c98b52'],...wheels(.26,.44),['taper',[0,.37,.05],[.5,.4,.62],W,[Math.PI,0,0]],['cyl',[0,.58,.05],[.62,.07,.74],sc],['box',[0,.86,-.42],[.6,.52,.2],W],['box',[0,1.14,-.42],[.64,.06,.25],W],['cyl',[0,1.19,-.42],[.13,.05,.13],'#8b8494'],['box',[0,.9,-.29],[.5,.56,.05],sc],['cyl',[.42,.66,-.2],[.2,.16,.2],'#fff',[0,0,H]]);
    sub(chair,.42,.58,-.28,[['box',[0,-.12,0],[.15,.34,.01],'#fff']],(q,t)=>q.rotation.x=.7+Math.sin(t*15)*.3)}
  if(seat==='Einkaufswagen'){gx=-.62;c.push(['box',[0,.44,.05],[.74,.04,1.15],GR],['cyl',[0,1.06,-.64],[.09,.86,.09],sc,[0,0,H]],...wheels(.3,.46));
    for(const d of[-1,1]){for(const y of[.56,.72,.88])c.push(['box',[d*.38,y,.05],[.03,.03,1.15],GR]);for(let i=0;i<6;i++)c.push(['box',[d*.38,.66,-.5+i*.22],[.03,.44,.03],GR]);c.push(['box',[d*.38,.98,-.6],[.04,.2,.04],GR],['box',[d*.3,.26,.46],[.05,.34,.05],GR],['box',[d*.3,.26,-.46],[.05,.34,.05],GR])}
    for(const z of[-.52,.62])for(let i=0;i<5;i++)c.push(['box',[-.3+i*.15,.66,z],[.03,.44,.03],GR]);c.push(['box',[0,.88,-.52],[.76,.03,.03],GR],['box',[0,.72,-.52],[.76,.03,.03],GR])}
  if(seat==='Omas Sessel'){gx=-.68;c.push(['box',[0,.4,0],[.9,.36,.84],sc],['box',[0,1.02,-.4],[.9,1,.2],sc],['cyl',[0,1.52,-.4],[.2,.9,.2],sc,[0,0,H]],['box',[0,1.36,-.29],[.44,.3,.03],'#fff8ea'],...wheels(.34,.32));for(const d of[-1,1])c.push(['box',[d*.44,.62,.02],[.16,.4,.8],sc],['cyl',[d*.44,.84,.02],[.22,.82,.22],sc,[H,0,0]],['box',[d*.42,1.2,-.26],[.12,.5,.24],sc],['cyl',[d*.44,.84,.44],[.14,.03,.14],'#fff8ea',[H,0,0]])}
  if(seat==='Gymnastikball'){c.push(['cyl',[0,.13,0],[.7,.08,.7],DK],...wheels(.26,.26));sub(chair,0,.42,0,[['ball',[0,0,0],[.84,.7,.84],sc],['box',[0,0,0],[.12,.69,.7],'#fff'],['ball',[-.12,0,0],[.7,.69,.82],sc],['ball',[.12,0,0],[.7,.69,.82],sc]],(q,t)=>{q.rotation.y=t*3;q.scale.y=1+Math.sin(t*16)*.05})}
  if(seat==='Badewanne'){gx=-.72;c.push(['box',[0,.3,.2],[.98,.1,1.8],W],['box',[0,.62,-.72],[1.06,.62,.1],sc,[-.15,0,0]],['box',[0,.56,1.12],[1.02,.46,.1],sc,[.15,0,0]],['cyl',[0,.8,1.2],[.07,.4,.07],GOLD],['box',[0,.98,1.12],[.07,.07,.22],GOLD]);for(const d of[-1,1]){c.push(['box',[d*.5,.56,.2],[.08,.46,1.86],sc],['cyl',[d*.52,.81,.2],[.12,1.92,.12],W,[H,0,0]]);for(const z of[-.5,.9])c.push(['ball',[d*.42,.14,z],[.24,.26,.24],GOLD])}
    c.push(['ball',[.5,.95,.75],[.18,.16,.22],GOLD],['ball',[.5,1.06,.82],[.13,.13,.13],GOLD],['cone',[.5,1.05,.91],[.07,.08,.07],'#e0793f',[H,0,0]]);
    for(let i=0;i<9;i++)c.push(['ball',[Math.sin(i*2.4)*.33,.76+i%3*.05,-.4+i*.17],[.26,.22,.26],'#fff'])}
  if(seat==='Goldthron'){gx=-.66;c.push(['box',[0,.38,0],[.86,.34,.8],GOLD],['box',[0,.6,.02],[.66,.1,.64],sc],['box',[0,1.2,-.38],[.84,1.5,.12],GOLD],['box',[0,1.15,-.31],[.6,1,.05],sc],...wheels(.34,.32));for(const x of[-.34,0,.34])c.push(['cone',[x,2.08+(x?0:.1),-.38],[.24,x?.34:.54,.16],GOLD],['ball',[x,x?2.28:2.5,-.38],[.12,.12,.12],'#e02b20']);for(const d of[-1,1])c.push(['box',[d*.42,.78,.02],[.13,.12,.76],GOLD],['ball',[d*.42,.84,.4],[.2,.2,.2],GOLD],['box',[d*.42,.6,.36],[.11,.3,.11],GOLD])}
  if(seat==='Gummiente'){gx=-.72;const Y='#ffd23f';c.push(['ball',[0,.42,.05],[1.24,.8,1.6],Y],['cone',[0,.72,-.82],[.5,.5,.24],Y,[-.8,0,0]],['cyl',[0,.7,.85],[.4,.5,.4],Y],...wheels(.34,.4));for(const d of[-1,1])c.push(['ball',[d*.6,.5,-.05],[.22,.44,.8],'#f7be1c',[.25,0,0]]);
    sub(chair,0,1.06,1.02,[['ball',[0,0,0],[.62,.58,.62],Y],['box',[0,-.05,.34],[.34,.07,.26],'#f0812f'],['box',[0,-.12,.32],[.26,.05,.2],'#d9661d'],...both(d=>[['ball',[d*.2,.1,.2],[.12,.14,.1],'#1c1720']])],(q,t)=>q.rotation.z=Math.sin(t*8)*.14)}
  part(chair,c);
  /* ----- Outfit ----- */
  let arm=shirt,thigh='#4a4468',shin='#4a4468',shoe='#5b2a1c',hatY=0,hood=false;const m=[],body=(col,s=[.46,.62,.28])=>m.push(['box',[0,.98,-.1],s,col,[.12,0,0]]);
  const tie=col=>sub(man,.12,1.3,-.12,[['box',[0,0,-.22],[.11,.03,.44],col],['box',[0,0,-.5],[.15,.03,.16],col]],(q,t)=>q.rotation.set(.35+Math.sin(t*22)*.16,Math.sin(t*17)*.25,0));
  if(fit==='Krawatte'){body(shirt);tie('#e02b20')}
  if(fit==='Hawaiihemd'){body(shirt,[.52,.64,.34]);thigh='#e9d3a2';shin=skin;shoe='#c98b52';for(const [x,y,k] of[[-.15,1.15,0],[.13,1.02,1],[-.08,.86,2],[.17,.78,0],[.02,1.22,2],[-.2,.98,1]])for(const z of[-.29,.09])m.push(['ball',[x,y,z+(1-y)*.1],[.13,.13,.04],['#ff6f61','#ffe08a','#ffffff'][k]],['ball',[x+.05,y+.05,z+(1-y)*.1],[.08,.08,.05],'#4f9a5a'])}
  if(fit==='Bademantel'){body(shirt,[.58,.68,.38]);thigh=skin;shin=skin;shoe='#f29ac0';m.push(['box',[0,.72,.02],[.6,.26,.56],shirt],['box',[.1,1.12,.1],[.07,.44,.04],'#fff',[0,0,-.4]],['box',[-.1,1.12,.1],[.07,.44,.04],'#fff',[0,0,.4]],['box',[0,.84,-.08],[.6,.07,.4],'#fff']);sub(man,.12,.84,-.3,[['box',[0,0,-.2],[.06,.03,.42],'#fff'],['box',[.1,-.04,-.16],[.06,.03,.34],'#fff']],(q,t)=>q.rotation.set(Math.sin(t*19)*.2,Math.sin(t*13)*.3,0))}
  if(fit==='Superheld'){body(shirt);thigh=shin=shirt;shoe='#e02b20';m.push(['box',[0,.72,.05],[.46,.13,.44],'#e02b20'],['ball',[0,1.08,.06],[.24,.24,.06],GOLD]);sub(man,0,1.3,-.36,[['box',[0,-.3,0],[.56,.62,.03],'#e02b20'],['box',[0,-.74,-.03],[.68,.34,.03],'#c8211a',[.12,0,0]]],(q,t)=>q.rotation.x=1.05+Math.sin(t*14)*.16)}
  if(fit==='Strickpulli'){body(shirt,[.54,.64,.36]);for(const z of[-.29,.09]){for(let i=0;i<5;i++)m.push(['box',[-.2+i*.1,1.14,z],[.07,.07,.02],i%2?'#fff':'#3f8f56',[0,0,.78]],['box',[-.2+i*.1,.84,z+.03],[.07,.07,.02],i%2?'#e02b20':'#fff',[0,0,.78]]);m.push(['cone',[0,1,z+.02],[.2,.2,.03],'#3f8f56'])}m.push(['cyl',[0,1.3,-.05],[.36,.12,.34],'#fff'])}
  if(fit==='Chefanzug'){arm=thigh=shin=DK;shoe='#15121c';body(DK,[.52,.64,.34]);m.push(['box',[0,1.08,.08],[.16,.4,.02],'#fff'],['box',[.15,1.18,.09],[.08,.05,.02],'#e02b20']);tie(GOLD)}
  if(fit==='Banane'){const Y='#ffd93b';arm=thigh=shin=skin;shoe='#fff';hood=true;hatY=.62;m.push(['cyl',[0,1.02,-.16],[.62,.86,.5],Y],['cyl',[0,1.6,-.2],[.54,.5,.44],Y,[-.1,0,0]],['cone',[0,1.98,-.27],[.46,.44,.38],Y,[-.25,0,0]],['cyl',[0,2.2,-.34],[.1,.2,.1],'#6b4a1e',[-.3,0,0]],['box',[0,1.1,-.415],[.03,.8,.02],'#d9a91f'],['box',[.2,1.1,-.35],[.03,.8,.02],'#d9a91f'],['box',[-.2,1.1,-.35],[.03,.8,.02],'#d9a91f'])}
  if(fit==='Dino'){const D='#5fae57',S='#f0812f';arm=thigh=shin=shoe=D;hood=true;hatY=.16;body(D,[.58,.7,.42]);m.push(['box',[0,.96,.12],[.34,.5,.03],'#d9e8a8'],['box',[0,1.52,-.12],[.44,.42,.36],D],['box',[0,1.72,.08],[.42,.12,.34],D],...both(d=>[['ball',[d*.14,1.82,.08],[.13,.13,.13],'#fff'],['ball',[d*.14,1.83,.13],[.06,.07,.06],'#15121c']]));for(let i=0;i<5;i++)m.push(['cone',[-.16+i*.08,1.63,.24],[.06,.1,.05],'#fff',[Math.PI,0,0]]);for(let i=0;i<4;i++)m.push(['cone',[0,1.78-i*.26,-.32],[.2,.2,.1],S,[-1.1,0,0]]);
    sub(man,0,.78,-.42,[['box',[0,0,-.2],[.3,.28,.46],D],['box',[0,.05,-.56],[.2,.2,.4],D,[.1,0,0]],['box',[0,.12,-.86],[.12,.12,.32],D,[.2,0,0]],['cone',[0,.22,-.2],[.16,.18,.08],S],['cone',[0,.22,-.54],[.13,.15,.07],S]],(q,t)=>q.rotation.y=Math.sin(t*9)*.45)}
  const iB=m.length; // bis hier Oberkörper, dann Arme und Beine, danach der Kopf: so lässt er sich für die Gliederpuppe zerlegen
  m.push(['box',[0,.68,.05],[.44,.2,.42],thigh]);
  for(const d of[-1,1])m.push(['box',[d*.13,.72,.42],[.17,.17,.62],thigh,[-.12,0,0]],['box',[d*.15,.72,.88],[.15,.15,.5],shin,[.1,0,0]],['box',[d*.16,.72,1.14],[.16,.28,.15],shoe,[-.2,0,0]]);
  m.push(['box',[.3,1.06,.05],[.13,.14,.42],arm,[.5,0,0]],['box',[-.32,1.04,0],[.13,.42,.14],arm,[.2,0,-.3]],['box',[-.4,.86,-.06],[.13,.13,.3],skin],['box',[.3,.95,.26],[.12,.12,.12],skin]);
  /* ----- Kopf, Haare, Gesicht ----- */
  const iH=m.length;
  m.push(['box',[0,1.46,-.02],[.28,.3,.28],skin],['box',[0,1.45,.14],[.08,.08,.06],skin]);
  if(!hood){const cap=()=>m.push(['box',[0,1.6,-.05],[.33,.16,.33],hair]),back=()=>m.push(['box',[0,1.47,-.18],[.32,.24,.08],hair]);
    if(!['Glatze','Irokese','Mönch','Afro'].includes(cut)){cap();back()}
    if(cut==='Lang')m.push(['box',[0,1.27,-.2],[.36,.5,.1],hair],['box',[.17,1.4,-.06],[.06,.36,.24],hair],['box',[-.17,1.4,-.06],[.06,.36,.24],hair]);
    if(cut==='Dutt')m.push(['ball',[0,1.76,-.12],[.24,.24,.24],hair]);
    if(cut==='Locken')for(const [x,y,z] of[[-.13,1.66,.04],[.13,1.66,.04],[0,1.74,-.06],[-.17,1.54,-.12],[.17,1.54,-.12],[0,1.58,-.22],[-.1,1.42,-.21],[.1,1.42,-.21]])m.push(['ball',[x,y,z],[.24,.22,.24],hair]);
    if(cut==='Irokese')for(let i=0;i<6;i++){const a=-.55+i*.42;m.push(['cone',[0,1.58+Math.cos(a)*.22,-.04-Math.sin(a)*.24],[.09,.34,.2],hair,[-a,0,0]])}
    if(cut==='Vokuhila'){m.push(['box',[0,1.24,-.22],[.36,.44,.08],hair],['box',[0,1.04,-.26],[.28,.14,.08],hair,[.4,0,0]])}
    if(cut==='Afro')m.push(['ball',[0,1.72,-.1],[.86,.74,.76],hair]);
    if(cut==='Antennen')for(const d of[-1,1])m.push(['cone',[d*.24,1.84,-.06],[.13,.46,.13],hair,[0,0,-d*.5]],['ball',[d*.17,1.68,-.06],[.12,.1,.12],'#e02b20']);
    if(cut==='Mönch'){back();m.push(['box',[.16,1.5,-.06],[.05,.16,.28],hair],['box',[-.16,1.5,-.06],[.05,.16,.28],hair],['box',[0,1.57,.13],[.3,.05,.04],hair])}}
  /* ----- Mimik: Augen, Brauen und Mund sind einzelne Klötzchen und werden je nach Lage getauscht. Wandert beim Sturz mit dem Kopf mit ----- */
  const mimik=(()=>{const g=G();g.position.y=1.46;man.add(g);const AU='#2a1c2b',ZA='#fffdf6',RO='#d9486a',HO='#4a1620',br=['#ece6dc','#a39ca8'].includes(hair)?'#6b5f6e':hair,blind=face==='Riesenaugen'||face==='Gurkenmaske'||ex==='Brille',stumm=face==='Entenschnabel';
    const bart=['Schnauzer','Zwirbelbart'].includes(face),mz=face==='Vollbart'?.182:face==='Gurkenmaske'?.16:.15,my=bart?-.137:-.1,by=face==='Riesenaugen'?.235:ex==='Brille'?.135:.12,wahl=l=>{const o={};for(const n in l){const q=G();if(l[n].length)part(q,l[n]);q.visible=false;g.add(q);o[n]=q}return o};
    const M=(x,y,w,h,c,z=0,r=0)=>['box',[x,my+y,mz+z],[w,h,.014],c,[0,0,r]],E=(d,x,y,w,h,c,z=0,r=0)=>['box',[d*.075+d*x,.045+y,.15+z],[w,h,.012],c,[0,0,d*r]];
    const augen=wahl(blind?{}:{auf:both(d=>[E(d,0,0,.05,.06,AU)]),gross:face==='Monokel'?both(d=>[E(d,0,0,.055,.075,AU)]):both(d=>[E(d,.004,.008,.108,.12,ZA),E(d,-.006,.004,.045,.055,AU,.009)]),eng:both(d=>[E(d,0,-.004,.08,.024,AU)]),zu:both(d=>[E(d,0,-.008,.075,.015,AU)]),bogen:both(d=>[E(d,-.02,0,.05,.018,AU,0,.65),E(d,.02,0,.05,.018,AU,0,-.65)]),kreuz:both(d=>[E(d,0,0,.1,.022,AU,0,.785),E(d,0,0,.1,.022,AU,0,-.785)])});
    const B=(y,r,x=0)=>both(d=>[['box',[d*(.08+x),by+y,.162],[.095,.024,.022],br,[0,0,d*r]]]),brauen=wahl({ruhig:B(0,0),hoch:B(.045,-.12),boese:B(-.02,.42,-.006),sorge:B(.03,-.42)});
    const mund=wahl(stumm?{}:{strich:[M(0,0,.09,.018,AU)],klein:[M(0,-.008,.055,.062,HO)],grins:[M(0,-.004,.17,.07,HO),M(0,.012,.15,.034,ZA,.008),M(-.09,.028,.024,.03,AU,.002),M(.09,.028,.024,.03,AU,.002)],zaehne:[M(0,0,.165,.072,HO),M(0,0,.148,.054,ZA,.008),...[-.045,0,.045].map(x=>M(x,0,.006,.054,AU,.014)),M(0,0,.148,.007,AU,.014)],
      schrei:[['box',[0,my-.1,mz-.07],[.2,.09,.13],face==='Vollbart'?hair:skin],M(0,-.035,.125,.145,HO),M(0,.024,.1,.024,ZA,.008),M(0,-.08,.075,.04,RO,.008)],wellig:[M(-.045,0,.045,.02,AU,0,.5),M(0,0,.045,.02,AU,0,-.5),M(.045,0,.045,.02,AU,0,.5)]});
    const LAGE={ruhig:['auf','ruhig','strich'],druck:['eng','boese','zaehne'],luft:['gross','hoch','klein'],flip:['gross','hoch','schrei'],angst:['gross','sorge','zaehne'],froh:['bogen','hoch','grins'],x:['kreuz','sorge','wellig'],genuss:['zu','ruhig','grins']};let jetzt='';
    const zeig=(o,n)=>{for(const k in o)o[k].visible=k===n};
    return{g,set(n,t=0){let [a,b,c]=LAGE[n]||LAGE.ruhig;if(a==='auf'&&t%3.4<.13)a='zu';const k=a+b+c;if(k===jetzt)return;jetzt=k;zeig(augen,a);zeig(brauen,b);zeig(mund,c)}}})();mimik.set('ruhig',1);
  if(face==='Schnauzer')m.push(['box',[0,1.385,.165],[.2,.06,.05],hair]);
  if(face==='Zwirbelbart')m.push(['box',[0,1.39,.165],[.24,.045,.04],hair],...both(d=>[['box',[d*.15,1.42,.16],[.05,.1,.04],hair,[0,0,-d*.5]],['ball',[d*.18,1.48,.16],[.07,.07,.05],hair]]));
  if(face==='Vollbart')m.push(['box',[0,1.33,.07],[.32,.16,.2],hair],['box',[0,1.22,.09],[.2,.14,.12],hair],['box',[0,1.4,.155],[.2,.04,.03],hair]);
  if(face==='Clownsnase')m.push(['ball',[0,1.45,.21],[.17,.17,.17],'#e02b20'],...both(d=>[['ball',[d*.1,1.4,.135],[.09,.07,.03],'#f29ac0']]));
  if(face==='Riesenaugen'){m.push(...both(d=>[['ball',[d*.1,1.55,.15],[.22,.24,.14],'#fff']]));for(const d of[-1,1])sub(man,d*.1,1.55,.215,[['ball',[0,0,0],[.09,.1,.04],'#15121c']],(q,t)=>{q.position.x=d*.1+Math.sin(t*(11+d*3))*.045;q.position.y=1.55+Math.cos(t*(13-d*2))*.045})}
  if(face==='Monokel')m.push(['cyl',[-.07,1.5,.155],[.14,.03,.14],GOLD,[H,0,0]],['cyl',[-.07,1.5,.165],[.1,.03,.1],'#dff3f6',[H,0,0]],['box',[-.07,1.5,.185],[.04,.04,.01],'#2a1c2b'],['box',[-.15,1.36,.14],[.012,.24,.012],GOLD,[0,0,.25]],['box',[.07,1.57,.15],[.08,.02,.02],hair,[0,0,.3]]);
  if(face==='Gurkenmaske')m.push(['box',[0,1.46,.125],[.29,.29,.04],'#a9dba0'],['box',[0,1.45,.16],[.09,.09,.05],'#a9dba0'],['box',[0,1.37,.15],[.1,.03,.01],'#d9727a'],...both(d=>[['cyl',[d*.075,1.51,.16],[.13,.03,.13],'#3f8f46',[H,0,0]],['cyl',[d*.075,1.51,.172],[.1,.02,.1],'#e2f2c4',[H,0,0]]]));
  if(face==='Entenschnabel')m.push(['box',[0,1.42,.22],[.2,.045,.2],'#f0812f'],['box',[0,1.375,.2],[.16,.035,.15],'#d9661d']);
  const mesh=part(man,m);
  /* ----- Auf dem Kopf ----- */
  const hat=G();hat.position.y=cut==='Afro'&&!hood&&!['Headset','Käppi'].includes(ex)?.36:hatY;man.add(hat);const h=[];
  if(ex==='Käppi')h.push(['box',[0,1.68,-.04],[.36,.14,.36],'#e02b20'],['box',[0,1.63,.22],[.3,.04,.2],'#8f1510']);
  if(ex==='Headset')h.push(['box',[0,1.7,-.03],[.38,.05,.07],'#2a2433'],...both(d=>[['cyl',[d*.18,1.48,-.02],[.14,.07,.14],'#2a2433',[0,0,H]]]),['box',[.15,1.38,.12],[.03,.03,.22],'#2a2433',[0,-.4,0]]);
  if(ex==='Partyhut')h.push(['cone',[0,1.88,-.04],[.28,.44,.28],GOLD],['ball',[0,2.12,-.04],[.12,.12,.12],'#e02b20']);
  if(ex==='Brille'){hat.position.y=0;h.push(...both(q=>[['box',[q*.075,1.5,.15],[.12,.09,.02],'#2a2433'],['box',[q*.145,1.5,.02],[.02,.03,.26],'#2a2433']]))}
  if(ex==='Klorolle'){h.push(['cyl',[0,1.82,-.04],[.38,.28,.38],'#fff'],['cyl',[0,1.965,-.04],[.14,.02,.14],'#a8794a']);sub(hat,0,1.9,-.23,[['box',[0,0,-.28],[.26,.01,.56],'#fff']],(q,t)=>q.rotation.set(.25+Math.sin(t*16)*.22,Math.sin(t*11)*.2,0))}
  if(ex==='Lampenschirm')h.push(['taper',[0,1.72,-.02],[.74,.44,.74],'#f3cf8c'],['cyl',[0,1.51,-.02],[.75,.03,.75],'#c98b52'],['cyl',[0,1.94,-.02],[.53,.03,.53],'#c98b52'],['ball',[0,1.98,-.02],[.09,.09,.09],GOLD]);
  if(ex==='Topfpflanze'){h.push(['taper',[0,1.8,-.04],[.38,.28,.38],'#c9693f',[Math.PI,0,0]],['cyl',[0,1.94,-.04],[.4,.06,.4],'#b55a33']);const v=[];for(let i=0;i<6;i++){const a=i*1.05;v.push(['cone',[Math.cos(a)*.14,.22,Math.sin(a)*.14],[.2,.52,.07],i%2?'#4f8f56':'#3c7a4c',[Math.sin(a)*.6,a,-Math.cos(a)*.6]])}sub(hat,0,1.94,-.04,v,(q,t)=>q.rotation.x=-.2+Math.sin(t*12)*.1)}
  if(ex==='Taube'){h.push(['ball',[0,1.8,-.08],[.26,.24,.42],'#98a2b8'],['box',[0,1.8,-.34],[.16,.03,.2],'#7d879c',[-.3,0,0]],...both(d=>[['box',[d*.05,1.68,-.04],[.02,.1,.02],'#e0793f'],['ball',[d*.12,1.82,-.12],[.07,.16,.3],'#7d879c']]));sub(hat,0,1.96,.08,[['ball',[0,0,0],[.17,.18,.17],'#6b7fa0'],['cone',[0,-.01,.11],[.05,.09,.05],'#e0a04f',[H,0,0]],...both(d=>[['ball',[d*.075,.03,.03],[.04,.04,.04],'#e02b20']])],(q,t)=>q.position.z=.08+Math.max(0,Math.sin(t*9))*.08)}
  if(ex==='Leitkegel')h.push(['box',[0,1.69,-.04],[.5,.04,.5],'#e8622a'],['cone',[0,1.98,-.04],[.38,.58,.38],'#f0702f'],['cyl',[0,1.92,-.04],[.27,.1,.27],'#fff']);
  if(ex==='Nudelsieb'){h.push(['ball',[0,1.62,-.03],[.5,.42,.5],'#c5ccd4'],['cyl',[0,1.6,-.03],[.54,.04,.54],'#a9b1ba'],...both(d=>[['box',[d*.32,1.6,-.03],[.12,.03,.14],'#a9b1ba']]));sub(hat,.12,1.82,.08,[['box',[0,0,-.1],[.03,.03,.34],'#ffe08a'],['box',[.05,0,-.16],[.03,.03,.3],'#ffe08a',[0,.3,0]]],(q,t)=>q.rotation.x=Math.sin(t*18)*.3)}
  if(ex==='Propeller'){h.push(['box',[.09,1.68,-.04],[.18,.14,.36],'#e02b20'],['box',[-.09,1.68,-.04],[.18,.14,.36],'#4a6fb5'],['box',[0,1.63,.2],[.28,.03,.16],GOLD],['cyl',[0,1.8,-.04],[.04,.14,.04],'#8b8494']);sub(hat,0,1.88,-.04,[['box',[.17,0,0],[.32,.025,.1],GOLD,[.35,0,0]],['box',[-.17,0,0],[.32,.025,.1],GOLD,[-.35,0,0]],['ball',[0,.02,0],[.08,.08,.08],'#e02b20']],(q,t)=>q.rotation.y=t*24)}
  if(ex==='Toaster'){h.push(['box',[0,1.82,-.04],[.52,.3,.32],'#d5dbe1'],['box',[0,1.975,-.04],[.42,.01,.2],'#2a2433'],['box',[.28,1.84,-.04],[.05,.05,.1],'#e02b20'],['box',[0,1.69,-.04],[.54,.05,.34],'#2a2433']);sub(hat,0,1.9,-.04,both(d=>[['box',[0,.02,d*.06],[.32,.3,.05],'#d99a4e'],['box',[0,.02,d*.06],[.26,.24,.056],'#f3cf8c']]),(q,t,air)=>{q.position.y=lerp(q.position.y,air?2.34:1.93,air?.3:.12);q.rotation.x=air?t*7:0})}
  if(ex==='Kaffeetasse'){h.push(['cyl',[0,1.84,-.04],[.4,.34,.4],'#fff'],['cyl',[0,2.005,-.04],[.34,.02,.34],'#5a3420'],['box',[.25,1.92,-.04],[.12,.04,.06],'#fff'],['box',[.25,1.77,-.04],[.12,.04,.06],'#fff'],['box',[.3,1.845,-.04],[.04,.19,.06],'#fff'],['ball',[0,1.86,.15],[.14,.13,.04],'#e02b20']);for(const k of[0,1,2])sub(hat,0,2.1,-.04,[['ball',[0,0,0],[.12,.12,.12],'#fff']],(q,t)=>{const u=(t*1.3+k/3)%1;q.position.set(Math.sin(k*2+t*3)*.07,2.02+u*.36,-.04-u*.3);q.scale.setScalar(1-u*.8)})}
  if(ex==='Discokugel'){h.push(['cyl',[0,1.7,-.04],[.12,.08,.12],DK]);const v=[['ball',[0,0,0],[.56,.56,.56],'#8f9bb3']],K=['#ffffff','#ff7ab8','#7fe3ff','#ffe36b','#c3a6ff'];for(let i=0;i<34;i++){const y=1-2*(i+.5)/34,r=Math.sqrt(1-y*y),a=i*2.4;v.push(['box',[Math.cos(a)*r*.27,y*.27,Math.sin(a)*r*.27],[.075,.075,.075],K[i%5],[0,-a,0]])}sub(hat,0,2,-.04,v,(q,t)=>q.rotation.y=t*2.6,glow)}
  if(h.length)part(hat,h);
  /* ----- Antrieb unterm Arm, Düse nach hinten ----- */
  const f=[],cy=(z,d,l,col)=>f.push(['cyl',[gx,.82,z],[d,l,d],col,[H,0,0]]),nose=col=>f.push(['ball',[gx,.82,.41],[.34,.34,.26],col]);
  if(fuel==='Feuerlöscher'||fuel==='Regenbogen'){if(fuel==='Regenbogen'){['#e02b20','#f0812f','#ffd23f','#5fae57','#4a8fd0','#6a55b5','#c95fa8'].forEach((k,i)=>cy(.36-i*.115,.345,.116,k));nose('#e02b20')}else{cy(.02,.34,.78,'#e02b20');nose('#e02b20');cy(.1,.355,.16,'#fff6e6')}cy(-.42,.16,.14,'#2a2433');f.push(['cone',[gx,.8,-.62],[.32,.42,.32],'#2a2433',[H,0,0]])}
  if(fuel==='Colaflasche'){cy(.08,.32,.62,'#4a2115');nose('#4a2115');cy(.1,.335,.26,'#e02b20');cy(.1,.34,.06,'#fff');f.push(['taper',[gx,.82,-.34],[.32,.26,.32],'#4a2115',[-H,0,0]]);cy(-.54,.12,.18,'#4a2115');cy(-.62,.15,.05,'#fff')}
  if(fuel==='Laubbläser'){f.push(['box',[gx,.84,.16],[.34,.36,.46],'#f0812f'],['box',[gx,1.06,.12],[.08,.06,.36],'#2a2433'],['cyl',[gx,.84,.42],[.26,.06,.26],'#2a2433',[H,0,0]]);cy(-.34,.17,.62,'#2a2433');f.push(['taper',[gx,.82,-.68],[.26,.16,.26],'#2a2433',[H,0,0]])}
  if(fuel==='Ketchup'){cy(.08,.34,.64,'#d3231b');nose('#d3231b');cy(.1,.35,.3,'#fff6e6');f.push(['ball',[gx,.99,.1],[.18,.05,.18],'#d3231b']);cy(-.28,.26,.1,'#fff');f.push(['cone',[gx,.82,-.5],[.24,.4,.24],'#fff',[-H,0,0]])}
  if(fuel==='Konfetti'){cy(.05,.3,.86,'#6a4fb0');for(const [z,k] of[[.38,GOLD],[.12,'#ff7ab8'],[-.14,GOLD]])cy(z,.33,.07,k);f.push(['taper',[gx,.82,-.52],[.5,.32,.5],GOLD,[H,0,0]])}
  const tool=part(man,f),kit={mesh,tool,hat,hatY:hat.position.y,body:m.slice(0,iB),head:m.slice(iH),arm,thigh,shin,shoe,skin};
  return {g,piv,inner,chair,man,mov,gx,kit,mimik,top:new T.Box3().setFromObject(g).max.y};
}
function makeGhost(color,label,l){const mt=new T.MeshBasicMaterial({color,transparent:true,opacity:.34,depthWrite:false}),r={};
  r.dress=l=>{const key=JSON.stringify(LK.map(k=>l[k]));if(r.key===key)return;r.key=key;const vis=r.g?.visible||false;if(r.g){scene.remove(r.g);r.g.traverse(o=>{if(o!==r.l)o.geometry?.dispose()})}Object.assign(r,makeRacer(l));r.mimik.g.visible=false;r.g.traverse(o=>{if(o.isMesh)o.material=mt});if(r.l)r.g.add(r.l);r.g.visible=vis;scene.add(r.g)};
  r.tag=s=>{if(r.txt===s)return;r.txt=s;if(r.l){r.g.remove(r.l);r.l.material.map.dispose();r.l.material.dispose();r.l.geometry.dispose()}r.l=text(s,1.8,.4,'',"#ffffff",.8);r.l.position.y=2.5;r.l.rotation.y=Math.PI;r.g.add(r.l)};r.dress(l);r.tag(label);return r}
return{makeRacer,makeGhost}}
