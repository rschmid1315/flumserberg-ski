/**
 * Flumserberg Ski App — Datenbasis Winter 2026/27
 * Quellen: Offizieller Pistenplan Flumserberg & flumserberg.ch (Tarife, Anlagenstatus, Restaurants, Webcams)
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

  // Original-Dimensionen des offiziellen Flumserberg-Pistenplans (assets/pistenplan-flumserberg.jpg)
  mapConfig: {
    width: 2000,
    height: 1281,
    initialFocus: { x: 1050, y: 560 }
  },

  // Geografische Bounding-Box des Skigebiets für GPS-Prüfung (innerhalb/ausserhalb)
  mapBounds: {
    latSouth: 47.048,
    latNorth: 47.125,
    lonWest: 9.225,
    lonEast: 9.348
  },

  // Kalibrierte Fixpunkte auf dem offiziellen Flumserberg-Pistenplan (2000 x 1281)
  // Verifizierte WGS84-Koordinaten (OSM / Swisstopo) für Thin-Plate-Spline GPS-Projektion & Cross-Tab-Sprünge
  landmarks: [
    { id: 'leist', name: 'Leist', ele: 2222, x: 1394, y: 123, lat: 47.06490, lon: 9.23328, isPeak: true },
    { id: 'maschgenkamm', name: 'Maschgenkamm', ele: 2020, x: 1324, y: 302, lat: 47.06967, lon: 9.25357, isPeak: true },
    { id: 'maschgenluecke', name: 'Maschgenlücke', ele: 1955, x: 1192, y: 382, lat: 47.06879, lon: 9.25638, isPeak: false },
    { id: 'prodkamm', name: 'Prodkamm', ele: 1939, x: 906, y: 474, lat: 47.07361, lon: 9.26802, isPeak: true },
    { id: 'grueb', name: 'Grueb', ele: 1845, x: 1629, y: 344, lat: 47.07110, lon: 9.24201, isPeak: false },
    { id: 'plattis', name: 'Plattis', ele: 1810, x: 744, y: 317, lat: 47.06009, lon: 9.25040, isPeak: false },
    { id: 'panueoel', name: 'Panüöl', ele: 1800, x: 856, y: 383, lat: 47.06207, lon: 9.25783, isPeak: false },
    { id: 'stelli', name: 'Stelli', ele: 1940, x: 1452, y: 495, lat: 47.07683, lon: 9.25532, isPeak: false },
    { id: 'twaerchamm', name: 'Twärchamm', ele: 1820, x: 863, y: 567, lat: 47.07628, lon: 9.27189, isPeak: false },
    { id: 'arve', name: 'Arve', ele: 1698, x: 1152, y: 577, lat: 47.07584, lon: 9.26215, isPeak: false },
    { id: 'seeben', name: 'Seeben', ele: 1622, x: 1698, y: 616, lat: 47.07837, lon: 9.24811, isPeak: false },
    { id: 'chruez', name: 'Chrüz', ele: 1600, x: 1148, y: 660, lat: 47.08265, lon: 9.27187, isPeak: false },
    { id: 'prodalp', name: 'Prodalp', ele: 1576, x: 383, y: 770, lat: 47.08036, lon: 9.28955, isPeak: false },
    { id: 'tannenboden', name: 'Tannenboden', ele: 1400, x: 1150, y: 910, lat: 47.09206, lon: 9.28050, isVillage: true },
    { id: 'mittenwald', name: 'Mittenwald', ele: 1275, x: 432, y: 976, lat: 47.08950, lon: 9.29705, isVillage: true },
    { id: 'tannenheim', name: 'Tannenheim', ele: 1220, x: 228, y: 1003, lat: 47.08907, lon: 9.30341, isVillage: true },
    { id: 'oberterzen', name: 'Oberterzen', ele: 665, x: 1845, y: 1084, lat: 47.10279, lon: 9.25721, isVillage: true },
    { id: 'unterterzen', name: 'Unterterzen', ele: 425, x: 1915, y: 1170, lat: 47.11329, lon: 9.25550, isVillage: true }
  ],

  // Zusätzliche Stützpunkte am Kartenrand & im Übungsgebiet für präzise Panoramakarten-Entzerrung (TPS)
  gpsAnchors: [
    { id: 'madils', x: 688, y: 912, lat: 47.08805, lon: 9.28646 },
    { id: 'bergheim', x: 430, y: 1085, lat: 47.09812, lon: 9.30782 },
    { id: 'flums', x: 107, y: 1185, lat: 47.09397, lon: 9.34359 },
    { id: 'walenstadt', x: 812, y: 1234, lat: 47.12290, lon: 9.31401 },
    { id: 'mols', x: 1575, y: 1192, lat: 47.11282, lon: 9.28594 },
    { id: 'fursch', x: 548, y: 255, lat: 47.05230, lon: 9.24174 }
  ],

  // Alle 17 Bahnen gemäss offiziellem Flumserberg-Pistenplan (exakte Linien & Label-Positionen auf 2000 x 1281)
  lifts: [
    {
      code: 'A1', name: 'SeeJet Sektion 1', sub: 'Unterterzen – Oberterzen', type: '8er-Gondelbahn',
      status: 'open', capacity: 2400, eleFrom: 425, eleTo: 665, lengthM: 1750,
      pedestrian: true, sled: 'Ja',
      path: [[1915, 1170], [1845, 1084]], labelPos: [1870, 1118], crowdPos: [1842, 1185],
      baseLoad: 0.72, hub: 'Talzubringer',
      tip: 'Direkt beim SBB-Bahnhof Unterterzen – zwischen 08:30 und 09:45 meist viel los.'
    },
    {
      code: 'A2', name: 'SeeJet Sektion 2', sub: 'Oberterzen – Tannenboden', type: '8er-Gondelbahn',
      status: 'open', capacity: 2400, eleFrom: 665, eleTo: 1400, lengthM: 1850,
      pedestrian: true, sled: 'Ja',
      path: [[1845, 1084], [1485, 958], [1154, 926]], labelPos: [1562, 987], crowdPos: [1786, 1058],
      baseLoad: 0.70, hub: 'Talzubringer',
      tip: 'Bei Anfahrt via Oberterzen um 09:00 mit Wartezeiten rechnen.'
    },
    {
      code: 'B1', name: 'BergJet', sub: 'Tannenboden – Maschgenkamm', type: '8er-Gondelbahn',
      status: 'open', capacity: 2400, eleFrom: 1400, eleTo: 2020, lengthM: 3205,
      pedestrian: true, sled: 'Nur Kleinkinder',
      path: [[1114, 902], [1325, 314]], labelPos: [1211, 646], crowdPos: [1052, 858],
      baseLoad: 0.88, hub: 'Hauptachse',
      tip: 'Beliebteste Bahn am Berg. Alternative bei Stau: Chrüz (B2) → Stelli (B3) oder Prodalp-Express (C1).'
    },
    {
      code: 'B2', name: 'Chrüz', sub: 'Tannenboden – Chrüz', type: '4er-Sesselbahn',
      status: 'open', capacity: 2000, eleFrom: 1400, eleTo: 1600, lengthM: 940,
      pedestrian: true, sled: null,
      path: [[1150, 898], [1148, 668]], labelPos: [1149, 690], crowdPos: [1222, 868],
      baseLoad: 0.56, hub: 'Tannenboden',
      tip: 'Gute Alternative zum BergJet für den Einstieg ins Gebiet.'
    },
    {
      code: 'B3', name: 'Stelli', sub: 'Chrüz – Stelli', type: '4er-Sesselbahn',
      status: 'open', capacity: 1800, eleFrom: 1600, eleTo: 1940, lengthM: 1535,
      pedestrian: false, sled: null,
      path: [[1030, 675], [1452, 495]], labelPos: [1333, 545], crowdPos: [1032, 708],
      baseLoad: 0.52, hub: 'Mittelstation',
      tip: 'Meist deutlich kürzere Schlangen als beim BergJet.'
    },
    {
      code: 'B4', name: 'Arve', sub: 'Arve – Maschgenkamm', type: '4er-Sesselbahn',
      status: 'open', capacity: 2000, eleFrom: 1698, eleTo: 2020, lengthM: 969,
      pedestrian: false, sled: null,
      path: [[1152, 577], [1313, 314]], labelPos: [1234, 460], crowdPos: [1152, 550],
      baseLoad: 0.55, hub: 'Maschgenkamm',
      tip: 'Schnelle Wiederholungsbahn auf der Arve-Seite.'
    },
    {
      code: 'B5', name: 'Seeben', sub: 'Seeben – Stelli', type: '6er-Sesselbahn',
      status: 'open', capacity: 2400, eleFrom: 1622, eleTo: 1940, lengthM: 1120,
      pedestrian: false, sled: null,
      path: [[1698, 616], [1442, 540]], labelPos: [1526, 564], crowdPos: [1686, 586],
      baseLoad: 0.42, hub: 'Seeben',
      tip: 'Moderne 6er-Sesselbahn – Geheimtipp bei Andrang mit oft kurzen Wartezeiten.'
    },
    {
      code: 'B7', name: 'Leist', sub: 'Grueb – Leist', type: '6er-Sesselbahn',
      status: 'open', capacity: 2400, eleFrom: 1845, eleTo: 2222, lengthM: 1320,
      pedestrian: false, sled: null,
      path: [[1629, 344], [1394, 123]], labelPos: [1500, 223], crowdPos: [1645, 310],
      baseLoad: 0.74, hub: 'Gipfel',
      tip: 'Höchster Punkt (2222 m) – bei Sonnenschein um 10:30–14:00 beliebt.'
    },
    {
      code: 'B8', name: 'Panüöl', sub: 'Panüöl – Maschgenkamm', type: '6er-Sesselbahn',
      status: 'open', capacity: 2400, eleFrom: 1800, eleTo: 2020, lengthM: 924,
      pedestrian: true, sled: 'Nur Kleinkinder',
      path: [[856, 383], [1302, 304]], labelPos: [1082, 344], crowdPos: [845, 412],
      baseLoad: 0.48, hub: 'Panüöl',
      tip: 'Sonnige Südseite mit 6er-Sesselbahn, ruhiger als der BergJet.'
    },
    {
      code: 'B9', name: 'Plattis', sub: 'Panüöl – Plattis', type: 'Skilift',
      status: 'open', capacity: 900, eleFrom: 1800, eleTo: 1810, lengthM: 356,
      pedestrian: false, sled: null,
      path: [[884, 310], [744, 317]], labelPos: [825, 314], crowdPos: [894, 282],
      baseLoad: 0.30, hub: 'Panüöl',
      tip: 'Verbindungslift von Panüöl Richtung Plattis und Pisten 38/39/43a.'
    },
    {
      code: 'C1', name: 'Prodalp-Express', sub: 'Tannenheim – Prodalp', type: '12er-Gondelbahn',
      status: 'open', capacity: 2800, eleFrom: 1220, eleTo: 1576, lengthM: 1387,
      pedestrian: true, sled: 'Ja',
      path: [[228, 1003], [376, 777]], labelPos: [318, 868], crowdPos: [204, 968],
      baseLoad: 0.78, hub: 'Talzubringer',
      tip: 'Hohe Kapazität (12er-Gondel), trotz Morgen-Andrang meist flüssig. Ideal auch für Schlittler.'
    },
    {
      code: 'C2', name: 'Prodkamm', sub: 'Prodalp – Prodkamm', type: '8er-Sesselbahn',
      status: 'open', capacity: 3600, eleFrom: 1576, eleTo: 1939, lengthM: 1703,
      pedestrian: true, sled: null,
      path: [[386, 775], [906, 474]], labelPos: [620, 646], crowdPos: [364, 742],
      baseLoad: 0.80, hub: 'Hauptachse',
      tip: '8er-Sessel mit Sitzheizung und riesiger Kapazität – Schlange baut sich schnell ab.'
    },
    {
      code: 'C3', name: 'Twärchamm', sub: 'Chrüz – Twärchamm', type: '4er-Sesselbahn',
      status: 'open', capacity: 1600, eleFrom: 1600, eleTo: 1820, lengthM: 940,
      pedestrian: false, sled: null,
      path: [[1054, 622], [863, 567]], labelPos: [944, 591], crowdPos: [1062, 590],
      baseLoad: 0.35, hub: 'Chrüz / Prodkamm',
      tip: 'Verbindet die Chrüz-Seite Richtung Twärchamm & Prodalp – meist sehr ruhig.'
    },
    {
      code: 'D1', name: 'Tannenboden', sub: 'Übungslift Tannenboden', type: 'Skilift',
      status: 'open', capacity: 720, eleFrom: 1400, eleTo: 1460, lengthM: 320,
      pedestrian: false, sled: null,
      path: [[864, 954], [791, 866]], labelPos: [814, 900], crowdPos: [860, 982],
      baseLoad: 0.44, hub: 'Beginner',
      tip: 'Übungslift für Anfänger und Skischulen an der Piste 13.'
    },
    {
      code: 'D2', name: 'Schwammkopf', sub: 'Übungslift Tannenboden', type: 'Skilift',
      status: 'open', capacity: 750, eleFrom: 1400, eleTo: 1480, lengthM: 390,
      pedestrian: false, sled: null,
      path: [[956, 940], [872, 830]], labelPos: [916, 888], crowdPos: [978, 964],
      baseLoad: 0.38, hub: 'Beginner',
      tip: 'Ruhiger Übungslift an der blauen Piste 14.'
    },
    {
      code: 'D3', name: 'Madils', sub: 'Übungslift Alp Tannenboden', type: 'Skilift',
      status: 'open', capacity: 700, eleFrom: 1395, eleTo: 1470, lengthM: 310,
      pedestrian: false, sled: null,
      path: [[682, 898], [772, 864]], labelPos: [736, 878], crowdPos: [656, 872],
      baseLoad: 0.28, hub: 'Beginner',
      tip: 'Kaum Wartezeit, ideal für Kinder & Familien bei Madils (Piste 15).'
    },
    {
      code: 'D4', name: 'Mittenwald', sub: 'Skilift Mittenwald', type: 'Skilift',
      status: 'closed', capacity: 680, eleFrom: 1275, eleTo: 1360, lengthM: 280,
      pedestrian: false, sled: null,
      path: [[432, 976], [572, 880]], labelPos: [516, 920], crowdPos: [432, 948],
      baseLoad: 0.0, hub: 'Beginner',
      tip: 'Derzeit geschlossen – Beginner weichen auf Tannenboden (D1–D3) aus.'
    }
  ],

  // Alle wichtigen Pisten & Skirouten exakt gemäss offiziellem Pistenplan (2000 x 1281)
  pistes: [
    // Schwarz (schwierig)
    { id: '40', label: '40', name: 'Sächserpiste (Leist – Sächsmoor – Grueb)', level: 'black', status: 'open', lengthKm: 3.1, badge: [1586, 206], points: [[1394,123],[1442,146],[1586,206],[1675,260],[1701,309],[1748,402]] },
    { id: '41', label: '41', name: 'Vorderleistpiste (Leist – Grueb)', level: 'black', status: 'open', lengthKm: 2.1, badge: [1446, 213], points: [[1394,123],[1388,195],[1446,213],[1482,258],[1565,305],[1629,344]] },
    { id: '42', label: '42', name: 'Breitmantelpiste (Leist – Plattis)', level: 'black', status: 'open', lengthKm: 2.8, badge: [1068, 152], points: [[1394,123],[1255,152],[1068,152],[955,212],[744,317]] },
    { id: '9', label: '9', name: 'Prodkamm – Arve', level: 'black', status: 'open', lengthKm: 1.5, badge: [942, 495], points: [[906,474],[942,495],[1005,522],[1082,550],[1152,577]] },
    { id: '7b', label: '7b', name: 'Steilhang Prodkamm – Twärchamm', level: 'black', status: 'open', lengthKm: 0.9, badge: [918, 506], points: [[906,474],[918,506],[925,535],[886,581]] },

    // Rot (mittel)
    { id: '43', label: '43', name: 'Zigerfurgglenpiste (Leist – Panüöl)', level: 'red', status: 'open', lengthKm: 2.6, badge: [1092, 232], points: [[1436,162],[1320,218],[1092,232],[948,295],[856,383]] },
    { id: '39', label: '39', name: 'Plattispiste (Plattis – Panüöl)', level: 'red', status: 'open', lengthKm: 1.4, badge: [862, 344], points: [[744,317],[840,326],[862,344],[856,383]] },
    { id: '32', label: '32', name: 'Maschgenkamm – Panüöl Nord', level: 'red', status: 'open', lengthKm: 2.2, badge: [1125, 324], points: [[1302,304],[1205,314],[1125,324],[970,350],[856,383]] },
    { id: '30', label: '30', name: 'Panüölpiste (Maschgenkamm – Panüöl)', level: 'red', status: 'open', lengthKm: 2.6, badge: [1220, 340], points: [[1302,304],[1220,340],[1140,382],[990,392],[856,383]] },
    { id: '24', label: '24', name: 'Luggäpiste (Maschgenkamm – Arve)', level: 'red', status: 'open', lengthKm: 1.9, badge: [1242, 354], points: [[1302,304],[1242,354],[1240,390],[1295,444],[1230,520],[1152,577]] },
    { id: '23', label: '23', name: 'Stellipiste (Maschgenkamm – Stelli – Chrüz)', level: 'red', status: 'open', lengthKm: 2.5, badge: [1415, 535], points: [[1332,314],[1346,355],[1452,495],[1415,535],[1270,582],[1030,675]] },
    { id: '21', label: '21', name: 'Maschgenkamm – Grueb – Tritt – Seeben', level: 'red', status: 'open', lengthKm: 3.6, badge: [1680, 374], points: [[1325,314],[1498,336],[1583,337],[1680,374],[1755,445],[1743,492],[1698,616]] },
    { id: '22', label: '22', name: 'Seebenpiste (Stelli – Seeben)', level: 'red', status: 'open', lengthKm: 1.8, badge: [1578, 594], points: [[1442,540],[1520,578],[1578,594],[1698,616]] },
    { id: '20-rot', label: '20', name: 'Maschgenkamm – Arve – Chrüz', level: 'red', status: 'open', lengthKm: 2.9, badge: [1365, 381], points: [[1332,314],[1380,319],[1365,381],[1315,478],[1172,595],[1097,626],[1030,675]] },
    { id: '20a', label: '20a', name: 'Arve-Abfahrt', level: 'red', status: 'open', lengthKm: 1.4, badge: [1273, 513], points: [[1315,478],[1273,513],[1215,552],[1152,577]] },
    { id: '1', label: '1', name: 'Spigapiste (Prodkamm – Spigen – Prodalp)', level: 'red', status: 'open', lengthKm: 3.4, badge: [459, 601], points: [[906,474],[700,485],[535,555],[459,601],[395,695],[376,777]] },
    { id: '1a', label: '1a', name: 'Talabfahrt Cafrida (Prodalp – Tannenheim)', level: 'red', status: 'open', lengthKm: 2.4, badge: [221, 871], points: [[376,777],[282,812],[221,871],[184,945],[228,1003]] },
    { id: '2', label: '2', name: 'Prodkamm – Prodalp Hauptpiste', level: 'red', status: 'open', lengthKm: 2.7, badge: [484, 696], points: [[906,474],[843,480],[643,568],[484,696],[376,777]] },
    { id: '3', label: '3', name: 'Talabfahrt Tannenheim', level: 'red', status: 'open', lengthKm: 2.6, badge: [320, 821], points: [[376,777],[320,821],[295,890],[320,962],[228,1003]] },
    { id: '4', label: '4', name: 'Edypiste (Prodkamm – Prodalp)', level: 'red', status: 'open', lengthKm: 2.3, badge: [774, 524], points: [[906,474],[774,524],[720,634],[540,715],[376,777]] },
    { id: '5', label: '5', name: 'Prodalp-Piste Süd', level: 'red', status: 'open', lengthKm: 2.1, badge: [670, 676], points: [[820,548],[745,620],[670,676],[510,738],[376,777]] },
    { id: '6', label: '6', name: 'Twärchamm – Prodalp Nord', level: 'red', status: 'open', lengthKm: 1.9, badge: [838, 602], points: [[863,567],[838,602],[760,655],[618,718],[376,777]] },
    { id: '7', label: '7', name: 'Twärchammpiste (Prodkamm – Chrüz)', level: 'red', status: 'open', lengthKm: 1.9, badge: [949, 632], points: [[906,474],[903,514],[886,581],[949,632],[1054,622]] },
    { id: '8', label: '8', name: 'Twärchamm-Abfahrt', level: 'red', status: 'open', lengthKm: 2.0, badge: [618, 718], points: [[863,567],[829,638],[618,718],[460,752],[376,777]] },
    { id: '26', label: '26', name: 'Waldpiste Chrüz – Tannenboden', level: 'red', status: 'open', lengthKm: 1.7, badge: [1017, 795], points: [[1030,675],[1080,718],[1017,795],[1095,860],[1114,902]] },

    // Blau (leicht)
    { id: '20-blau', label: '20', name: 'Chrüzpiste – Tannenboden', level: 'blue', status: 'open', lengthKm: 2.0, badge: [1224, 818], points: [[1030,675],[1117,718],[1185,768],[1224,818],[1150,898]] },
    { id: '23a', label: '23a', name: 'Stelli – Chrüz (leicht)', level: 'blue', status: 'open', lengthKm: 1.5, badge: [1181, 628], points: [[1333,545],[1181,628],[1030,675]] },
    { id: '25', label: '25', name: 'Stellital – Tannenboden', level: 'blue', status: 'open', lengthKm: 2.8, badge: [1332, 642], points: [[1415,535],[1360,595],[1332,642],[1285,738],[1224,818],[1150,898]] },
    { id: '10', label: '10', name: 'Mittenwaldpiste', level: 'blue', status: 'open', lengthKm: 1.1, badge: [486, 916], points: [[572,880],[558,906],[486,916],[432,976]] },
    { id: '13', label: '13', name: 'Tannenbodenpiste', level: 'blue', status: 'open', lengthKm: 0.9, badge: [854, 896], points: [[791,866],[854,896],[825,938],[864,954]] },
    { id: '14', label: '14', name: 'Schwammkopf', level: 'blue', status: 'open', lengthKm: 0.8, badge: [866, 868], points: [[872,830],[866,868],[916,918],[956,940]] },
    { id: '15', label: '15', name: 'Madils – Alp Tannenboden', level: 'blue', status: 'open', lengthKm: 1.1, badge: [618, 890], points: [[772,864],[745,862],[618,890],[682,898]] },

    // Gelb (Abfahrtsrouten / Freeride)
    { id: '27', label: '27', name: 'Abfahrtsroute Grueb – Seeben', level: 'yellow', status: 'open', lengthKm: 2.2, badge: [1560, 370], points: [[1629,344],[1560,370],[1585,438],[1601,494],[1698,616]], note: 'Nicht präparierte gelbe Skiroute – für geübte Skifahrer.' },
    { id: '50', label: '50', name: 'Terza-Abfahrtsroute (Seeben – Oberterzen)', level: 'yellow', status: 'open', lengthKm: 6.0, badge: [1812, 984], points: [[1698,616],[1835,642],[1924,702],[1878,865],[1812,984],[1845,1084]], note: 'Nicht präpariert und nicht kontrolliert – nur für sehr gute Fahrer. Abfahrtslänge 6 km, Zeit ca. 30 bis 60 Min.' }
  ],

  // Restaurants & Hütten exakt auf dem offiziellen Pistenplan (2000 x 1281)
  restaurants: [
    { id: 'r-maschgenkamm', mapNo: '5', name: 'Panoramarestaurant Maschgenkamm', ele: 2020, x: 1315, y: 301, status: 'open', tag: 'Aussicht & Terrasse', note: 'Weitblick auf die Churfirsten, direkt bei der Bergstation BergJet (B1).' },
    { id: 'r-maschgenluecke', mapNo: '', name: 'Bergrestaurant Maschgenlücke', ele: 1955, x: 1192, y: 382, status: 'open', tag: 'Berghütte', note: 'Gemütliche Einkehr zwischen Maschgenkamm und Panüöl.' },
    { id: 'r-prodkamm', mapNo: '7', name: 'Berggasthaus Prodkamm', ele: 1939, x: 980, y: 468, status: 'open', tag: 'Regional', note: 'Direkt bei der 8er-Sesselbahn Prodkamm (C2). Sonnenterrasse & Bergküche.' },
    { id: 'r-grueb', mapNo: '1', name: 'Gruebhütte', ele: 1845, x: 1639, y: 344, status: 'open', tag: 'Urchig & Feinschmecker', note: 'Beliebte Hütte direkt bei der Talstation Leist (B7) am Übergang Richtung Seeben.' },
    { id: 'r-panueoel', mapNo: '4', name: 'Alprestaurant Panüöl', ele: 1800, x: 894, y: 388, status: 'open', tag: 'Käseschnitte & Fondue', note: 'Idyllische Sonnenterrasse mit Blick auf den Spitzmeilen, bei der Talstation B8.' },
    { id: 'r-seebenalp', mapNo: '', name: 'Restaurant Seebenalp', ele: 1622, x: 1740, y: 622, status: 'open', tag: 'See & Panorama', note: 'Ruhige Lage direkt bei den Seebenalp-Seen und der 6er-Sesselbahn Seeben (B5).' },
    { id: 'r-chruez', mapNo: '2', name: 'Bergrestaurant Chrüz', ele: 1600, x: 1089, y: 668, status: 'open', tag: 'Grill & Regional', note: 'Tipp: Chrüz-Spiess vom Grill & Flumser Härdöpfelriebel direkt bei B2/B3.' },
    { id: 'r-prodalp', mapNo: '3', name: 'Bergrestaurant Prodalp & FahrBar', ele: 1576, x: 434, y: 772, status: 'open', tag: 'Selbstbedienung & Bar', note: 'Zentraler Treffpunkt mit grosser Terrasse und Après-Ski-Bar bei C1/C2.' },
    { id: 'r-alp-tannenboden', mapNo: '11', name: 'Alp Tannenboden', ele: 1400, x: 722, y: 932, status: 'open', tag: 'Familien & Beginner', note: 'Direkt beim Übungslift Madils (D3) und den blauen Übungspisten.' },
    { id: 'r-colors', mapNo: '6', name: 'COLORS Restaurant & Bar', ele: 1400, x: 1104, y: 905, status: 'open', tag: 'Modern & Bar', note: 'Am Tannenboden direkt bei der Talstation BergJet (B1).' },
    { id: 'r-sennastube', mapNo: '8', name: 'Restaurant Sennästube', ele: 1400, x: 1164, y: 882, status: 'open', tag: 'Schweizer Küche', note: 'Direkt bei den Talstationen Tannenboden (B2) und der blauen Piste 20.' },
    { id: 'r-cresta', mapNo: '9', name: 'Cresta Fondue & Raclette', ele: 1400, x: 1166, y: 916, status: 'open', tag: 'Fondue Pop-up', note: 'Fondue & Raclette à discrétion mit regionalem Käse am Tannenboden.' },
    { id: 'r-molseralp', mapNo: '16', name: 'Tannenheim / Restaurant Molseralp', ele: 1220, x: 258, y: 1018, status: 'open', tag: 'Tannenheim', note: 'Einkehr nahe der Talstation Prodalp-Express (C1) in Tannenheim.' },
    { id: 'r-spitzmeilen', mapNo: '19', name: 'Spitzmeilenhütte SAC', ele: 2087, x: 284, y: 217, status: 'open', tag: 'SAC-Hütte', note: 'Alpiner Ausblick am Fuss des Spitzmeilen (Winterwander-/Skitourenziel).' }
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

  // Wetter-Stationen für Live-API (Open-Meteo) — Höhen & Referenzen abgestimmt auf den Pistenplan
  weatherStations: [
    { id: 'berg', landmarkId: 'maschgenkamm', name: 'Maschgenkamm', ele: '2020 m', lat: 47.0697, lon: 9.2536, snowCm: 80 },
    { id: 'mitte', landmarkId: 'prodalp', name: 'Prodalp', ele: '1576 m', lat: 47.0804, lon: 9.2896, snowCm: 62 },
    { id: 'tal', landmarkId: 'tannenboden', name: 'Tannenboden', ele: '1400 m', lat: 47.0921, lon: 9.2805, snowCm: 45 }
  ],

  // Offizielle Live-Webcams auf flumserberg.ch (mit Pistenplan-Referenz)
  webcams: [
    { name: 'Maschgenkamm', ele: '2020 m', landmarkId: 'maschgenkamm', note: 'Blick auf BergJet (B1) & Panoramapisten', url: 'https://www.flumserberg.ch/webcam' },
    { name: 'Prodkamm', ele: '1939 m', landmarkId: 'prodkamm', note: 'Bergstation 8er-Sesselbahn (C2)', url: 'https://www.flumserberg.ch/webcam' },
    { name: 'Leist', ele: '2222 m', landmarkId: 'leist', note: 'Höchster Punkt (B7) & Schwarze Pisten 40–42', url: 'https://www.flumserberg.ch/webcam' },
    { name: 'Prodalp', ele: '1576 m', landmarkId: 'prodalp', note: 'Mittelstation C1 & Wartebereich C2', url: 'https://www.flumserberg.ch/webcam' },
    { name: 'Stelli', ele: '1940 m', landmarkId: 'stelli', note: 'Übersicht B3 Stelli, B5 Seeben & Abfahrten', url: 'https://www.flumserberg.ch/webcam' },
    { name: 'Übungsland Tannenboden', ele: '1400 m', landmarkId: 'tannenboden', note: 'Talstation & Anfängerbereich D1–D3', url: 'https://www.flumserberg.ch/webcam' }
  ]
};
