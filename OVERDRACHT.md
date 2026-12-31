# Magneet BTC Live — overdracht

Bijgewerkt: 31 december 2026 (Paramaribo-tijd)
Eigenaar: Jeffrey Pengel · "Made by Jeffrey Pengel" (geen SC-REAS-naam in de paginatekst)

## Waar alles staat

- Live pagina: https://sc-reas.github.io/magneet-btc/
- Streamweergave (YouTube/OBS, 16:9): https://sc-reas.github.io/magneet-btc/?stream=1
- Met positie vooraf ingevuld: `?pos=short&ent=48550&size=0.395664` (pos = short/long/none)
- Code: GitHub-repository **SC-REAS/magneet-btc** (openbaar), branch `main`, GitHub Pages op main / root. Een push naar main staat binnen ~1 minuut live
- Werken in een nieuwe chat: repository toevoegen met push-toegang (SC-REAS/magneet-btc), `index.html` aanpassen, controleren met `node --check` op het script, committen als "Jeffrey Pengel <noreply@sc-reas.com>", pushen naar main
- Oude versie (claude.ai-artifact "Magneet BTC") verwijst nu met een gele balk naar de live pagina

## Bestanden in de repository

| Bestand | Inhoud |
|---|---|
| `index.html` | De hele pagina (HTML, CSS, JavaScript in één bestand) |
| `munt.js` | Muntkeuze, gedeeld door alle drie de pagina's: lijst met munten (decimalen, rekenstap, ordergrens), prijsopmaak, opslag per munt. Nieuwe munt = één regel in `MUNTEN`. XRP heeft twee paren: `XRPUSDC` (dollars) en `XRPEUR` (euro's, alleen spot); `?coin=XRP` opent XRP/USDC. Wijzig je `munt.js`, hoog dan `?v=` in de drie pagina's op |
| `events.json` | Agenda: CPI, banenrapport, Fed-besluiten (tijd in UTC, bron bls.gov / federalreserve.gov) |
| `news.json` | Nieuwsbanner, elk uur bijgewerkt door de geplande taak |
| `backtest.json` | Uitslag backtest (vakje onder Oefenen) |
| `cpi_stats.json` | (oud) BTC-beweging rond 12 inflatiecijfers |
| `fed.json` | FedWatch: rente nu, laatste Fed-besluit en kansen volgende vergadering (vak onder Agenda), elk uur bijgewerkt door de nieuwsscan |
| `event_stats.json` | BTC-beweging rond CPI, banenrapport en Fed-besluiten (agenda-uitleg) |
| `slagveld3d.html` | 3D-slagveld (three.js r128): orderboek ±0,25–2% als legers, tanks = muren, frontlinie = koers, schoten bij agressieve koop/verkoop; moderne villa's in vijf stijlen; landkeuze (?land=sr|nl|jp|us|br|de|tr|mx, onthouden op het apparaat) met vlag, landschap en herkenningspunt |
| `val_stats.json` | Wat er gebeurde na 167 harde vallen (≥2,5% in 5 uur, 2x volume, bodem hield 1 uur), Binance 1u, nov 2024 – dec 2026 |
| `calib.json` | Zelflerend: hoe vaak voorspelde raakkansen echt uitkwamen (per 10%-vak), elk uur bijgewerkt; de pagina stelt alle raakkansen hiermee bij (functie kalib) |
| `leer_log.json` | Open voorspellingen (nog geen 24 u oud) en nagekeken voorspellingen van de laatste 60 dagen |
| `tools/leer.js`, `tools/kern.js` | Leerscript: rekent met dezelfde formules als index.html (kern.js leest build/analyse uit index.html), `node tools/leer.js` elk uur, `--opnieuw` bouwt alles opnieuw op uit 60 dagen; vernieuwt ook val_stats.json eens per dag |
| `vlucht3d.html` | 3D-vlucht (three.js r128): kaarsen als torens, liquidatiezones als gloeiende lagen, zones vooruit met kans, magneet als gouden ring; camera volgt een vliegtuigje met lichtspoor dat in 38 s door de grafiek vliegt en door de magneetring duikt; deeltjes worden naar de magneet gezogen; op de grond een verkaveling (weg, kavelgrenzen, per kaars een huisje: groen dak = omhoog, rood = omlaag, grootte = volume, bomen, gouden kavel met lichtstraal onder de magneet); slepen = rondkijken; ?stream=1 zonder knoppen; **?shorts=1** = Shorts-versie om op te nemen (grote vraag "Waar gaat bitcoin vandaag naartoe?", na ±30 s het antwoord met magneet en kans, onderaan de naam); knop 📤 Deel. `og.png` = voorbeeldplaatje bij het delen van de link (WhatsApp e.d.). Rekenkern is een kopie van build/analyse uit index.html (bij wijziging daar opnieuw kopiëren) |
| `oordeel.js` | Eindoordeel, gedeeld door pagina en leerscript: 7 signalen (trend, EMA, RSI, BOLL, zones, magneet, stuiter) die elk omhoog/omlaag/niets zeggen, de weging, en de kansbijstelling per tijdvak en drukte (`kurve`, `cel`). Wijzig je dit bestand, hoog dan `?v=` in index.html op |
| `oordeel.json` | Elk uur door `tools/leer.js`: per signaal hoe vaak het na 4 uur goed zat (60/30/7 dagen, z-score, gewicht), het eindoordeel stap voor stap nagekeken (alleen met wat toen bekend was), scorebord 7/30 dagen, en het geleerde bereik (q80/q95) |
| `teller.js` | Bezoekersteller (31 dec 2026), gedeeld door de drie pagina's: telt bij Abacus (abacus.jasoncameron.dev, gratis, geen account) totaal, per dag, per land (geschat uit tijdzone) en nieuwe apparaten. Niet geteld: stream, robots, apparaten met `mgNietTellen=1`. Wijzig je dit bestand, hoog dan `?v=` op in alle vier de pagina's |
| `bezoekers.html` | Cijfers van de teller. Wie hem opent, telt op dat apparaat niet meer mee (knop om dat te wijzigen) |
| `OVERDRACHT.md` | Dit bestand |

