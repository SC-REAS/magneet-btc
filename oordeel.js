/* Eindoordeel: zelfde rekenregel voor de pagina (index.html) en het leerscript (tools/leer.js).
   Elk signaal zegt omhoog (+1), omlaag (-1) of niets (0). Het leerscript kijkt elk uur na of de koers
   4 uur later echt die kant op ging en schrijft dat in oordeel.json. Alleen signalen die aantoonbaar
   beter (of aantoonbaar slechter, dan omgekeerd) dan kop of munt zijn, tellen mee in het oordeel. */
const OORD={
  UUR:4, // horizon van de controle, in uren
  SIG:[
    {id:'trend',naam:'Trendscore (RSI, EMA en BOLL samen)'},
    {id:'ema',naam:'Koers boven/onder EMA7 en EMA14 (1u)'},
    {id:'rsi',naam:'RSI6 uiterst (onder 30 / boven 70)'},
    {id:'boll',naam:'Koers boven/onder BOLL-midden'},
    {id:'zones',naam:'Eerste zone: welke kant is waarschijnlijker'},
    {id:'magneet',naam:'Kant van de magneet'},
    {id:'stuiter',naam:'Na 3% of meer in 24 uur: terugveren'}
  ],
  // ruwe raakkans zonder bijstelling (gelijk aan raakV zonder kalib), zodat pagina en leerscript hetzelfde rekenen
  ruw(A,p){const x=Math.abs(Math.log(p/A.P))/A.sig,t=1/(1+.2316419*x),
    y=Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
    let k=2*y;k*=p<A.P?(1-.3*A.b):(1+.3*A.b);return Math.max(.02,Math.min(.97,k))},
  // A = uitkomst van analyse(); geeft per signaal -1, 0 of 1 (zelfde volgorde als SIG)
  stemmen(A){const P=A.P,d1=A.dn.slice().sort((x,y)=>y.p-x.p)[0],u1=A.up.slice().sort((x,y)=>x.p-y.p)[0],
    kd=d1?OORD.ruw(A,d1.p):0,ku=u1?OORD.ruw(A,u1.p):0;
    return[A.b>=.2?1:A.b<=-.2?-1:0,
      P>A.E7&&P>A.E14?1:P<A.E7&&P<A.E14?-1:0,
      A.R6<30?1:A.R6>70?-1:0,
      P>A.BM?1:-1,
      ku>kd+.15?1:kd>ku+.15?-1:0,
      A.mag?(A.mag.p>P?1:-1):0,
      A.ch<=-3?1:A.ch>=3?-1:0]},
  // betrouwbaarheid per signaal uit metingen [stem, uitkomst]: z-score t.o.v. 50%, metingen overlappen (1 per uur, horizon 4 uur)
  meet(R){const out=OORD.SIG.map(()=>({n:0,goed:0}));
    for(const[st,u]of R)st.forEach((v,i)=>{if(v){out[i].n++;if(v===u)out[i].goed++}});
    return out.map((o,i)=>{const p=o.n?o.goed/o.n:.5,neff=o.n/OORD.UUR,z=neff?(p-.5)/Math.sqrt(.25/neff):0;
      return{id:OORD.SIG[i].id,n:o.n,pct:+(p*100).toFixed(1),z:+z.toFixed(2),gewicht:Math.abs(z)>=2&&o.n>=100?+(p-.5).toFixed(3):0}})},
  // stemmen + gewichten -> {score, richting: 1 / -1 / 0}
  oordeel(st,G){let s=0;st.forEach((v,i)=>{const g=G&&G[i]?G[i].gewicht:0;s+=v*g});
    return{score:+s.toFixed(3),richting:s>=.03?1:s<=-.03?-1:0}},
  // bijstelling van een kans met een kalibratiecurve P = [[voorspeld, bijgesteld, ...], ...] (oplopend)
  kurve(P,x){const c=v=>Math.max(.02,Math.min(.97,v));if(!P||P.length<3)return x;
    if(x<=P[0][0])return c(x*P[0][1]/P[0][0]);
    if(x>=P[P.length-1][0]){const q=P[P.length-1];return c(q[1]+(x-q[0])*(1-q[1])/(1-q[0]||1))}
    for(let i=1;i<P.length;i++)if(x<=P[i][0]){const a=P[i-1],b=P[i],f=(x-a[0])/(b[0]-a[0]);return c(a[1]+f*(b[1]-a[1]))}return x},
  // fijner bijleren: tijdvak van de dag (UTC) en rustige of drukke markt (beweeglijkheid sig t.o.v. de mediaan)
  SESSIE:[['azie','Azië',0,7],['europa','Europa',7,13],['vs','New York',13,20],['laat','avond/nacht',20,24]],
  sessie(t){const u=new Date(t).getUTCHours();return OORD.SESSIE.find(s=>u>=s[2]&&u<s[3])},
  cel(t,sig,grens){return OORD.sessie(t)[0]+'-'+(sig>=grens?'druk':'rustig')}
};
if(typeof module!=='undefined')module.exports=OORD;
