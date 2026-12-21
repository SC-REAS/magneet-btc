// Magneet BTC – zelflerend: bewaart elke uur de voorspelde raakkansen, kijkt ze na 24 uur na
// en schrijft calib.json (hoe vaak een kans van X% echt uitkwam). De pagina stelt zijn kansen daarmee bij.
// Gebruik: node tools/leer.js            (elk uur, door de geplande taak)
//          node tools/leer.js --opnieuw  (alles opnieuw opbouwen uit de afgelopen 60 dagen)
const fs=require('fs'),path=require('path'),K=require('./kern.js'),O=require('../oordeel.js');
const ROOT=path.join(__dirname,'..'),LOG=path.join(ROOT,'leer_log.json'),CAL=path.join(ROOT,'calib.json'),VAL=path.join(ROOT,'val_stats.json'),OOR=path.join(ROOT,'oordeel.json');
const API='https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDC';
const H24=864e5,KEEP=60*H24,M15=9e5,H1=36e5;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(u){for(let i=0;i<4;i++){try{const r=await fetch(u);if(r.ok)return await r.json()}catch(e){}await sleep(1500*(i+1))}throw new Error('geen data: '+u)}
async function reeks(iv,ms,vanaf,sym){const out=[];let s=vanaf;const base=sym?API.replace('BTCUSDC',sym):API;
  while(true){const k=await get(`${base}&interval=${iv}&limit=1000&startTime=${s}`);if(!k.length)break;out.push(...k);s=+k[k.length-1][0]+ms;if(k.length<1000)break}return out}
const lees=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return d}};

// één voorspelling: alle zones zoals de pagina ze toont, met de ruwe kans (zonder bijstelling)
function voorspel(k15,k1){const H=K.build(k15),A=K.analyse(H,k1);
  return{P:Math.round(A.P),sig:+A.sig.toFixed(5),st:O.stemmen(A),z:[...A.dn.map(z=>[Math.round(z.p),Math.round(A.raakV(A.P,z.p)*1000)/1000,-1]),...A.up.map(z=>[Math.round(z.p),Math.round(A.raakV(A.P,z.p)*1000)/1000,1])]}}
// raakte de koers de zone binnen 24 uur na t?
function raak(k15,t,p,kant){for(const k of k15){const o=+k[0];if(o<t)continue;if(o>=t+H24)break;if(kant<0?+k[3]<=p:+k[2]>=p)return 1}return 0}

function koersOp(k15,t){let p=null;for(const k of k15){if(+k[0]+M15>t)break;p=+k[4]}return p}
// uitkomst na 4 uur: 1 omhoog, -1 omlaag, 0 vlak (minder dan 0,05%)
function uitkomst(k15,t,P){const q=koersOp(k15,t+O.UUR*H1);if(q===null)return null;const r=q/P-1;return Math.abs(r)<.0005?0:r>0?1:-1}

function curve(gedaan,basis,k){
  const B=Array.from({length:10},()=>({s:0,h:0,n:0}));
  for(const r of gedaan){const b=B[Math.min(9,Math.floor(r[1]*10))];b.s+=r[1];b.h+=r[2];b.n++}
  return B.filter(b=>b.n>=(basis?10:15)).map(b=>{const pr=b.s/b.n,echt=b.h/b.n,doel=basis?O.kurve(basis,pr):pr,cal=(b.h+k*doel)/(b.n+k);return[+pr.toFixed(3),+cal.toFixed(3),b.n,+echt.toFixed(3)]})}
