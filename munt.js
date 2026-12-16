/* Muntkeuze voor alle pagina's: ?coin=ETH in de link, anders de laatst gekozen munt op dit apparaat, anders BTC.
   d = decimalen, eh = kleinste rekenstap (BTC = 1), usd = vanaf welk bedrag een order meetelt op het slagveld */
const MUNTEN={
  BTC:{naam:'Bitcoin',d:0,eh:1},
  ETH:{naam:'Ethereum',d:2,eh:.01,usd:25000},
  SOL:{naam:'Solana',d:2,eh:.001,usd:10000},
  XRPUSDC:{naam:'XRP',basis:'XRP',quote:'USDC',d:4,eh:.00001,usd:10000},
  XRPEUR:{naam:'XRP',basis:'XRP',quote:'EUR',d:4,eh:.00001,usd:10000},
  BNB:{naam:'BNB',d:2,eh:.01,usd:5000},
  DOGE:{naam:'Dogecoin',d:5,eh:.000001,usd:5000},
  ADA:{naam:'Cardano',d:5,eh:.000001,usd:5000},
  LTC:{naam:'Litecoin',d:2,eh:.001,usd:5000},
  TRX:{naam:'TRON',d:5,eh:.000001,usd:5000}};
// munten met een vast handelspaar (XRP/USDC, XRP/EUR): KEUZE = de keuze in de lijst, MUNT = de munt zelf. Oude keuze XRP wordt XRP/USDC
const oudeNaam=c=>c==='XRP'?'XRPUSDC':c;
const KEUZE=(()=>{const q=new URLSearchParams(location.search),ok=c=>c&&Object.prototype.hasOwnProperty.call(MUNTEN,c),c=oudeNaam((q.get('coin')||'').toUpperCase());
  if(ok(c))return c;if(q.get('stream')==='1'||q.get('shorts')==='1'||q.get('pos'))return'BTC';
  try{const s=oudeNaam(localStorage.getItem('mgCoin'));if(ok(s))return s}catch(e){}return'BTC'})();
const MI=MUNTEN[KEUZE],MUNT=MI.basis||KEUZE,ISBTC=MUNT==='BTC',EH=MI.eh;
// europaar: alles in euro's en alleen spot (geen futures en geen Bybit)
const EURO=MI.quote==='EUR',FUT=!EURO,VT=EURO?'€':'$',QT=MI.quote||(ISBTC?'USDC':'USDT');
const SYM_T=MUNT+(EURO?'EUR':'USDT'),SYM_S=MUNT+QT,PAAR=MUNT+'/'+QT,KOP=MI.quote?PAAR:MUNT;
// prijs: bitcoin in hele dollars, andere munten met decimalen
const prijs=n=>!isFinite(n)?'–':ISBTC?Math.round(n).toLocaleString('nl-NL'):(+n).toLocaleString('nl-NL',{minimumFractionDigits:MI.d,maximumFractionDigits:MI.d});
// afronden op een handig orderniveau (BTC: op 10 dollar)
const rond=x=>Math.round(x/(10*EH))*10*EH;
// hoeveelheid munten
const hoev=(q,d)=>ISBTC?q.toFixed(d).replace('.',','):q.toLocaleString('nl-NL',{maximumFractionDigits:q>=1000?0:q>=10?1:q>=1?2:4});
// nette stap voor een prijsas met hoogstens n streepjes
const asStap=(bereik,n)=>{const m=Math.pow(10,Math.floor(Math.log10(bereik/n)));return[1,2,2.5,5,10].map(f=>f*m).find(s=>bereik/s<=n)||10*m};
// eigen opslag per munt (positie, lijnen, oefengeld); bitcoin houdt de bestaande namen
const perMunt=k=>ISBTC?k:k+'_'+(KEUZE==='XRPUSDC'?'XRP':KEUZE);
// link naar een andere pagina met dezelfde munt
const metMunt=u=>u+(u.includes("?")?"&":"?")+"coin="+KEUZE;
function kiesMunt(c){c=oudeNaam(c);if(!MUNTEN[c]||c===KEUZE)return;try{localStorage.setItem('mgCoin',c)}catch(e){}
  const u=new URL(location.href);['pos','ent','size'].forEach(k=>u.searchParams.delete(k));u.searchParams.set('coin',c);location.assign(u)}
try{if(!/[?&](stream|shorts)=1/.test(location.search))localStorage.setItem('mgCoin',KEUZE)}catch(e){}
