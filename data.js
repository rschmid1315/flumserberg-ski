/**
 * Flumserberg Ski App — Datenbasis Winter 2026/27
 * Quellen: flumserberg.ch (Tarife, Anlagenstatus, Restaurants, Webcams)
 */
const FLUMSERBERG_DATA = {
  resort: {
    name: 'Flumserberg',
    region: 'Heidiland · Kanton St. Gallen',
    elevationRange: '1220 – 2222 m ü. M.',
    snowReport: {
      dateLabel: 'Sonntag, 27. Dez. 2026',
      bergCm: 80,
      talCm: 45,
      newSnowCm: 0,
      liftsOpen: 16,
      liftsTotal: 17,
      pistesOpenKm: 61,
      pistesTotalKm: 65,
      restaurantsOpen: 20,
      restaurantsTotal: 26,
      sledgingOpen: '3/3',
      snowparksOpen: '3/3',
      trailsOpenKm: 35,
      langlaufOpenKm: 20
    },
    links: {
      webshop: 'https://www.flumserberg.ch/webshop',
      tarife: 'https://www.flumserberg.ch/de/informationen/Tarife-Tickets/Ein-Mehrtages-Skitickets',
      status: 'https://www.flumserberg.ch/de/informationen/Geoeffnete-Anlagen/Winter',
      webcams: 'https://www.flumserberg.ch/webcam',
      restaurants: 'https://www.flumserberg.ch/restaurants',
      pistenplan: 'https://www.flumserberg.ch/de/Winter-erleben/Pistenplan',
      anreise: 'https://www.flumserberg.ch/anreise',
      tel: 'tel:+41817201515'
    },
    emergency: [
      { label: 'Pistenrettung Flumserberg (SOS)', number: '+41 81 720 15 19', tel: 'tel:+41817201519', note: 'Direktwahl Rettungsdienst der Bergbahnen', primary: true },
      { label: 'Sanitätsnotruf Schweiz', number: '144', tel: 'tel:144', note: 'Medizinische Notfälle (24/7)', primary: true },
      { label: 'Rega Luftrettung', number: '1414', tel: 'tel:1414', note: 'Helikopter-Rettung im Gelände', primary: false },
      { label: 'Europäischer Notruf', number: '112', tel: 'tel:112', note: 'Allgemeiner Notruf', primary: false },
      { label: 'Bergbahnen Auskunft', number: '+41 81 720 15 15', tel: 'tel:+41817201515', note: 'Allgemeine Info (kein Notruf)', primary: false }
    ]
  },

  // Koordinaten-Bounding-Box für die GPS-Projektion auf die SVG-Karte (1000 x 820)
  // Norden (Walensee/Unterterzen) ist oben, Süden (Leist/Maschgenkamm/Panüöl) ist unten/oben gedreht?
  // Konvention im klassischen Pistenplan-Blick: Tal unten (Norden/Walensee), Gipfel oben (Süden/Leist/Maschgenkamm)
  // Ansicht von Norden nach Süden (wie offizieller Flumserberg-Pistenplan): Osten (Prodkamm/Tannenheim) = LINKS, Westen (Leist/Unterterzen) = RECHTS!
  mapBounds: {
    latSouth: 47.056, // top of SVG (Gipfel Leist / Spitzmeilen)
    latNorth: 47.117, // bottom of SVG (Walensee / Unterterzen)
    lonWest: 9.235,   // left of SVG (West / Leist / Seebenalp)
    lonEast: 9.322    // right of SVG (Ost / Tannenheim / Prodkamm)
  },

  // Fixpunkte auf der SVG-Geländekarte (x: 1000..1000, y: 0..820)
  landmarks: [
    { id: 'leist', name: 'Leist', ele: 2222, x: 835, y: 120, lat: 47.0642, lon: 9.2485, isPeak: true },
    { id: 'maschgenkamm', name: 'Maschgenkamm', ele: 2018, x: 595, y: 170, lat: 47.0685, lon: 9.2682, isPeak: true },
    { id: 'maschgenluecke', name: 'Maschgenlücke', ele: 1955, x: 475, y: 205, lat: 47.0706, lon: 9.2798, isPeak: false },
    { id: 'prodkamm', name: 'Prodkamm', ele: 1943, x: 285, y: 185, lat: 47.0692, lon: 9.2988, isPeak: true },
    { id: 'grueb', name: 'Grueb', ele: 1844, x: 745, y: 285, lat: 47.0762, lon: 9.2572, isPeak: false },
    { id: 'panueoel', name: 'Panüöl', ele: 1812, x: 455, y: 315, lat: 47.0785, lon: 9.2865, isPeak: false },
    { id: 'plattis', name: 'Plattis', ele: 1925, x: 355, y: 270, lat: 47.0750, lon: 9.2940, isPeak: false },
    { id: 'stelli', name: 'Stelli', ele: 1940, x: 580, y: 320, lat: 47.0790, lon: 9.2720, isPeak: false },
    { id: 'twaerchamm', name: 'Twärchamm', ele: 1820, x: 365, y: 395, lat: 47.0842, lon: 9.2912, isPeak: false },
    { id: 'seebenalp', name: 'Seebenalp', ele: 1622, x: 785, y: 455, lat: 47.0885, lon: 9.2528, isPeak: false },
    { id: 'chruez', name: 'Chrüz', ele: 1602, x: 555, y: 470, lat: 47.0898, lon: 9.2750, isPeak: false },
    { id: 'prodalp', name: 'Prodalp', ele: 1576, x: 265, y: 435, lat: 47.0865, lon: 9.3012, isPeak: false },
    { id: 'tannenboden', name: 'Tannenboden', ele: 1396, x: 545, y: 615, lat: 47.0942, lon: 9.2825, isVillage: true },
    { id: 'tannenheim', name: 'Tannenheim', ele: 1220, x: 215, y: 625, lat: 47.0938, lon: 9.3088, isVillage: true },
    { id: 'oberterzen', name: 'Oberterzen', ele: 1050, x: 755, y: 675, lat: 47.1045, lon: 9.2610, isVillage: true },
    { id: 'unterterzen', name: 'Unterterzen', ele: 426, x: 885, y: 760, lat: 47.1132, lon: 9.2470, isVillage: true }
  ],

  // Alle 17 Bahnen gemäss offizieller Nummerierung (flumserberg.ch)
  lifts: [
    {
      code: 'A1', name: 'SeeJet Sektion 1', sub: 'Unterterzen – Oberterzen', type: '8er-Gondelbahn',
      status: 'open', capacity: 2400, eleFrom: 426, eleTo: 1050, lengthM: 1750,
      from: [885, 760], to: [755, 675], baseLoad: 0.72, hub: 'Talzubringer',
      tip: 'Direkt beim SBB-Bahnhof Unterterzen – zwischen 08:30 und 09:45 meist viel los.'
    },
    {
      code: 'A2', name: 'SeeJet Sektion 2', sub: 'Oberterzen – Tannenboden', type: '8er-Gondelbahn',
      status: 'open', capacity: 2400, eleFrom: 1050, eleTo: 1396, lengthM: 1850,
      from: [755, 675], to: [545, 615], baseLoad: 0.70, hub: 'Talzubringer',
      tip: 'Bei Anfahrt via Oberterzen um 09:00 mit Wartezeiten rechnen.'
    },
    {
      code: 'B1', name: 'BergJet', sub: 'Tannenboden – Maschgenkamm', type: '8er-Gondelbahn',
      status: 'open', capacity: 2400, eleFrom: 1396, eleTo: 2018, lengthM: 3205,
      from: [558, 608], to: [595, 170], baseLoad: 0.88, hub: 'Hauptachse',
      tip: 'Beliebteste Bahn am Berg. Alternative bei Stau: Chrüz (B2) → Stelli (B3) oder Prodalp-Express.'
    },
    {
      code: 'B2', name: 'Chrüz', sub: 'Tannenboden – Chrüz', type: '4er-Sesselbahn',
      status: 'open', capacity: 2000, eleFrom: 1396, eleTo: 1602, lengthM: 940,
      from: [535, 605], to: [555, 470], baseLoad: 0.56, hub: 'Tannenboden',
      tip: 'Gute Alternative zum BergJet für den Einstieg ins Gebiet.'
    },
    {
      code: 'B3', name: 'Stelli', sub: 'Chrüz – Stelli', type: '4er-Sesselbahn',
      status: 'open', capacity: 1800, eleFrom: 1602, eleTo: 1940, lengthM: 1535,
      from: [555, 470], to: [580, 320], baseLoad: 0.52, hub: 'Mittelstation',
      tip: 'Meist deutlich kürzere Schlangen als beim BergJet.'
    },
    {
      code: 'B4', name: 'Arve', sub: 'Arvetal – Maschgenkamm', type: '4er-Sesselbahn',
      status: 'open', capacity: 2000, eleFrom: 1698, eleTo: 2018, lengthM: 969,
      from: [650, 345], to: [602, 176], baseLoad: 0.55, hub: 'Maschgenkamm',
      tip: 'Schnelle Wiederholungsbahn auf der Arve-Seite.'
    },
    {
      code: 'B5', name: 'Seeben', sub: 'Seebenalp – Grueb', type: '4er-Sesselbahn',
      status: 'open', capacity: 1800, eleFrom: 1622, eleTo: 1844, lengthM: 980,
      from: [785, 455], to: [745, 285], baseLoad: 0.42, hub: 'Seebenalp',
      tip: 'Geheimtipp bei Andrang! Oft kurze Wartezeiten und tolle Abfahrten.'
    },
    {
      code: 'B7', name: 'Leist', sub: 'Grueb – Leist', type: '6er-Sesselbahn',
      status: 'open', capacity: 2400, eleFrom: 1844, eleTo: 2222, lengthM: 1320,
      from: [745, 285], to: [835, 120], baseLoad: 0.74, hub: 'Gipfel',
      tip: 'Höchster Punkt (2222 m) – bei Sonnenschein um 10:30–14:00 beliebt.'
    },
    {
      code: 'B8', name: 'Panüöl', sub: 'Panüöl – Maschgenkamm', type: '4er-Sesselbahn',
      status: 'open', capacity: 1600, eleFrom: 1812, eleTo: 2018, lengthM: 924,
      from: [455, 315], to: [586, 176], baseLoad: 0.48, hub: 'Panüöl',
      tip: 'Sonnige Südseite, ruhiger als der BergJet.'
    },
    {
      code: 'B9', name: 'Plattis', sub: 'Panüöl – Plattis', type: 'Skilift',
      status: 'open', capacity: 900, eleFrom: 1812, eleTo: 1925, lengthM: 356,
      from: [445, 312], to: [355, 270], baseLoad: 0.30, hub: 'Panüöl',
      tip: 'Verbindungslift Richtung Prodkamm/Panüöl.'
    },
    {
      code: 'C1', name: 'Prodalp-Express', sub: 'Tannenheim – Prodalp', type: '12er-Gondelbahn',
      status: 'open', capacity: 2800, eleFrom: 1220, eleTo: 1576, lengthM: 1387,
      from: [215, 625], to: [265, 435], baseLoad: 0.78, hub: 'Talzubringer',
      tip: 'Hohe Kapazität (12er-Gondel), trotz Morgen-Andrang meist flüssig.'
    },
    {
      code: 'C2', name: 'Prodkamm', sub: 'Prodalp – Prodkamm', type: '8er-Sesselbahn',
      status: 'open', capacity: 3600, eleFrom: 1576, eleTo: 1943, lengthM: 1703,
      from: [265, 435], to: [285, 185], baseLoad: 0.80, hub: 'Hauptachse',
      tip: '8er-Sessel mit Sitzheizung und riesiger Kapazität – Schlange baut sich schnell ab.'
    },
    {
      code: 'C3', name: 'Twärchamm', sub: 'Prodalp – Twärchamm', type: '4er-Sesselbahn',
      status: 'open', capacity: 1600, eleFrom: 1576, eleTo: 1820, lengthM: 940,
      from: [278, 430], to: [365, 395], baseLoad: 0.35, hub: 'Prodalp',
      tip: 'Meist sehr ruhig – perfekt zum Umfahren der Prodkamm-Spitze.'
    },
    {
      code: 'D1', name: 'Tannenboden', sub: 'Übungslift Tal', type: 'Skilift',
      status: 'open', capacity: 720, eleFrom: 1380, eleTo: 1445, lengthM: 320,
      from: [505, 625], to: [485, 565], baseLoad: 0.44, hub: 'Beginner',
      tip: 'Übungslift für Anfänger und Skischulen.'
    },
    {
      code: 'D2', name: 'Schwammkopf', sub: 'Übungslift Tannenboden', type: 'Skilift',
      status: 'open', capacity: 750, eleFrom: 1390, eleTo: 1480, lengthM: 390,
      from: [475, 640], to: [435, 565], baseLoad: 0.38, hub: 'Beginner',
      tip: 'Ruhiger Übungslift bei Tannenboden.'
    },
    {
      code: 'D3', name: 'Madils', sub: 'Übungslift Madils', type: 'Skilift',
      status: 'open', capacity: 700, eleFrom: 1395, eleTo: 1470, lengthM: 310,
      from: [625, 625], to: [635, 560], baseLoad: 0.28, hub: 'Beginner',
      tip: 'Kaum Wartezeit, ideal für Kinder.'
    },
    {
      code: 'D4', name: 'Mittenwald', sub: 'Skilift Tannenheim', type: 'Skilift',
      status: 'closed', capacity: 680, eleFrom: 1210, eleTo: 1290, lengthM: 280,
      from: [310, 620], to: [345, 565], baseLoad: 0.0, hub: 'Beginner',
      tip: 'Derzeit geschlossen – Beginner weichen auf Tannenboden (D1–D3) aus.'
    }
  ],

  // Auswahl der wichtigsten Pisten mit realistischem Verlauf auf der Karte
  pistes: [
    // Schwarz (schwierig)
    { id: '41', name: 'Vorderleistpiste', level: 'black', status: 'open', lengthKm: 2.1, points: [[165,120],[135,195],[175,260],[255,285]] },
    { id: '42', name: 'Breitmantelpiste', level: 'black', status: 'open', lengthKm: 1.8, points: [[165,120],[215,170],[238,230],[255,285]] },
    { id: '43', name: 'Zigerfurgglenpiste', level: 'black', status: 'open', lengthKm: 2.0, points: [[405,170],[455,215],[490,260],[545,315]] },
    { id: '24', name: 'Luggäpiste', level: 'black', status: 'open', lengthKm: 1.6, points: [[420,320],[380,385],[355,445],[445,470]] },
    { id: '22a', name: 'Rennpiste Seeben', level: 'black', status: 'open', lengthKm: 1.4, points: [[255,285],[200,340],[182,400],[215,455]] },
    { id: '06', name: 'Twärchammgrat', level: 'black', status: 'open', lengthKm: 1.3, points: [[635,395],[610,335],[645,270]] },

    // Rot (mittel)
    { id: '01', name: 'Spigapiste', level: 'red', status: 'open', lengthKm: 3.4, points: [[715,185],[795,245],[845,335],[810,415],[735,435]] },
    { id: '03', name: 'Talabfahrt Tannenheim', level: 'red', status: 'open', lengthKm: 2.8, points: [[735,435],[825,495],[865,560],[785,625]] },
    { id: '04', name: 'Edypiste', level: 'red', status: 'open', lengthKm: 2.2, points: [[715,185],[675,255],[665,330],[635,395]] },
    { id: '07', name: 'Twärchammpiste', level: 'red', status: 'open', lengthKm: 1.9, points: [[635,395],[675,425],[735,435]] },
    { id: '21', name: 'Grueb – Seeben', level: 'red', status: 'open', lengthKm: 2.4, points: [[255,285],[285,355],[260,415],[215,455]] },
    { id: '22', name: 'Seebenpiste', level: 'red', status: 'open', lengthKm: 2.0, points: [[215,455],[280,505],[355,565],[455,615]] },
    { id: '23', name: 'Stellipiste', level: 'red', status: 'open', lengthKm: 2.5, points: [[420,320],[470,380],[490,435],[445,470]] },
    { id: '20b', name: 'Arvetal', level: 'red', status: 'open', lengthKm: 2.2, points: [[405,170],[330,225],[300,295],[350,345]] },
    { id: '30', name: 'Panüölpiste', level: 'red', status: 'open', lengthKm: 2.6, points: [[405,170],[485,205],[525,255],[545,315]] },
    { id: '39', name: 'Plattispiste', level: 'red', status: 'open', lengthKm: 1.5, points: [[645,270],[605,295],[545,315]] },
    { id: '40', name: 'Sächserpiste', level: 'red', status: 'open', lengthKm: 3.1, points: [[165,120],[285,155],[345,215],[255,285]] },
    { id: '26', name: 'Waldpiste – Chrüz', level: 'red', status: 'open', lengthKm: 1.7, points: [[445,470],[395,525],[415,575],[455,615]] },
    { id: '50', name: 'Terzaabfahrt (Oberterzen)', level: 'red', status: 'open', lengthKm: 4.5, points: [[215,455],[155,515],[175,595],[245,675]] },

    // Blau (leicht)
    { id: '02', name: 'Prodkamm – Prodalp', level: 'blue', status: 'open', lengthKm: 2.7, points: [[715,185],[745,275],[765,355],[735,435]] },
    { id: '01a', name: 'Talabfahrt Cafrida', level: 'blue', status: 'open', lengthKm: 2.3, points: [[735,435],[715,505],[745,575],[785,625]] },
    { id: '20', name: 'Chrüzpiste – Tannenboden', level: 'blue', status: 'open', lengthKm: 1.9, points: [[445,470],[490,520],[485,575],[455,615]] },
    { id: '20a', name: 'Kanonenleitung', level: 'blue', status: 'open', lengthKm: 1.4, points: [[350,345],[360,415],[410,455],[445,470]] },
    { id: '02a', name: 'Verbindung Panüöl – Prodalp', level: 'blue', status: 'open', lengthKm: 2.1, points: [[545,315],[605,365],[665,415],[735,435]] },
    { id: '13', name: 'Tannenbodenpiste', level: 'blue', status: 'open', lengthKm: 0.9, points: [[495,560],[505,595],[475,620]] },
    { id: '14', name: 'Schwammkopf', level: 'blue', status: 'open', lengthKm: 0.8, points: [[565,565],[550,605],[520,635]] },
    { id: '15', name: 'Madils', level: 'blue', status: 'open', lengthKm: 0.8, points: [[365,560],[372,595],[380,625]] },
    { id: '51', name: 'HäxäWäldli (Erlebnispiste)', level: 'blue', status: 'open', lengthKm: 1.2, points: [[445,470],[540,490],[615,500],[735,435]] }
  ],

  // Restaurants & Hütten (Status gemäss flumserberg.ch)
  restaurants: [
    { id: 'r-maschgenkamm', name: 'Panoramarestaurant Maschgenkamm', ele: 2015, x: 546, y: 158, status: 'open', tag: 'Aussicht & Terrasse', note: 'Weitblick auf die Churfirsten, direkt bei der Bergstation BergJet.' },
    { id: 'r-maschgenluecke', name: 'Bergrestaurant Maschgenlücke', ele: 1955, x: 455, y: 185, status: 'open', tag: 'Berghütte', note: 'Gemütliche Einkehr zwischen Maschgenkamm und Prodkamm.' },
    { id: 'r-prodkamm', name: 'Berggasthaus Prodkamm', ele: 1943, x: 248, y: 175, status: 'open', tag: 'Regional', note: 'Direkt bei der 8er-Sesselbahn Prodkamm. Sonnenterrasse & Bergküche.' },
    { id: 'r-grueb', name: 'Gruebhütte', ele: 1844, x: 720, y: 292, status: 'open', tag: 'Urchig & Feinschmecker', note: 'Kleine, beliebte Hütte direkt beim Übergang Seeben / Leist.' },
    { id: 'r-panueoel', name: 'Alprestaurant Panüöl', ele: 1812, x: 448, y: 344, status: 'open', tag: 'Käseschnitte & Fondue', note: 'Idyllische Sonnenterrasse mit Blick auf den Spitzmeilen.' },
    { id: 'r-seebenalp', name: 'Restaurant Seebenalp', ele: 1622, x: 814, y: 460, status: 'open', tag: 'See & Panorama', note: 'Ruhige Lage bei den gefrorenen Seebenalp-Seen.' },
    { id: 'r-chruez', name: 'Bergrestaurant Chrüz', ele: 1602, x: 528, y: 460, status: 'open', tag: 'Grill & Regional', note: 'Tipp: Chrüz-Spiess vom Grill & Flumser Härdöpfelriebel.' },
    { id: 'r-prodalp', name: 'Bergrestaurant Prodalp & FahrBar', ele: 1576, x: 234, y: 454, status: 'open', tag: 'Selbstbedienung & Bar', note: 'Zentraler Treffpunkt mit grosser Terrasse und Après-Ski-Bar.' },
    { id: 'r-sennastube', name: 'Restaurant Sennästube', ele: 1401, x: 682, y: 584, status: 'open', tag: 'Schweizer Küche', note: 'Direkt an der blauen Piste bei Tannenboden.' },
    { id: 'r-colors', name: 'COLORS Restaurant & Bar', ele: 1390, x: 508, y: 636, status: 'open', tag: 'Modern & Bar', note: 'Am Tannenboden direkt bei den Talstationen.' },
    { id: 'r-cresta', name: 'Cresta Fondue & Raclette', ele: 1385, x: 584, y: 642, status: 'open', tag: 'Fondue Pop-up', note: 'Fondue & Raclette à discrétion mit regionalem Käse.' },
    { id: 'r-molseralp', name: 'Restaurant Molseralp', ele: 1395, x: 238, y: 646, status: 'open', tag: 'Tannenheim', note: 'Einkehr nahe der Talstation Prodalp-Express.' }
  ],

  // Offizielle Tarife Winter 2026/27 in CHF (flumserberg.ch)
  prices: {
    season: 'Winter 2026/27',
    weekday: [
      { label: '1 Tag', adult: 72.00, youth: 57.50, child: 36.00, taler: true },
      { label: 'ab 11.00 Uhr', adult: 65.00, youth: 52.00, child: 32.50, taler: true },
      { label: 'ab 13.00 Uhr', adult: 50.50, youth: 40.50, child: 25.50, taler: false },
      { label: 'Beginner 1 Tag (D + A + B2)', adult: 45.00, youth: 36.00, child: 22.50, taler: true },
      { label: 'Beginner ab 11.00 Uhr', adult: 40.50, youth: 32.50, child: 20.50, taler: true },
      { label: 'Beginner ab 13.00 Uhr', adult: 31.50, youth: 25.00, child: 16.00, taler: false },
      { label: 'Stundenkarte (Rückv. ≤ 3 Std.)', adult: 58.00, youth: 48.50, child: 28.00, note: 'Depot CHF 75.– / 60.50 / 37.50' }
    ],
    weekend: [
      { label: '1 Tag', adult: 76.00, youth: 61.00, child: 38.00, taler: true },
      { label: 'ab 11.00 Uhr', adult: 68.50, youth: 55.00, child: 34.50, taler: true },
      { label: 'ab 13.00 Uhr', adult: 53.00, youth: 42.50, child: 26.50, taler: false },
      { label: 'Beginner 1 Tag (D + A + B2)', adult: 46.00, youth: 37.00, child: 23.00, taler: true },
      { label: 'Beginner ab 11.00 Uhr', adult: 41.50, youth: 33.50, child: 21.00, taler: true },
      { label: 'Beginner ab 13.00 Uhr', adult: 32.00, youth: 26.00, child: 16.00, taler: false },
      { label: 'Stundenkarte (Rückv. ≤ 3 Std.)', adult: 60.00, youth: 51.00, child: 29.00, note: 'Depot CHF 79.– / 64.– / 39.50' }
    ],
    multiday: [
      { label: '1½ Tage', adult: 108.50, youth: 87.00, child: 54.50 },
      { label: '2 Tage', adult: 137.50, youth: 110.00, child: 69.00 },
      { label: '3 Tage', adult: 195.00, youth: 156.00, child: 97.50 },
      { label: '4 Tage', adult: 253.50, youth: 202.50, child: 127.00 },
      { label: '5 Tage', adult: 289.50, youth: 231.00, child: 145.00 },
      { label: '6 Tage', adult: 325.50, youth: 260.00, child: 163.00 },
      { label: '7 Tage', adult: 354.00, youth: 283.00, child: 177.00 }
    ],
    special: [
      { label: 'Flumserberg Galaxie Nachtski', adult: 34.00, youth: 27.00, child: 17.00, note: 'Fr 18:30–21:30 Uhr (Chrüz)' },
      { label: 'Nachtski mit Tagesticket', adult: 29.00, youth: 23.00, child: 14.50, note: 'Tag oder Folgetag gültig' },
      { label: 'Nachtschlitteln', adult: 30.50, youth: 24.50, child: 15.50, note: 'Sa 19:00–21:00 Uhr (ab 02.01.)' },
      { label: 'Tageswahlkarte 5 Tage', adult: 335.00, youth: 268.00, child: 167.50, note: 'übertragbar, ganze Saison' },
      { label: 'Kleine Punktekarte (D + B2)', adult: 43.50, youth: 35.00, child: 22.00, note: 'übertragbar' },
      { label: 'Grosse Punktekarte (C+D+B2+B3)', adult: 110.50, youth: 88.50, child: 55.50, note: 'übertragbar' }
    ],
    discounts: [
      'Kinder unter 6 Jahren fahren gratis.',
      'Senioren ab 65 Jahren: 20 % Ermässigung auf Tageskarten (Mo–Fr, nicht an Wochenenden/Feiertagen SG).',
      'Flumserberg Taler: Bei Tageskarte Kind oder ab 11:00 Uhr erhältst du einen CHF 5.– Gastro-Gutschein.',
      'Alter: Kind 6–15.99 J., Jugend 16–19.99 J., Erwachsene ab 20 J. (Geburtstag massgebend).'
    ]
  },

  // Wetter-Stationen für Live-API (Open-Meteo)
  weatherStations: [
    { id: 'berg', name: 'Maschgenkamm', ele: '2018 m', lat: 47.0685, lon: 9.2682, snowCm: 80 },
    { id: 'mitte', name: 'Prodalp', ele: '1576 m', lat: 47.0865, lon: 9.3012, snowCm: 62 },
    { id: 'tal', name: 'Tannenboden', ele: '1396 m', lat: 47.0942, lon: 9.2825, snowCm: 45 }
  ],

  // Offizielle Live-Webcams auf flumserberg.ch
  webcams: [
    { name: 'Maschgenkamm', ele: '2018 m', note: 'Blick auf BergJet & Panoramapisten', url: 'https://www.flumserberg.ch/webcam' },
    { name: 'Prodkamm', ele: '1943 m', note: 'Bergstation 8er-Sesselbahn', url: 'https://www.flumserberg.ch/webcam' },
    { name: 'Leist', ele: '2222 m', note: 'Höchster Punkt & Schwarze Pisten', url: 'https://www.flumserberg.ch/webcam' },
    { name: 'Prodalp', ele: '1576 m', note: 'Mittelstation & Wartebereich Prodkamm', url: 'https://www.flumserberg.ch/webcam' },
    { name: 'Stelligrat', ele: '1940 m', note: 'Übersicht B3 Stelli & Abfahrten', url: 'https://www.flumserberg.ch/webcam' },
    { name: 'Übungsland Tannenboden', ele: '1396 m', note: 'Talstation & Anfängerbereich', url: 'https://www.flumserberg.ch/webcam' }
  ]
};