const brier=(rows,f)=>rows.reduce((a,r)=>a+(f(r)-r[2])**2,0)/rows.length;
// fijner bijleren: per tijdvak van de dag en rustige/drukke markt, getrokken naar de algemene curve; eerlijk getoetst op het laatste derde
function fijn(gedaan){
  const met=gedaan.filter(r=>r[3]);if(met.length<3000)return null;
  const sg=met.map(r=>r[3]).sort((a,b)=>a-b),grens=sg[Math.floor(sg.length/2)];
  const maak=rows=>{const alg=curve(rows,null,20),cel={};
    for(const s of O.SESSIE)for(const v of['rustig','druk']){const id=s[0]+'-'+v,R=rows.filter(r=>O.cel(r[0],r[3],grens)===id);if(R.length>=300)cel[id]=curve(R,alg,40)}
    return{alg,cel}};
  const snij=met[Math.floor(met.length*2/3)][0],leer=maak(met.filter(r=>r[0]<snij)),toets=met.filter(r=>r[0]>=snij+H24);
  const bA=brier(toets,r=>O.kurve(leer.alg,r[1])),bF=brier(toets,r=>{const c=leer.cel[O.cel(r[0],r[3],grens)];return O.kurve(c||leer.alg,r[1])});
  const alle=maak(met);
  return{grens:+grens.toFixed(5),cellen:alle.cel,toets:{n:toets.length,brierAlgemeen:+bA.toFixed(4),brierFijn:+bF.toFixed(4)},beter:bF<bA-.0003,
    uitleg:'cel = tijdvak (UTC: azie 0-7, europa 7-13, vs 13-20, laat 20-24) - rustig/druk (beweeglijkheid onder/boven grens); getoetst: geleerd op de eerste 2/3, nagekeken op het laatste 1/3'}}

// eindoordeel: per signaal meten, en het oordeel stap voor stap nakijken met alleen wat er op dat moment al bekend was
function oordeelStats(sig,gedaan,cal){
  const R=sig.filter(r=>r[3]!==null&&r[3]!==undefined);if(R.length<300)return null;
  const nu=Date.now(),reeks=[];
  for(let i=0;i<R.length;i++){const t=R[i][0],kend=[];for(let j=0;j<i;j++){if(R[j][0]+O.UUR*H1>t)break;if(R[j][3])kend.push([R[j][2],R[j][3]])}
    if(kend.length<300)continue;const o=O.oordeel(R[i][2],O.meet(kend));reeks.push([t,o.richting,R[i][3]])}
  const tel=(van)=>{const X=reeks.filter(r=>r[0]>=van&&r[1]&&r[2]);const g=X.filter(r=>r[1]===r[2]).length,w=reeks.filter(r=>r[0]>=van).length;
    return{oordelen:X.length,goed:g,pct:X.length?+(100*g/X.length).toFixed(1):null,wachten:w-X.length,uren:w}};
  const kans=van=>{const X=gedaan.filter(r=>r[0]>=van);if(!X.length)return null;const v=X.reduce((a,r)=>a+O.kurve(cal,r[1]),0)/X.length,e=X.reduce((a,r)=>a+r[2],0)/X.length;
    return{n:X.length,voorspeld:+(100*v).toFixed(1),echt:+(100*e).toFixed(1)}};
  const M=O.meet(R.filter(r=>r[3]).map(r=>[r[2],r[3]]));
  // bereik: hoe ver ging de koers in 4 uur, gemeten in 'sigma' (beweeglijkheid van dat moment); q80/q95 = marge voor 80%/95%
  const Q=[];for(let i=0;i<sig.length;i++){const j=sig.findIndex((r,k)=>k>i&&r[0]>=sig[i][0]+O.UUR*H1-6e5);if(j<0||sig[j][0]>sig[i][0]+O.UUR*H1+6e5||!sig[i][4])continue;
    Q.push(Math.abs(Math.log(sig[j][1]/sig[i][1]))/(sig[i][4]*Math.sqrt(O.UUR/24)))}
  Q.sort((a,b)=>a-b);const bereik=Q.length>=200?{n:Q.length,q80:+Q[Math.floor(Q.length*.8)].toFixed(3),q95:+Q[Math.floor(Q.length*.95)].toFixed(3),
    raak95oud:+(100*Q.filter(x=>x<=1.96).length/Q.length).toFixed(1)}:null;
  return{updated:new Date().toISOString().replace(/\.\d+Z$/,'Z'),uur:O.UUR,
    signalen:M.map((m,i)=>{const per=van=>{const X=R.filter(r=>r[0]>=van&&r[3]&&r[2][i]);return X.length?{n:X.length,pct:+(100*X.filter(r=>r[2][i]===r[3]).length/X.length).toFixed(1)}:null};
      return{...m,naam:O.SIG[i].naam,d7:per(nu-7*H24),d30:per(nu-30*H24)}}),
    bereik,toets:tel(0),d7:tel(nu-7*H24),d30:tel(nu-30*H24),kans7:kans(nu-7*H24-H24),kans30:kans(nu-30*H24-H24),
    uitleg:'Elk uur zegt elk signaal omhoog, omlaag of niets; na '+O.UUR+' uur wordt nagekeken. Gewicht = trefkans min 50%, alleen als het verschil met kop of munt duidelijk is (z>=2, n>=100). Oordeel-score: stap voor stap, alleen met metingen die op dat moment al bekend waren.'}}

