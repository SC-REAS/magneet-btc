/* EMA-richting: zelfde rekenregel voor de pagina (index.html) en het leerscript (tools/ema_stats.js).
   Stand = volgorde van koers, EMA20 en EMA50. Per tijdvak staat in ema_stats.json hoe vaak de koers
   daarna (na 15 min, 30 min, 1 uur of 4 uur) hoger of lager stond. */
const EMAR={
  TV:{'15m':{ms:9e5,kort:'15 min',lang:'15 minuten'},'30m':{ms:18e5,kort:'30 min',lang:'30 minuten'},'1h':{ms:36e5,kort:'1 uur',lang:'1 uur'},'4h':{ms:144e5,kort:'4 uur',lang:'4 uur'}},
  stand(P,a,b){return(P>a?'B':'O')+(a>b?'B':'O')+(P>b?'B':'O')},
  // richting volgens de lijnen: alles boven = omhoog, alles onder = omlaag, anders gemengd
  richting(s){return s==='BBB'?1:s==='OOO'?-1:0},
  // c = slotkoersen, de laatste is de lopende kaars
  lees(c){const n=c.length,k1=2/21,k2=2/51;let a=c[0],b=c[0],som=0;
    for(let i=1;i<n;i++){a=c[i]*k1+a*(1-k1);b=c[i]*k2+b*(1-k2);if(i>=n-49&&i<n-1)som+=Math.abs(c[i]/c[i-1]-1)}
    const P=c[n-1];return{P,e20:a,e50:b,s:EMAR.stand(P,a,b),maat:som/48}}
};
if(typeof module!=='undefined')module.exports=EMAR;