## Wat de pagina doet (geen AI in de pagina, alles live berekend)

- **Data:** koers en kaarsen van **Bybit spot BTC/USDC** (de markt van de eigenaar, api.bybit.com v5, CORS werkt vanuit de browser); liquidatiezones, slagveld en statistiek uit Binance futures BTCUSDT (fapi); sinds 21 dec 2026 telt de heatmap ook het futures-volume van **Bybit linear** (api.bybit.com v5, turnover) en **OKX swap** (www.okx.com/api/v5, volCcyQuote) per kaars op bij Binance (functie `meerBeurzen`, alleen USDT-munten, mislukt een beurs dan gaat het zonder door; bron staat in de statusregel), terugval Binance spot (data-api.binance.vision). Zones worden verschoven met het prijsverschil. Elke 15 s
- **Heatmap + kaarsen**, wissel met **Koers**-weergave (EMA7, EMA14, BOLL 20/2, volume). "Wissel 20 s" schakelt automatisch; in streamweergave staat wisselen standaard aan
- **Tijdvakken** 1m, 3m, 5m, 15m, 30m, 1u, 4u, 12u, 1d, 1w (sneltoetsen 1–0); zoomen met + / −, muiswiel, knijpen
- **Liquidatiezones:** geschat uit volume × hefboom 10/25/50/100x (gewicht .3/.3/.25/.15), instap = (hoog+laag+slot)/3 per kaars, zone verdwijnt zodra de koers hem raakt. Bedragen ≈ 1% van het futures-volume (schatting)
- **Magneet** = zone met hoogste (sterkte × raakkans). Raakkans binnen 24 u = 2·(1−Φ(afstand/σ24)), σ24 uit 48 uur 1u-rendementen; **met trend** ×(1±0,3·b), b uit RSI6, EMA7/14 en BOLL-midden. Ook **zonder trend** getoond (komt overeen met de stream van ForexEducation)
- **Signaal "wat nu"** + **orderplan**: deel 1 op magneet 1, deel 2 doorlopen naar magneet 2 als kans ≥ 50%, stop boven/onder EMA7/14; na deel 1 de stop naar instap
- **Blok "Daarna"**: kans op stuiter omhoog vs verder omlaag nadat magneet 1 geraakt is
- **Slagveld**: kopers tegen verkopers (aggTrades), tanks = orders ≥ 8 BTC (futures); koopdruk 15 min; grootste order laatste minuut
- **Statusrij**: marktconditie (1u, BULLISH/BEARISH/NEUTRAAL + sinds), transacties en BTC laatste minuut, dagbereik, 52 weken
- **Beurstijden**: Tokio, Londen, New York (met zomertijd), waarschuwing 30 min voor opening, alarm 20 min voor New York
- **Alarm** (knop): geluid, trilling, melding bij "magneet nadert" (0,4%), magneet geraakt, instap (break-even), koers boven EMA's, agenda, belangrijk nieuws. Werkt alleen zolang de pagina openstaat; voor de telefoon in de zak: koersalarmen in Bybit
- **Agendabalk** met aftellen; tik = agenda om door te bladeren (Vorige/Volgende) met kansen per soort moment uit `event_stats.json` (CPI 12x, banenrapport 10x, Fed 8x), berekening op de markt van nu en advies voor de eigen positie
- **📘 Lessen** (knop bovenin): zoekt kaarspatronen (hamer, vallende ster, doji, opslokkende kaars, grote kaars met volume, EMA-kruising) in de 15m-kaarsen van de laatste 24 u, met minigrafiek, uitleg, vraag "wat verwacht jij" (knoppen), wat er echt gebeurde en de les; score onderaan
- **Twee plannen** (onder Wat nu): short en long, elk met instap/stop/doel, verhouding, kans doel vóór stop en verwachte uitkomst na kosten; beste groen omkaderd, of "geen trade"
- **Wat nu** (geel kader bovenaan het signaalblok): FEIT / INTERPRETATIE / DOEN in gewone taal, ververst elke 5 s, rekent met Mijn positie
- **Magneet** in de raakkanslijst goud omkaderd met 🧲
- Pagina ververst koers en zones elke 5 s (was 15 s)
- **Grafieklezing** (onder het signaalblok, per gekozen tijdvak): EMA7/14-kruising op komst, koers t.o.v. EMA28, lont van de laatste kaars, volume stijgend vs dalend, beslisniveaus (sluiting boven/onder) en een conclusie omhoog / omlaag / twijfel
- **Redenen** (RSI, EMA, BOLL) zijn aanklikbaar met uitleg: wat het is, wat het nu zegt, wat je ermee doet
- **95%-vak** in de statusrij: bereik waarbinnen de koers met 95% kans blijft in 24 u (±1,96·σ24)
- Nieuws ingeklapt; in streamweergave als balk onder de grafiek; rechterkolom scrollt vanzelf
- **Handelskalender** (maandoverzicht, knop "Kalender" of toets K): groen = zeer gunstig (wo/do/vr, ~3,5–3,8% dagbereik), lichtgroen = gunstig, paars = rustig (za 1,6%); oranje stip = groot moment; beste uren 10:00–13:00 Paramaribo
- **Statusrij**: marktconditie, signaal (andere chat), BTC verhandeld laatste minuut (groot), 95%-vak, dagbereik en 52 weken als groene balk met driehoek
- **BTC per munt** (vorige minuut, Binance spot USD/EUR/JPY/TRY/BRL/MXN), **agendalijst** en **munten-ticker** onderaan (ETH, BNB, LTC, ADA, XRP, TRX, DOGE, SOL) — gebouwd in de andere chat
- **Koop/verkoopsignalen** op de grafiek, **YouTube** ingebouwd rechts met zoeken (gaat vanzelf aan bij groot moment), **tijdkeuze bovenin**, Google-verificatie — gebouwd in de andere chat ("Magneet BTC overdracht")
- **Tekenen**: knoppen "― Lijn" (klik = horizontale lijn), "╱ Trend" (klik twee punten), "↶" (laatste weg), "Wis"; sneltoetsen h / t / Esc. Lijnen blijven op het apparaat bewaard; alarm als de koers een lijn of trendlijn doorbreekt
- **Live tv-popup** (Bloomberg Television, kanaal UCIALMKvObZNtJ6AmdCLP7Lg) rond agendamomenten of via knop "Live tv"
- **Nieuwsbanner** uit `news.json`
- **Winstdoel in euro** (op welke koers sluiten, met kosten en raakkans) en **puntendoel** (kans op ±X punten, benodigde BTC-grootte voor €-doel); EUR/USD live van Binance
- **Mijn positie** (knop bovenin, ook in streamweergave): richting, aankoopprijs, grootte; toont winst/verlies in punten, % en $ na kosten; advies in het signaalblok rekent met je positie (vinkje "ook in streamweergave")
- **Inkomen**: handmatig boeken, totaal per maand (opgeslagen op het eigen apparaat)
- **Oefenen met papiergeld**: $1.000, 2x hefboom, 0,1% kosten per kant. Strategieën: "Sweep en EMA-afwijzing" en "Snelle winst bij hoge kans" (drempel 80/90/95%, winst na 10/20/30/50% van de weg). Loopt alleen zolang de pagina open is