function kalibreer(gedaan){
  const punten=curve(gedaan,null,20);let fn=null;try{fn=fijn(gedaan)}catch(e){console.log('fijn niet gelukt:',e.message)}
  const n=gedaan.length,gem=n?gedaan.reduce((a,r)=>a+r[1],0)/n:0,echt=n?gedaan.reduce((a,r)=>a+r[2],0)/n:0;
  const br=n?gedaan.reduce((a,r)=>a+(r[1]-r[2])**2,0)/n:null;
  return{updated:new Date().toISOString().replace(/\.\d+Z$/,'Z'),n,dagen:n?Math.round((gedaan[gedaan.length-1][0]-gedaan[0][0])/H24):0,
    gemVoorspeld:+gem.toFixed(3),gemEcht:+echt.toFixed(3),brier:br&&+br.toFixed(4),punten,fijn:fn,
    uitleg:'punten = [voorspelde kans, bijgestelde kans, aantal, echt uitgekomen]; per voorspelling: binnen 24 uur geraakt ja/nee'}}

// val_stats.json eens per dag vernieuwen (zelfde regel als het blok Harde val)
async function vernieuwVal(){
  const oud=lees(VAL,{});if(oud.updated&&Date.now()-Date.parse(oud.updated)<20*H1)return;
  const k=await reeks('1h',H1,Date.now()-750*H24,'BTCUSDT');
  const h=k.map(x=>+x[2]),l=k.map(x=>+x[3]),v=k.map(x=>+x[5]),thr=oud.drempel||2.5,ev=[];
  for(let i=30;i<k.length-30;){let lo=i-3;for(let j=i-3;j<=i;j++)if(l[j]<l[lo])lo=j;const H=Math.max(...h.slice(i-5,lo+1)),L=l[lo];
    let avg=0;for(let j=i-28;j<i-4;j++)avg+=v[j]/24;
    if(lo===i-1&&l[i]>L&&(H-L)/H*100>=thr&&Math.max(v[lo-1],v[lo])>=2*avg){ev.push([lo,H,L]);i+=24}else i++}
  if(ev.length<30)return;const n=ev.length,pc=x=>Math.round(100*x/n),R=[],NL=[],TOP=[],T=[];
  for(const[lo,H,L]of ev){const D=H-L,s=lo+2;R.push((Math.max(...h.slice(lo+1,lo+8))-L)/D);
    let t=null;for(let j=s;j<s+24;j++)if(l[j]<L){t=j-lo;break}NL.push(t!==null);if(t!==null)T.push(t);TOP.push(Math.max(...h.slice(s,s+24))>=H)}
  T.sort((a,b)=>a-b);const d=ms=>new Date(ms).toISOString().slice(0,10);
  fs.writeFileSync(VAL,JSON.stringify({bron:'Binance BTCUSDT 1u-kaarsen',van:d(+k[0][0]),tot:d(+k[k.length-1][0]),
    regel:`val van minstens ${String(thr).replace('.',',')}% binnen 5 uur, met minstens 2x normaal volume, en de bodem hield 1 uur stand`,n,
    terug:[.382,.5,.618].map(f=>({f,k:pc(R.filter(r=>r>=f).length)})),startval:pc(TOP.filter(Boolean).length),nieuweBodem:pc(NL.filter(Boolean).length),
    urenTotNieuweBodem:T.length?T[Math.floor(T.length/2)]:null,drempel:thr,updated:new Date().toISOString().replace(/\.\d+Z$/,'Z')},null,1));
  console.log('val_stats.json vernieuwd:',n,'vallen')}

