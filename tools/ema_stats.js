// Meet hoe vaak de koers na elke EMA-stand hoger of lager stond (3 jaar Binance BTCUSDT, 15m-kaarsen) -> ema_stats.json
// Elke 15 minuten een meting, met de lopende kaars erbij, precies zoals de pagina het live doet.
// Toets: kansen geleerd op de eerste 2/3 van de tijd, nagekeken op het laatste 1/3.
const fs=require('fs'),path=require('path'),E=require('../ema.js');
const UIT=path.join(__dirname,'..','ema_stats.json'),M15=9e5,sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(u){for(let i=0;i<5;i++){try{const r=await fetch(u);if(r.ok)return await r.json()}catch(e){}await sleep(1500*(i+1))}throw new Error('geen data: '+u)}
async function maak(){
  const t=[],c=[];let s=Date.now()-1100*864e5;
  while(true){const k=await get(`https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=15m&limit=1000&startTime=${s}`);
    for(const x of k)if(+x[0]+M15<=Date.now()){t.push(+x[0]+M15);c.push(+x[4])}if(k.length<1000)break;s=+k[k.length-1][0]+M15}
  const uit={updated:new Date().toISOString().replace(/\.\d+Z$/,'Z'),bron:'Binance BTCUSDT, 15m-kaarsen',van:new Date(t[0]).toISOString().slice(0,10),tot:new Date(t[t.length-1]).toISOString().slice(0,10),tv:{}};
  for(const iv in E.TV){const ms=E.TV[iv].ms,m=ms/M15,k1=2/21,k2=2/51;
    let a=null,b=null,vorig=null;const abs=[],R=[];
    for(let i=0;i<t.length;i++){const P=c[i];if(a===null){if(t[i]%ms===0){a=b=vorig=P}continue}
      const la=P*k1+a*(1-k1),lb=P*k2+b*(1-k2);
      if(abs.length>=200&&i+m<t.length&&t[i+m]-t[i]===ms){const maat=abs.slice(-48).reduce((x,y)=>x+y,0)/48,r=c[i+m]/P-1;if(r!==0&&maat>0)R.push([E.stand(P,la,lb),r>0?1:0,Math.abs(r)/maat])}
      if(t[i]%ms===0){a=la;b=lb;abs.push(Math.abs(P/vorig-1));vorig=P}}
    const tel=L=>{const o={};for(const[s,u]of L){const q=o[s]=o[s]||[0,0];q[0]+=u;q[1]++}return o};
    // voorzichtige kans: trek naar 50% (200 losse metingen); overlappende metingen tellen voor 1/m
    const kans=q=>(q[0]/m+100)/(q[1]/m+200);
    const snij=Math.floor(R.length*2/3),leer=tel(R.slice(0,snij)),toets=R.slice(snij);let goed=0,ema=0,en=0;
    for(const[s,u]of toets){if((kans(leer[s]||[0,0])>=.5?1:0)===u)goed++;const d=E.richting(s);if(d){en++;if((d>0?1:0)===u)ema++}}
    const alle=tel(R),G=R.map(x=>x[2]).sort((x,y)=>x-y),st={};
    for(const s in alle)st[s]={op:+(kans(alle[s])*100).toFixed(1),n:Math.round(alle[s][1]/m)};
    uit.tv[iv]={n:Math.round(R.length/m),standen:st,q50:+G[Math.floor(G.length*.5)].toFixed(3),q80:+G[Math.floor(G.length*.8)].toFixed(3),
      toets:{goed:+(100*goed/toets.length).toFixed(1),volgEma:+(100*ema/en).toFixed(1),n:Math.round(toets.length/m)}}}
  fs.writeFileSync(UIT,JSON.stringify(uit,null,1));console.log('ema_stats.json vernieuwd:',t.length,'kaarsen');return uit}
// eens per 7 dagen, aangeroepen door leer.js
async function vernieuw(){let o={};try{o=JSON.parse(fs.readFileSync(UIT,'utf8'))}catch(e){}if(o.updated&&Date.now()-Date.parse(o.updated)<7*864e5)return;await maak()}
module.exports={vernieuw};
if(require.main===module)maak().catch(e=>{console.error('FOUT',e.message);process.exit(1)});