- **Blok "Harde val"** (bovenaan het signaalblok, alleen na een val): van/naar, plafond en bodem in gewone taal, kansen uit `val_stats.json` (stap omhoog 38/50/62% terug, begin van de val, toch nog onder de bodem), ✅ als een stap gehaald is; plafond- en bodemlijn op de grafiek
- **Magneet buiten beeld**: geel label boven of onder in de grafiek met prijs en pijl

- **Rustig scherm** (standaard aan, onthouden op het apparaat): alleen koers, eigen positie, prijsladder (instap, plafond, koers, bodem, magneet), één zin in gewone taal, grafiek met 15m/1u/4u. Knop "Alles tonen" geeft de volledige pagina, knop "🧘 Rustig scherm" terug. Niet in streamweergave

- **Zelflerend** (14 dec 2026): eerste meting over 11.328 eigen voorspellingen (60 dagen) liet zien dat hoge kansen te optimistisch waren (95% → echt 84%, 65% → 57%) en lage te somber (5% → 10%). De pagina toont de bijgestelde kans; regel "🧠 Zelflerend" in het rustige scherm en boven de raakkanslijst

- **Muntkeuze** (16 dec 2026): lijst naast de titel (BTC, ETH, SOL, XRP, BNB, DOGE, ADA, LTC, TRX), ook via de tickerbalk of `?coin=ETH`; onthouden op het apparaat. Streamweergave en Shorts blijven BTC tenzij `coin` in de link staat. BTC = Bybit BTC/USDC, andere munten = MUNT/USDT. Positie, lijnen en oefengeld per munt apart (opslagnaam + `_ETH`). Wisselen laadt de pagina opnieuw (alarm daarna weer aanzetten). Alleen op bitcoin gemeten en daarom verborgen of zo benoemd bij andere munten: Harde val, historie bij agendamomenten, backtest. De bijstelling uit `calib.json` is op BTC gemeten; nagerekend over 59 dagen verbetert hij ook bij de andere acht munten de kansen (Brier lager)