(async()=>{
  const opnieuw=process.argv.includes('--opnieuw'),nu=Date.now();
  let log=opnieuw?{open:[],gedaan:[],sig:[]}:lees(LOG,{open:[],gedaan:[],sig:[]});if(!log.sig)log.sig=[];
  if(opnieuw||!log.gedaan.length||!log.sig.length){log={open:[],gedaan:[],sig:[]};
    // terugkijken: elk uur van de afgelopen 60 dagen opnieuw voorspellen alsof het toen live was
    const k15=await reeks('15m',M15,nu-(60+6)*H24),k1=await reeks('1h',H1,nu-(60+7)*H24);
    for(let t=Math.ceil((nu-60*H24)/H1)*H1;t<=nu;t+=H1){
      const a=k15.filter(k=>+k[0]<t).slice(-400),b=k1.filter(k=>+k[0]<t).slice(-120);if(a.length<400||b.length<120)continue;
      const v=voorspel(a,b);if(t+H24<=nu)for(const z of v.z)log.gedaan.push([t,z[1],raak(k15,t,z[0],z[2]),v.sig]);else log.open.push({t,...v});
      log.sig.push([t,v.P,v.st,t+O.UUR*H1<=nu?uitkomst(k15,t,v.P):null,v.sig])}
    console.log('teruggekeken:',log.gedaan.length,'voorspellingen')}
  else{
    // nieuwe voorspelling van nu
    const [a,b]=await Promise.all([get(`${API}&interval=15m&limit=400`),get(`${API}&interval=1h&limit=120`)]);
    const last=log.open.length?log.open[log.open.length-1].t:0;if(nu-last>=50*60e3){const v=voorspel(a,b);log.open.push({t:nu,...v});log.sig.push([nu,v.P,v.st,null,v.sig])}
    // oude voorspellingen nakijken
    const rijp=log.open.filter(o=>o.t+H24<=nu),rs=log.sig.filter(r=>r[3]===null&&r[0]+O.UUR*H1<=nu);
    if(rijp.length||rs.length){const van=Math.min(rijp.length?rijp[0].t:nu,rs.length?rs[0][0]:nu),k15=await reeks('15m',M15,van-M15);
      for(const o of rijp)for(const z of o.z)log.gedaan.push([o.t,z[1],raak(k15,o.t,z[0],z[2]),o.sig||null]);
      for(const r of rs)r[3]=uitkomst(k15,r[0],r[1]);
      log.open=log.open.filter(o=>o.t+H24>nu);console.log('nagekeken:',rijp.length,'momenten,',rs.length,'oordelen')}}
  log.gedaan=log.gedaan.filter(r=>r[0]>=nu-KEEP);log.sig=log.sig.filter(r=>r[0]>=nu-KEEP);
  fs.writeFileSync(LOG,JSON.stringify(log));
  const cal=kalibreer(log.gedaan);fs.writeFileSync(CAL,JSON.stringify(cal,null,1));
  console.log('calib.json:',cal.n,'voorspellingen,',cal.dagen,'dagen · gemiddeld voorspeld',cal.gemVoorspeld,'echt',cal.gemEcht);
  for(const p of cal.punten)console.log('  voorspeld',Math.round(p[0]*100)+'%','→ echt',Math.round(p[3]*100)+'%','(n='+p[2]+') → bijgesteld',Math.round(p[1]*100)+'%');
  try{const os=oordeelStats(log.sig,log.gedaan,cal.punten);if(os){fs.writeFileSync(OOR,JSON.stringify(os,null,1));
    console.log('oordeel.json: getoetst',os.toets.goed+'/'+os.toets.oordelen,'goed ('+os.toets.pct+'%), 7 dagen',os.d7.pct+'%, 30 dagen',os.d30.pct+'%');
    for(const g of os.signalen)console.log('  ',g.id.padEnd(8),g.pct+'%','n='+g.n,'z='+g.z,g.gewicht?'telt mee ('+g.gewicht+')':'telt niet')}}catch(e){console.log('oordeel.json niet gelukt:',e.message)}
  if(cal.fijn)console.log('fijn bijleren: brier algemeen',cal.fijn.toets.brierAlgemeen,'fijn',cal.fijn.toets.brierFijn,cal.fijn.beter?'→ fijn wordt gebruikt':'→ niet beter, algemeen blijft');
  try{await vernieuwVal()}catch(e){console.log('val_stats niet vernieuwd:',e.message)}
  try{await require('./ema_stats.js').vernieuw()}catch(e){console.log('ema_stats niet vernieuwd:',e.message)}
})().catch(e=>{console.error('FOUT',e.message);process.exit(1)});
