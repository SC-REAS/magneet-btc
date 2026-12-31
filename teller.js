/* Bezoekersteller, gedeeld door de drie pagina's en bezoekers.html. Telt bij Abacus (gratis teldienst, geen account).
   Bewaart geen namen: alleen aantallen per dag en per land. Land = geschat uit de tijdzone van het apparaat.
   Een bezoek telt opnieuw na 30 minuten zonder activiteit. Niet geteld: streamweergave, zoekrobots en apparaten met mgNietTellen=1. */
const TELLER=(()=>{
  const BASIS='https://abacus.jasoncameron.dev',RUIMTE='magneet-btc-sc-reas';
  const LANDEN={SR:'Suriname',NL:'Nederland',BE:'België',US:'Verenigde Staten',BR:'Brazilië',GY:'Guyana',GF:'Frans-Guyana',CW:'Curaçao',AW:'Aruba',TT:'Trinidad en Tobago',CA:'Canada',DE:'Duitsland',GB:'Verenigd Koninkrijk',FR:'Frankrijk',ES:'Spanje',TR:'Turkije',IN:'India',ID:'Indonesië',CN:'China',ZZ:'Andere landen'};
  const ZONES={SR:'America/Paramaribo',NL:'Europe/Amsterdam',BE:'Europe/Brussels',GY:'America/Guyana',GF:'America/Cayenne',CW:'America/Curacao',AW:'America/Aruba',TT:'America/Port_of_Spain',DE:'Europe/Berlin Europe/Busingen',GB:'Europe/London',FR:'Europe/Paris',ES:'Europe/Madrid Atlantic/Canary Africa/Ceuta',TR:'Europe/Istanbul Asia/Istanbul',IN:'Asia/Kolkata Asia/Calcutta',ID:'Asia/Jakarta Asia/Makassar Asia/Jayapura Asia/Pontianak',CN:'Asia/Shanghai Asia/Urumqi',
    US:'America/New_York America/Chicago America/Denver America/Los_Angeles America/Phoenix America/Detroit America/Anchorage America/Boise Pacific/Honolulu',
    BR:'America/Sao_Paulo America/Belem America/Manaus America/Fortaleza America/Recife America/Bahia America/Cuiaba America/Campo_Grande America/Maceio America/Araguaina America/Santarem America/Porto_Velho America/Boa_Vista America/Rio_Branco',
    CA:'America/Toronto America/Vancouver America/Edmonton America/Winnipeg America/Halifax America/Montreal America/Regina America/St_Johns'};
  const land=z=>{for(const l in ZONES)if(ZONES[l].split(' ').includes(z))return l;return/^America\/(Indiana|Kentucky|North_Dakota)\//.test(z)?'US':'ZZ'};
  // dag in Paramaribo (UTC-3, geen zomertijd)
  const dag=(n=0)=>new Date(Date.now()-3*36e5-n*864e5).toISOString().slice(0,10);
  const uit=()=>{try{return localStorage.getItem('mgNietTellen')==='1'}catch(e){return false}};
  const zetUit=a=>{try{localStorage.setItem('mgNietTellen',a?'1':'0')}catch(e){}};
  async function tel(){
    if(uit()||navigator.webdriver||/bot|crawl|spider|lighthouse/i.test(navigator.userAgent)||/[?&]stream=1/.test(location.search))return;
    let vorig=0;try{vorig=+localStorage.getItem('mgBezoek')||0;localStorage.setItem('mgBezoek',Date.now())}catch(e){return}
    if(Date.now()-vorig<18e5)return;
    let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
    const k=['totaal','dag-'+dag(),'land-'+land(z)];if(!vorig)k.push('nieuw');
    k.forEach(s=>fetch(`${BASIS}/hit/${RUIMTE}/${s}`,{cache:'no-store',keepalive:true,referrerPolicy:'no-referrer'}).catch(()=>{}))}
  // lezen zonder te tellen: getal, 0 als er nog niets geteld is, null als de teldienst niet antwoordt
  async function lees(s){try{const r=await fetch(`${BASIS}/get/${RUIMTE}/${s}`,{cache:'no-store',referrerPolicy:'no-referrer'});if(r.status===404)return 0;if(!r.ok)return null;const v=(await r.json()).value;return typeof v==='number'?v:null}catch(e){return null}}
  // openstaande pagina = nog steeds hetzelfde bezoek
  const actief=()=>{if(!uit()&&document.visibilityState==='visible')try{localStorage.setItem('mgBezoek',Date.now())}catch(e){}};
  return{tel,lees,land,dag,uit,zetUit,actief,LANDEN}})();
if(!window.TELLER_ALLEEN_LEZEN){TELLER.tel();setInterval(TELLER.actief,3e5)}