- **Heatmap van Coinbase** (16 dec 2026): knop "Bron: Binance / Coinbase" bij de grafiek (ook `?bron=coinbase`, onthouden op het apparaat; stream blijft Binance tenzij in de link). Zelfde formule, maar met kaarsen en volume van Coinbase spot (api.exchange.coinbase.com, MUNT/USD; TRX staat er niet op). Zones, magneet en raakkansen rekenen dan met Coinbase; de liquidatiekaart (7 dagen), het slagveld en `calib.json` blijven Binance

- **EMA-richting** (17 dec 2026): blok boven de grafiek, ook in het rustige scherm, met knoppen 15 min, 30 min, 1 uur en 4 uur. Toont de stand van koers, EMA20 en EMA50, de gemeten kans hoger/lager na dat tijdvak en het 80%-bereik. Tikken zet ook de grafiek op dat tijdvak. Rekenregel in `ema.js` (gedeeld door pagina en leerscript; bij wijziging `?v=` ophogen), cijfers in `ema_stats.json` uit `tools/ema_stats.js` (3 jaar, wekelijks vernieuwd via `tools/leer.js`). **Uitkomst:** de EMA volgen was in het laatste jaar maar 48–50% goed, de gemeten kans volgen 50–52%: bijna kop of munt, niet genoeg om op te handelen

- **Tabbladen en eindoordeel** (21 dec 2026): de volledige pagina (Alles tonen) staat in vijf tabbladen onder de grafiek: **Nu** (Wat nu, plannen, raakkansen), **Markt** (liquidatiekaart, slagveld, BTC per munt), **Agenda & nieuws** (agenda, FedWatch, kalender, nieuws; rode stip bij groot nieuws of moment), **🧠 Trefzekerheid** (scorebord en signalen) en **Oefenen & doelen** (winstdoel, inkomen, papiergeld, instellingen). Laatste tab onthouden op het apparaat. Minder gebruikte knoppen (tekenen, TradingView, YouTube, Slagveld 3D, live tv, kalender, breed scherm, apart openen) zitten achter **⋯ Meer**. Stream, rustig scherm en `?view=` werken zoals voorheen
- **Eindoordeel** (geel/groen/rood kader boven de grafiek, ook één regel in het rustige scherm): telt alleen signalen mee die over 60 dagen aantoonbaar beter of slechter dan kop of munt waren (z ≥ 2, n ≥ 100); anders WACHTEN. Nieuws met impact hoog (laatste 3 uur) of een agendamoment (2 uur ervoor tot 30 min erna) = altijd WACHTEN en een 1,5× breder bereik. Toont het bereik voor 4 uur (8 van 10 en 19 van 20 keer), geleerd uit eigen metingen. **Eerste meting (21 dec):** geen enkel signaal haalt het, op geen enkele termijn van 1 tot 24 uur (47–55%); het geleerde bereik klopt wel (oude 95%-band raakte 92%, nu bijgesteld). Bij Wat nu staat daarom een kanttekening zolang niets betrouwbaar is
- **Fijner bijleren**: `calib.json` heeft nu ook `fijn` (bijstelling per tijdvak van de dag × rustige/drukke markt), eerlijk getoetst op het laatste derde. De pagina gebruikt hem alleen als `fijn.beter` waar is. Eerste meting: niet beter (Brier 0,211 tegen 0,207), dus de algemene bijstelling blijft
- **Los openen** (31 dec 2026): `?view=` heeft onderaan een vaste balk met "‹ Hele pagina" en de andere onderdelen; rustig scherm staat daar uit, anders bleven Raakkansen, Slagveld en Kalender leeg. Op de grafiek scrolt omhoog/omlaag vegen de pagina en schuift opzij vegen door de tijd. Rustig scherm heeft ook onder de grafiek een knop "Alles tonen". Is de grafiek verschoven (de candles zijn dan van eerder, het prijslabel rechts is wel van nu), dan staat er een gele knop "naar nu". Ook de 3D-pagina's hebben op de telefoon een gele terugknop; in de Shorts-versie verschijnt die 4 s na een tik op het scherm
- Telefoon: de regel "Instap · stop · doel" in Twee plannen brak niet af en maakte de pagina 86 px te breed; opgelost

