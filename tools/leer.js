// Magneet BTC – zelflerend: bewaart elke uur de voorspelde raakkansen, kijkt ze na 24 uur na
// en schrijft calib.json (hoe vaak een kans van X% echt uitkwam). De pagina stelt zijn kansen daarmee bij.
// Gebruik: node tools/leer.js            (elk uur, door de geplande taak)
//          node tools/leer.js --opnieuw  (alles opnieuw opbouwen uit de afgelopen 60 dagen)
const fs=require('fs'),path=require('path'),K=require('./kern.js');
const ROOT=path.join(__dirname,'..'),LOG=path.join(ROOT,'leer_log.json'),CAL=path.join(ROOT,'calib.json'),VAL=path.join(ROOT,'val_stats.json');
const API='https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDC';
const H24=864e5,KEEP=60*H24,M15=9e5,H1=36e5;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(u){for(let i=0;i<4;i++){try{const r=await fetch(u);if(r.ok)return await r.json()}catch(e){}await sleep(1500*(i+1))}throw new Error('geen data: '+u)}
async function reeks(iv,ms,vanaf,sym){const out=[];let s=vanaf;const base=sym?API.replace('BTCUSDC',sym):API;
  while(true){const k=await get(`${base}&interval=${iv}&limit=1000&startTime=${s}`);if(!k.length)break;out.push(...k);s=+k[k.length-1][0]+ms;if(k.length<1000)break}return out}
const lees=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return d}};

// één voorspelling: alle zones zoals de pagina ze toont, met de ruwe kans (zonder bijstelling)
function voorspel(k15,k1){const H=K.build(k15),A=K.analyse(H,k1);
  return{P:Math.round(A.P),z:[...A.dn.map(z=>[Math.round(z.p),Math.round(A.raakV(A.P,z.p)*1000)/1000,-1]),...A.up.map(z=>[Math.round(z.p),Math.round(A.raakV(A.P,z.p)*1000)/1000,1])]}}
// raakte de koers de zone binnen 24 uur na t?
function raak(k15,t,p,kant){for(const k of k15){const o=+k[0];if(o<t)continue;if(o>=t+H24)break;if(kant<0?+k[3]<=p:+k[2]>=p)return 1}return 0}

function kalibreer(gedaan){
  const B=Array.from({length:10},()=>({s:0,h:0,n:0}));
  for(const r of gedaan){const b=B[Math.min(9,Math.floor(r[1]*10))];b.s+=r[1];b.h+=r[2];b.n++}
  const punten=B.filter(b=>b.n>=15).map(b=>{const pr=b.s/b.n,echt=b.h/b.n,cal=(b.h+20*pr)/(b.n+20);return[+pr.toFixed(3),+cal.toFixed(3),b.n,+echt.toFixed(3)]});
  const n=gedaan.length,gem=n?gedaan.reduce((a,r)=>a+r[1],0)/n:0,echt=n?gedaan.reduce((a,r)=>a+r[2],0)/n:0;
  const brier=n?gedaan.reduce((a,r)=>a+(r[1]-r[2])**2,0)/n:null;
  return{updated:new Date().toISOString().replace(/\.\d+Z$/,'Z'),n,dagen:n?Math.round((gedaan[gedaan.length-1][0]-gedaan[0][0])/H24):0,
    gemVoorspeld:+gem.toFixed(3),gemEcht:+echt.toFixed(3),brier:brier&&+brier.toFixed(4),punten,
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
  let log=opnieuw?{open:[],gedaan:[]}:lees(LOG,{open:[],gedaan:[]});
  if(opnieuw||!log.gedaan.length){
    // terugkijken: elk uur van de afgelopen 60 dagen opnieuw voorspellen alsof het toen live was
    const k15=await reeks('15m',M15,nu-(60+6)*H24),k1=await reeks('1h',H1,nu-(60+7)*H24);
    for(let t=Math.ceil((nu-60*H24)/H1)*H1;t<=nu;t+=H1){
      const a=k15.filter(k=>+k[0]<t).slice(-400),b=k1.filter(k=>+k[0]<t).slice(-120);if(a.length<400||b.length<120)continue;
      const v=voorspel(a,b);if(t+H24<=nu)for(const z of v.z)log.gedaan.push([t,z[1],raak(k15,t,z[0],z[2])]);else log.open.push({t,...v})}
    console.log('teruggekeken:',log.gedaan.length,'voorspellingen')}
  else{
    // nieuwe voorspelling van nu
    const [a,b]=await Promise.all([get(`${API}&interval=15m&limit=400`),get(`${API}&interval=1h&limit=120`)]);
    const last=log.open.length?log.open[log.open.length-1].t:0;if(nu-last>=50*60e3)log.open.push({t:nu,...voorspel(a,b)});
    // oude voorspellingen nakijken
    const rijp=log.open.filter(o=>o.t+H24<=nu);
    if(rijp.length){const k15=await reeks('15m',M15,rijp[0].t-M15);
      for(const o of rijp)for(const z of o.z)log.gedaan.push([o.t,z[1],raak(k15,o.t,z[0],z[2])]);
      log.open=log.open.filter(o=>o.t+H24>nu);console.log('nagekeken:',rijp.length,'momenten')}}
  log.gedaan=log.gedaan.filter(r=>r[0]>=nu-KEEP);
  fs.writeFileSync(LOG,JSON.stringify(log));
  const cal=kalibreer(log.gedaan);fs.writeFileSync(CAL,JSON.stringify(cal,null,1));
  console.log('calib.json:',cal.n,'voorspellingen,',cal.dagen,'dagen · gemiddeld voorspeld',cal.gemVoorspeld,'echt',cal.gemEcht);
  for(const p of cal.punten)console.log('  voorspeld',Math.round(p[0]*100)+'%','→ echt',Math.round(p[3]*100)+'%','(n='+p[2]+') → bijgesteld',Math.round(p[1]*100)+'%');
  try{await vernieuwVal()}catch(e){console.log('val_stats niet vernieuwd:',e.message)}
  try{await require('./ema_stats.js').vernieuw()}catch(e){console.log('ema_stats niet vernieuwd:',e.message)}
})().catch(e=>{console.error('FOUT',e.message);process.exit(1)});