## Geplande taak

- **"Magneet BTC nieuwsscan"**, elk uur (minuut 38), op Opus (gekozen, niet Fable). Zoekt nieuws (Trump, Fed, inflatie, SEC, ETF, hacks, geopolitiek), schrijft `news.json` en controleert `events.json`, pusht naar main. Nooit Facebook als bron

## Uitkomsten tot nu toe (eerlijk)

- Backtest 2 nov – 10 dec 2026 (spotdata, $1.000, 2x, kosten 0,1%/kant): **geen enkele strategie wint na kosten**
  - Sweep en EMA-afwijzing: 54 trades, 63% gewonnen, −$133 (vóór kosten ongeveer +$85)
  - Snel, kans ≥ 95%, 20% van de weg: 17 trades, 41% gewonnen, −$132
  - Snel, kans ≥ 80%, 20%: 122 trades, 57% gewonnen, −$424
- Kernpunt: de raakkans meet "binnen 24 uur", niet "vóór de stop". Kleine doelen verliezen door kosten en stops
- Londen-opening (41 dagen): 13x onder de Azië-range, 14x erboven, 56% lager na 3 uur, typisch bereik 1,28%
- CPI (12 keer): eerste 15 min gemiddeld 0,56%, eerste uur typisch 1,5% bereik (max 2,73%), 5/12 lonten beide kanten, 4/12 omkeer binnen 4 uur

## Afspraken en grenzen

- Er worden **geen trades** uitgevoerd en **geen API-sleutels** beheerd door de assistent; de eigenaar drukt zelf op de knoppen in Bybit. Koppelen aan echt geld pas als een strategie in backtest én papiergeld na kosten winst laat zien
- Eigen tradingregels van de eigenaar: stop op elke trade, max 2x hefboom, max 1 trade per dag, liever grotere swings
- Altijd vermelden: informatie, geen financieel advies
- Antwoorden in het Nederlands, kort, acties voor de eigenaar met 🔴, analyses als FEIT / INTERPRETATIE / HYPOTHESE, vragen als keuzeknoppen

## Let op: twee chats

- Er zijn twee chats aan deze pagina bezig geweest. Altijd eerst `git pull --rebase` vóór een wijziging, dan committen en pushen, zodat er niets overschreven wordt. Liefst in één chat tegelijk werken
- KRW (Upbit) ontbreekt bij BTC per munt: Upbit staat geen opvraag vanuit andere websites toe (CORS)

## Open punten / volgende stappen

1. **Kans doel vóór stop** staat in "Mijn positie" en in het signaalblok (random walk met trend, σ24 en b). Nog te doen: in de strategieën en backtest gebruiken
2. Sweep-strategie aanscherpen: minder trades, grotere doelen (past bij "grotere swings"); daarna backtest + papiergeld
3. **OBS** op de pc inrichten voor YouTube Live (bron: de streamweergave, 1920×1080). De eigenaar plakt zelf de streamsleutel uit YouTube Studio. OBS was gedownload maar nog niet gevonden als app
4. Eventueel: 3D-wereldbol / eigen "world flow"-weergave
5. Positie op 10 dec 00:20: short 0,3957 BTC op 48.550; orders margin kopen 48.550 en 48.380, stop 49.800; vóór 10:15 beslissen i.v.m. CPI 10:30
