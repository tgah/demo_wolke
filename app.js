const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const state = {
  view: 'home',
  orderStep: 0,
  orderTimer: null,
  voiceStep: 0,
  voiceTimer: null,
  activeCampaign: false,
  campaignProgress: 0,
  dismissedCases: new Set(),
  intelMode: 'clear',
};

const VIEW_META = {
  home: ['Plattform', 'Übersicht'],
  bestellungen: ['Bestellungen', 'Übersicht'],
  whatsapp: ['Bestellungen', 'WhatsApp'],
  email: ['Bestellungen', 'E-Mail'],
  phone: ['Bestellungen', 'Telefon'],
  vertrieb: ['Kunden & Vertrieb', 'Übersicht'],
  customer: ['Kunden & Vertrieb', 'Kundenprofil'],
  opportunities: ['Kunden & Vertrieb', 'Verkaufschancen'],
  actions: ['Kunden & Vertrieb', 'Vertriebsaktionen'],
  decisions: ['Geschäftsführung', 'Offene Entscheidungen'],
  history: ['Geschäftsführung', 'Entscheidungshistorie'],
  'kunden-tour': ['Lieferung & Vorgänge', 'Kunden an der Tour'],
};

const ORDER_DATA = {
  whatsapp: {
    label: 'WhatsApp',
    eyebrow: 'BESTELLUNGEN / WHATSAPP · DEMO',
    title: 'WhatsApp-Bestellung vorbereiten.',
    lead: 'Wolke liest die Nachricht, ordnet Kunde, Artikel, Menge und Gebinde zu und bereitet den Auftrag zur Prüfung vor. Unklare Positionen bleiben sichtbar.',
    customer: 'Restaurant Milano',
    id: 'K-00418',
    order: 'WO-10482',
    source: 'whatsapp',
    rows: [
      ['Tomaten Kiste 6 kg', 'G-2081 · 2 Kisten'],
      ['Mozzarella 1 kg', 'M-1440 · 4 Stück'],
      ['Kalamata-Oliven 5 kg', 'O-2301 · 1 Eimer'],
    ],
  },
  email: {
    label: 'E-Mail',
    eyebrow: 'BESTELLUNGEN / E-MAIL · DEMO',
    title: 'E-Mail-Bestellung vorbereiten.',
    lead: 'Wolke liest Freitext und Packungsgrößen, gleicht sie mit Artikelstamm und Bestellhistorie ab und bereitet den Auftrag zur Prüfung vor.',
    customer: 'Bistro Sora',
    id: 'K-00947',
    order: 'WO-10483',
    source: 'email',
    rows: [
      ['Jasminreis 5 kg', 'R-3301 · 12 Säcke'],
      ['Kokosmilch 1 L (12er)', 'K-1872 · 6 Kartons'],
      ['Tofu fest 500 g (12er)', 'F-4407 · 2 Kartons'],
    ],
  }
};

const OPPORTUNITIES = [
  {
    id: 'opp-assortment', type: 'SORTIMENT', title: '6 plausible Sortimentslücken bei Asia Markt Berlin',
    text: 'Ähnliche Kunden kaufen mehrere Artikel regelmäßig, die bei diesem Kunden bisher fehlen.',
    chips: ['Kunde 10231', '6 Artikel', 'Vertrieb'],
    detail: {
      eyebrow: 'VERKAUFSCHANCE · BEISPIEL', title: 'Welche Artikel fehlen bei Kunden, die sonst ähnlich einkaufen?',
      recognized: 'Asia Markt Berlin kauft 31 relevante Artikel aus einem vergleichbaren Sortiment. Eine Peer-Gruppe mit ähnlichem Einkaufsprofil kauft im Median 43.',
      evidence: [
        ['Fischsauce 700 ml', '8 / 10 Peers', 'Kunde kauft nicht'],
        ['Kokosmilch Premium', '7 / 10 Peers', 'Kunde kauft nicht'],
        ['Instantnudeln Brand X', '7 / 10 Peers', 'Kunde kauft nicht'],
      ],
      question: 'Sind diese Lücken echte Verkaufschancen oder gibt es einen guten geschäftlichen Grund, warum der Kunde sie nicht kauft?',
      decision: ['Beim Kunden prüfen', 'Nicht relevant'],
      discovery: ['Wie erkennen Ihre Vertriebler das heute?', 'Zeigt Qlik solche Lücken automatisch oder nur auf Anfrage?', 'Was müsste Wolke zeigen, damit ein Vertriebler die Empfehlung ernst nimmt?', 'Wie würden Sie messen, ob die Empfehlung gut war?']
    }
  },
  {
    id: 'opp-regular', type: 'BESTELLMUSTER', title: '3 Stammartikel fehlen seit zwei Bestellungen',
    text: 'Bestellfrequenz und Gesamtvolumen sind stabil. Das spricht eher für eine Sortimentsveränderung als für allgemeinen Kundenverlust.',
    chips: ['Kunde 11807', '3 Artikel', 'prüfen'],
    detail: {
      eyebrow: 'VERKAUFSCHANCE · BEISPIEL', title: 'Fehlt etwas, das der Kunde normalerweise regelmäßig nimmt?',
      recognized: 'Drei Artikel fehlen zum zweiten Mal in Folge, obwohl der Kunde weiterhin mit normaler Frequenz bestellt.',
      evidence: [
        ['Jasminreis 20 kg', 'wöchentlich', '2 Bestellungen fehlt'],
        ['Sweet Chili Sauce', '14-tägig', '2 Bestellungen fehlt'],
        ['Thai Basilikum Paste', '14-tägig', '2 Bestellungen fehlt'],
      ],
      question: 'Hat sich der Bedarf geändert, kauft der Kunde woanders oder wurde schlicht vergessen?',
      decision: ['Beim nächsten Kontakt ansprechen', 'Nicht relevant'],
      discovery: ['Merkt heute jemand systematisch, wenn Stammartikel verschwinden?', 'Wie häufig entstehen Nachbestellungen oder Zusatzfahrten?', 'Möchten Sie solche Hinweise pro Auftrag oder gesammelt für Vertrieb?']
    }
  },
  {
    id: 'opp-change', type: 'KUNDENENTWICKLUNG', title: 'Kategorie Getränke +14 %, Snacks −19 %',
    text: 'Der Gesamtumsatz wirkt stabil. Innerhalb des Kunden verschiebt sich das Geschäft jedoch deutlich.',
    chips: ['Kunde 10902', '90 Tage', 'Trend'],
    detail: {
      eyebrow: 'VERKAUFSCHANCE · BEISPIEL', title: 'Ist der Kunde wirklich schwächer oder verändert sich nur ein Teil des Geschäfts?',
      recognized: 'Der Gesamtumsatz ist nahezu unverändert, aber zwei Warengruppen entwickeln sich in entgegengesetzte Richtungen.',
      evidence: [['Getränke', '+14 %', 'steigend'], ['Snacks', '−19 %', 'fallend'], ['Bestellfrequenz', '+1 %', 'stabil']],
      question: 'Ist der Rückgang bei Snacks ein echter Bedarfsverlust, ein Sortimentsproblem oder eine Preis-/Verfügbarkeitsfrage?',
      decision: ['Ursache prüfen', 'Beobachten'],
      discovery: ['Wie würden Sie diese Verschiebung heute finden?', 'Wann wäre die Information früh genug, damit Vertrieb handeln kann?', 'Welche Ursachen müssten Wolke ausschließen, bevor der Hinweis glaubwürdig ist?']
    }
  },
  {
    id: 'opp-offer', type: 'ANGEBOT', title: 'Angebot 4481 seit 12 Tagen offen',
    text: 'Das Angebot liegt deutlich länger als vergleichbare Angebote ohne Rückmeldung.',
    chips: ['€ 8.400', '12 Tage', 'offen'],
    detail: {
      eyebrow: 'VERKAUFSCHANCE · BEISPIEL', title: 'Welche offenen Angebote verdienen zuerst Aufmerksamkeit?',
      recognized: 'Angebot 4481 ist seit 12 Tagen offen. Vergleichbare Angebote dieses Kundentyps werden normalerweise innerhalb von 5–8 Tagen entschieden.',
      evidence: [['Angebot 4481', '€ 8.400', '12 Tage offen'], ['Vergleichsgruppe', 'Median', '6 Tage'], ['Kunde', 'frühere Angebote', '3 / 4 angenommen']],
      question: 'Ist Nachfassen wirtschaftlich sinnvoll oder gibt es bereits Kontext, den Wolke nicht kennt?',
      decision: ['Nachfassen', 'Nicht relevant'],
      discovery: ['Wie werden Angebote heute nachgehalten?', 'Sehen Vertriebler, welche Angebote statistisch besonders erfolgversprechend sind?', 'Ist das überhaupt ein relevanter Engpass bei Ihnen?']
    }
  }
];

const INTELLIGENCE_CASES = {
  margin: {
    type: 'PREIS & MARGE', title: 'Realisierte Marge driftet bei ähnlichem Geschäft auseinander',
    metric: '−2,8 PP', submetric: 'bei 14 ähnlichen Kunden',
    text: 'Bei vergleichbaren Mengen und Kundentypen entwickelt sich die realisierte Marge für dieselbe Artikelgruppe auffällig unterschiedlich.',
    tag: 'Beispiel ansehen', mode: 'example',
    recognized: 'Bei 14 Kunden derselben Gruppe sinkt die realisierte Marge auf Artikelgruppe X, obwohl Umsatz und Bestellmenge relativ stabil bleiben.',
    evidence: [['Kundengruppe A', 'Marge 90 Tage', '−2,8 PP'], ['Kundengruppe B', 'Marge 90 Tage', '−0,4 PP'], ['Mengenentwicklung', 'vergleichbar', '±3 %']],
    question: 'Kommt die Veränderung aus Einkauf, Rabatt, Preisvereinbarung oder Produktmix?',
    discovery: ['Wie sehen Sie heute, wenn sich Marge innerhalb eines Kunden oder Artikels verändert?', 'Bekommen Sie die Ursache automatisch dazu?', 'Muss jemand dafür mehrere Qlik-Ansichten verbinden?', 'Welche Abweichung wäre groß genug, dass Sie handeln würden?', 'Wer entscheidet anschließend: Vertrieb, Einkauf oder Geschäftsführung?']
  },
  stock: {
    type: 'BESTAND & KAPITAL', title: 'Bestand von Brand X wächst schneller als der Absatz',
    metric: '+31 % Bestand', submetric: 'Absatz nur +4 %',
    text: 'Ein Teil des Sortiments bindet zunehmend Kapital. Management kann entscheiden, ob Einkauf reduziert oder Vertrieb aktiviert wird.',
    tag: 'Beispiel ansehen', mode: 'example management',
    recognized: 'Der Bestand von Brand X ist in acht Wochen deutlich gestiegen, während der Absatz nicht entsprechend mitgewachsen ist.',
    evidence: [['Brand X', 'Bestandswert', '+31 %'], ['Absatz 8 Wochen', 'Menge', '+4 %'], ['Reichweite', 'heute', '12,6 Wochen']],
    question: 'Soll weniger eingekauft werden, soll Vertrieb aktiv verkaufen oder ist der Bestand strategisch gewollt?',
    discovery: ['Wie erkennen Sie langsame Bestandsentwicklung heute?', 'Ist Kapitalbindung, Lagerplatz oder Abschreibungsrisiko für Sie die wichtigere Kennzahl?', 'Wann würden Sie aktiv verkaufen statt nur weniger nachzubestellen?', 'Soll Wolke nach Ihrer Entscheidung automatisch passende Kunden an die Vertriebler verteilen?'],
    canLaunch: true
  },
  assortment: {
    type: 'KUNDEN & SORTIMENT', title: 'Welche Artikel fehlen bei ähnlich einkaufenden Kunden?',
    metric: '6 Lücken', submetric: 'bei Kunde 10231',
    text: 'Wolke sucht keine beliebigen Cross-Sells, sondern Unterschiede zwischen wirtschaftlich vergleichbaren Kundenprofilen.',
    tag: 'Beispiel ansehen', mode: 'example',
    recognized: 'Mehrere Kunden haben ähnliche Einkaufsprofile, aber einzelne Artikelgruppen sind bei bestimmten Accounts systematisch unterrepräsentiert.',
    evidence: [['Peer-Gruppe', '18 Kunden', 'ähnliches Profil'], ['Kunde 10231', '31 relevante Artikel', '6 Lücken'], ['Kunde 11980', '28 relevante Artikel', '4 Lücken']],
    question: 'Welche Unterschiede sind echte Verkaufschancen und welche sind bewusst oder strukturell?',
    discovery: ['Wie erkennen Ihre Vertriebler das heute?', 'Welche Kundensegmentierung wäre für Sie fachlich sinnvoll?', 'Wie viele gute Hinweise pro Vertriebler und Woche wären hilfreich statt störend?']
  },
  customerChange: {
    type: 'KUNDENENTWICKLUNG', title: 'Umsatz −8 %. Aber ist der Kunde wirklich schwächer geworden?',
    metric: '−8 % Umsatz', submetric: 'Kategorie Y −27 %',
    text: 'Wolke zerlegt die Veränderung in Frequenz, Kategorien, Verfügbarkeit und Produktmix, bevor daraus eine Vertriebsaktion wird.',
    tag: 'Beispiel ansehen', mode: 'example',
    recognized: 'Der Umsatz eines Kunden fällt, während Bestellfrequenz und Gesamtmenge fast stabil bleiben. Der Rückgang konzentriert sich auf eine Warengruppe.',
    evidence: [['Umsatz', '90 Tage', '−8 %'], ['Bestellfrequenz', '90 Tage', '−1 %'], ['Kategorie Y', '90 Tage', '−27 %']],
    question: 'Ist das ein Kundenproblem, ein Sortimentsproblem, Preis oder Verfügbarkeit?',
    discovery: ['Wie würden Sie das heute finden?', 'Zeigt Qlik Ihnen nur den Rückgang oder auch automatisch die relevante Ursache?', 'Wann wäre diese Information früh genug, um zu handeln?']
  },
  demand: {
    type: 'NACHFRAGE & EINKAUF', title: 'Was könnte vor dem nächsten Wareneingang knapp werden?',
    metric: 'Knapp vor Wareneingang?', submetric: 'Bestand + PO + Lieferzeit',
    text: 'Nachfrage, Bestand, offene Bestellungen und reale Lieferzeiten müssen gemeinsam betrachtet werden.',
    tag: 'Hypothese besprechen', mode: 'hypothesis',
    recognized: 'Hypothese: Wolke könnte Artikel markieren, deren erwarteter Bedarf den verfügbaren Bestand vor dem nächsten realistischen Wareneingang übersteigt.',
    evidence: [['Benötigt', 'Verkäufe', '18–24 Monate'], ['Benötigt', 'Bestand / offene PO', 'historisch'], ['Benötigt', 'Lieferzeiten', 'real statt Stammdatum']],
    question: 'Wo entstehen heute Überraschungen, obwohl die Daten grundsätzlich vorhanden sind?',
    discovery: ['Wie planen Sie Nachfrage heute?', 'Welche Daten liegen dafür bereits in Qlik?', 'Sind Fehlbestände oder Überbestand wirtschaftlich das größere Problem?', 'Wie weit im Voraus wäre eine Warnung tatsächlich handlungsrelevant?']
  },
  priceResponse: {
    type: 'PREISREAKTION', title: 'Wie reagierten ähnliche Kunden auf vergangene Preisänderungen?',
    metric: 'Preis ↗ · Menge?', submetric: 'historische Reaktion',
    text: 'Nicht als „optimaler KI-Preis“, sondern als historische Evidenz für die nächste Preisentscheidung.',
    tag: 'Hypothese besprechen', mode: 'hypothesis',
    recognized: 'Hypothese: Historische Preisänderungen können zeigen, bei welchen Kundentypen Mengen stabil blieben und wo deutliche Reaktionen folgten.',
    evidence: [['Benötigt', 'historische VK', 'pro Kunden/SKU'], ['Kontrolle', 'Verfügbarkeit', 'Stockouts ausschließen'], ['Kontrolle', 'Saison / Promotion', 'berücksichtigen']],
    question: 'Wäre historische Preisreaktion für Ihre nächste Preisentscheidung nützlich genug, um sie systematisch aufzubauen?',
    discovery: ['Wenn Sie Preise erhöhen, sehen Sie später systematisch, wo die Menge reagiert hat?', 'Welche Faktoren müssten berücksichtigt werden, damit Sie der Analyse vertrauen?', 'Würden Sie eine solche Analyse eher pro Kunde, Segment oder Artikelgruppe nutzen?']
  },
  newBrand: {
    type: 'NEUE MARKE / PRODUKT', title: 'Welche bestehenden Kunden sollten eine neue Marke zuerst sehen?',
    metric: '27 passende Kunden?', submetric: 'für die erste Vertriebswelle',
    text: 'Kundenähnlichkeit, verwandte Kategorien und vergangene Produkteinführungen können die erste Vertriebswelle priorisieren.',
    tag: 'Hypothese besprechen', mode: 'hypothesis',
    recognized: 'Hypothese: Für eine neue Marke kann Wolke bestehende Accounts priorisieren, deren Einkaufsmuster zu ähnlichen Produkten und Preispositionen passen.',
    evidence: [['Signal', 'ähnliche Kategorien', 'Kaufhistorie'], ['Signal', 'vergleichbare Marken', 'Kaufhistorie'], ['Lernen', 'frühere Launches', 'Annahme / Ablehnung']],
    question: 'Wie wählen Ihre Vertriebler heute die ersten Kunden für einen neuen Artikel oder eine neue Marke aus?',
    discovery: ['Ist das zentral gesteuert oder entscheidet jeder Vertriebler selbst?', 'Wäre eine priorisierte Kundenliste mit Begründung wertvoll?', 'Wie würden Sie einen erfolgreichen Produktlaunch messen?', 'Soll eine Managemententscheidung daraus direkt Vertriebsaktionen erzeugen?']
  },
  offerFollow: {
    type: 'ANGEBOTE', title: 'Welche offenen Angebote verdienen zuerst Aufmerksamkeit?',
    metric: '12 Tage offen', submetric: 'Angebot · € 8.400',
    text: 'Angebotsalter, Kundentyp und historische Konversion können helfen, Follow-up zu priorisieren.',
    tag: 'Hypothese besprechen', mode: 'hypothesis',
    recognized: 'Hypothese: Nicht jedes offene Angebot ist gleich wertvoll. Wolke könnte Fälle priorisieren, bei denen Timing, Kunde und Historie für Nachfassen sprechen.',
    evidence: [['Benötigt', 'Angebote', 'Status + Datum'], ['Benötigt', 'Kundenhistorie', 'Annahme / Ablehnung'], ['Optional', 'Gründe', 'wenn erfasst']],
    question: 'Ist Angebot-Nachverfolgung überhaupt ein Engpass oder bereits sauber gelöst?',
    discovery: ['Wie viele Angebote laufen parallel?', 'Wie wird heute nachgehalten?', 'Wissen Sie, welche Arten von Angeboten bei welchen Kunden normalerweise konvertieren?']
  },
  top3: {
    type: 'VERTRIEB', title: 'Welche drei Kunden verdienen heute Aufmerksamkeit und warum?',
    metric: '3 Kunden', submetric: 'mit wirtschaftlichem Grund',
    text: 'Eine komprimierte Priorisierung aus mehreren Signalen, nicht ein weiterer KPI-Feed.',
    tag: 'Hypothese besprechen', mode: 'hypothesis',
    recognized: 'Hypothese: Jeder Vertriebler erhält nur wenige wirtschaftlich begründete Fälle, statt selbst mehrere Dashboards und Listen zu durchsuchen.',
    evidence: [['Basis', 'Sortiment', 'Lücken / Veränderungen'], ['Basis', 'Angebote', 'offene Chancen'], ['Basis', 'Management', 'freigegebene Aktionen']],
    question: 'Wäre diese Priorisierung hilfreich oder würde sie von Ihren Vertrieblern als Einmischung empfunden?',
    discovery: ['Wer sollte die Kriterien bestimmen?', 'Wie viele Fälle pro Woche wären realistisch?', 'Soll Wolke Chancen selbst finden und zusätzlich Managementaktionen verteilen?', 'Wie messen wir, ob die Priorisierung besser ist als heute?']
  }
};

const HISTORY = [
  {date:'12.10.', case:'Brand X Bestand', decision:'Vertriebsaktion für 4 Wochen', owner:'Geschäftsführung', result:'+€18k Umsatz · Bestand −14 %', status:'abgeschlossen'},
  {date:'08.10.', case:'Kunde 10231 · Preis', decision:'Preis beibehalten', owner:'K', result:'Menge stabil · Marge planmäßig', status:'abgeschlossen'},
  {date:'01.10.', case:'Artikelgruppe Y', decision:'Einkauf reduzieren', owner:'Einkauf', result:'Bestand −11 %', status:'abgeschlossen'},
  {date:'24.09.', case:'Sortiment Kunde 884', decision:'3 Artikel anbieten', owner:'Vertrieb', result:'2 Artikel aufgenommen', status:'abgeschlossen'},
];

function pageHeader(eyebrow, title, explainer, right='') {
  return `<section class="page-head"><div><h1 class="page-title">${title}</h1><p class="page-explainer">${explainer}</p></div>${right}</section>`;
}

function lineChart({labels, series, yLabel=''}) {
  const w=560,h=210,padL=42,padR=16,padT=18,padB=34;
  const all=series.flatMap(x=>x.values); const min=Math.min(...all), max=Math.max(...all); const span=(max-min)||1;
  const x=i=>padL+i*((w-padL-padR)/(labels.length-1));
  const y=v=>padT+(max-v)/span*(h-padT-padB);
  const grid=[0,.5,1].map(t=>{const yy=padT+t*(h-padT-padB);return `<line x1="${padL}" y1="${yy}" x2="${w-padR}" y2="${yy}" class="chart-grid"/>`;}).join('');
  const lines=series.map(sr=>{const pts=sr.values.map((v,i)=>`${x(i)},${y(v)}`).join(' ');return `<polyline points="${pts}" fill="none" stroke="${sr.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${sr.values.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="#fff" stroke="${sr.color}" stroke-width="2"/>`).join('')}`}).join('');
  const xlabels=labels.map((l,i)=>`<text x="${x(i)}" y="${h-9}" text-anchor="middle" class="chart-axis">${l}</text>`).join('');
  const legend=series.map((sr,i)=>`<span><i style="background:${sr.color}"></i>${sr.name}</span>`).join('');
  return `<div class="chart-box"><div class="chart-legend">${legend}${yLabel?`<em>${yLabel}</em>`:''}</div><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Entwicklung im Zeitverlauf">${grid}${lines}${xlabels}</svg></div>`;
}

function barChart({items, suffix=''}){
  const max=Math.max(...items.map(x=>Math.abs(x.value)),1);
  return `<div class="bar-chart">${items.map(it=>`<div class="bar-row"><span>${it.label}</span><div class="bar-track"><i style="width:${Math.max(5,Math.abs(it.value)/max*100)}%;background:${it.color}"></i></div><b class="${it.value<0?'down':'up'}">${it.value>0?'+':''}${it.value}${suffix}</b></div>`).join('')}</div>`;
}

const INTEL_CHARTS = {
  margin: ()=>lineChart({labels:['Mai','Jun','Jul','Aug','Sep','Okt'],series:[{name:'Kundengruppe A',values:[20.2,19.8,19.1,18.7,18.0,17.4],color:'#D95D4E'},{name:'Kundengruppe B',values:[20.1,20.0,19.9,19.8,19.8,19.7],color:'#0B8F88'}],yLabel:'Realisierte Marge · Index/Beispiel'}),
  stock: ()=>lineChart({labels:['KW 35','37','39','41','43','45'],series:[{name:'Bestandswert',values:[100,106,114,120,125,131],color:'#D9A33D'},{name:'Absatz',values:[100,101,102,103,103,104],color:'#0B8F88'}],yLabel:'Index · Start = 100'}),
  customerChange: ()=>barChart({items:[{label:'Gesamtumsatz',value:-8,color:'#607983'},{label:'Bestellfrequenz',value:-1,color:'#0B8F88'},{label:'Kategorie Y',value:-27,color:'#D95D4E'}],suffix:' %'}),
  priceResponse: ()=>lineChart({labels:['vorher','W1','W2','W3','W4'],series:[{name:'Segment A · Menge',values:[100,99,101,98,100],color:'#0B8F88'},{name:'Segment B · Menge',values:[100,94,91,89,88],color:'#D95D4E'}],yLabel:'Hypothese · Mengenindex'}),
};

const VOICE_TURNS=[
  {who:'Kunde',text:'Hallo, ich brauche wie letzte Woche Getränke und Reis.',speaker:'Kunde spricht · Auftrag aufnehmen'},
  {who:'Wolke',text:'Gerne. Sie hatten zuletzt Mango-Nektar und Jasminreis. Welche Mengen möchten Sie?',speaker:'Wolke spricht · Kundenkontext'},
  {who:'Kunde',text:'Sechs Kartons Mango-Nektar und drei Kartons Jasminreis.',speaker:'Kunde spricht · Mengen erkannt'},
  {who:'Wolke',text:'Zur Bestätigung: 6 Kartons Mango-Nektar 1 Liter und 3 Kartons Jasminreis 5 kg. Ist das richtig?',speaker:'Wolke spricht · Bestätigung einholen'},
  {who:'Kunde',text:'Ja, bitte genau so.',speaker:'Kunde spricht · bestätigt'},
  {who:'Wolke',text:'Danke. Die Bestellung ist vorbereitet.',speaker:'Wolke spricht · Auftrag vorbereitet'}
];

function homeHTML(){
  return `
    <section class="home-intro">
      <div class="eyebrow">WOLKE AI</div>
      <h1>Mehr aus Ihrem Tagesgeschäft machen.</h1>
      <p>Wolke arbeitet mit Ihrer bestehenden Warenwirtschaft: weniger Handarbeit im Tagesgeschäft, mehr verwertbare Signale für Vertrieb und Geschäftsleitung.</p>
    </section>
    <section class="home-nav" aria-label="Wolke Bereiche">
      <button class="home-nav-card" data-view="bestellungen">
        <span class="home-nav-kicker">01</span>
        <strong>Bestellungen</strong>
        <span class="home-nav-arrow">→</span>
      </button>
      <button class="home-nav-card" data-view="vertrieb">
        <span class="home-nav-kicker">02</span>
        <strong>Kunden & Vertrieb</strong>
        <span class="home-nav-arrow">→</span>
      </button>
      <button class="home-nav-card" data-view="decisions">
        <span class="home-nav-kicker">03</span>
        <strong>Geschäftsleitung</strong>
        <span class="home-nav-arrow">→</span>
      </button>
      <a class="home-nav-card" href="https://technoway-wolke.vercel.app/apps/admin-panel.html" target="_blank" rel="noopener noreferrer">
        <span class="home-nav-kicker">04</span>
        <strong>Lieferung</strong>
        <span class="home-nav-arrow">↗</span>
      </a>
    </section>`;
}

function bestellungenHTML(){
  return `
    <section class="landing-intro">
      <h1 class="page-title">Bestellungen</h1>
      <p class="page-lead">Wolke nimmt Bestellungen entgegen und bereitet die Nacharbeit für die Warenwirtschaft vor.</p>
      <p class="page-lead-sub">Sehen Sie selbst:</p>
    </section>
    <section class="landing-nav">
      <button class="landing-card" data-view="phone">
        <span class="landing-card-label">Telefon</span>
        <span class="landing-card-hover">Sehen Sie, wie Wolke Arbeit abnimmt bei Telefon-Bestellungen</span>
      </button>
      <button class="landing-card" data-view="whatsapp">
        <span class="landing-card-label">WhatsApp</span>
        <span class="landing-card-hover">Sehen Sie, wie Wolke Arbeit abnimmt bei WhatsApp-Bestellungen</span>
      </button>
      <button class="landing-card" data-view="email">
        <span class="landing-card-label">E-Mail</span>
        <span class="landing-card-hover">Sehen Sie, wie Wolke Arbeit abnimmt bei E-Mail-Bestellungen</span>
      </button>
    </section>`;
}

function vertriebHTML(){
  return `
    <section class="landing-intro">
      <h1 class="page-title">Kunden & Vertrieb</h1>
      <p class="page-lead">Wolke hilft Ihrem Vertriebsteam, Kundenprofile im Überblick zu behalten, Entscheidungen der Geschäftsleitung zu folgen und zu wissen, welche Artikel wo verkauft werden können.</p>
      <p class="page-lead-sub">Sehen Sie selbst:</p>
    </section>
    <section class="landing-nav">
      <button class="landing-card" data-view="customer">
        <span class="landing-card-label">Kundenprofil</span>
        <span class="landing-card-hover">Sehen Sie, wie Wolke hilft, Kunden zu profilieren und zu wissen, was sich am besten verkauft</span>
      </button>
      <button class="landing-card" data-view="opportunities">
        <span class="landing-card-label">Verkaufschancen</span>
        <span class="landing-card-hover">Sehen Sie, wie Wolke hilft zu erkennen, welches Produkt wo Verkaufschancen hat</span>
      </button>
      <button class="landing-card" data-view="actions">
        <span class="landing-card-label">Vertriebsaktionen</span>
        <span class="landing-card-hover">Sehen Sie, wie Wolke hilft, Aktionen der Geschäftsleitung an den Vertrieb weiterzugeben</span>
      </button>
    </section>`;
}

function orderSource(type){
  if(type==='whatsapp') return `<div class="mock-message"><div class="message-head">Restaurant Milano · WhatsApp</div><div class="bubble in">Hallo, bitte <b>2 Kisten Tomaten wie letzte Woche, 4 Mozzarella und die Oliven.</b><div class="message-time">09:41</div></div><div class="bubble out ${state.orderStep<3?'hidden':''}">Meinen Sie die <b>Kalamata-Oliven, 5 kg</b>, wie bei der letzten Bestellung?<div class="message-time">09:42</div></div><div class="bubble in ${state.orderStep<3?'hidden':''}">Ja genau, danke!<div class="message-time">09:43</div></div><div class="bubble out ${state.orderStep<5?'hidden':''}">Vielen Dank. Ihr Auftrag wurde erfasst.<div class="message-time">09:43</div></div></div>`;
  return `<div class="email-card"><div class="email-bar">E-Mail · Posteingang</div><div class="email-body"><div class="eyebrow">NEUE BESTELLUNG</div><h3>Bestellung für Donnerstag</h3><div class="email-meta">Von: einkauf@bistro-sora.example<br>An: bestellung@grosshandel.example</div><div class="email-copy">Guten Morgen,<br><br>bitte für Donnerstag:<br><br><span class="mark">12 × Jasminreis 5 kg</span><br><span class="mark">6 Kartons Kokosmilch</span><br><span class="mark">2 Kartons Tofu</span><br><br>Vielen Dank und viele Grüße<br>Lea</div></div></div>`;
}

function orderHTML(type){
  const d = ORDER_DATA[type];
  const steps = [['Kunde erkennen','Absender und Kundenkonto zuordnen.'],['Artikel zuordnen','Freitext, Gebinde und Historie abgleichen.'],['Unklarheit klären','Unsichere Positionen markieren oder nachfragen.'],['Auftrag aufbauen','Positionen als ERP-Auftrag vorbereiten.'],['Prüfung','Innendienst prüft die Zuordnung.'],['Übergabe','Freigegebenen Auftrag übergeben.']];
  return `<div class="order-page-header">${pageHeader(d.eyebrow,d.title,d.lead,`<div class="order-controls"><span class="auto-label"><i></i> automatisch · 3 Sek.</span><div class="progress-dots">${steps.map((_,i)=>`<i class="progress-dot ${i<=state.orderStep?'on':''}"></i>`).join('')}</div><button class="btn small" data-order="restart">Neu starten</button></div>`)}<button class="ghost-button order-reset-btn" id="resetDemo">Demo zurücksetzen</button></div>
    <section class="order-layout">
      <div class="panel"><div class="panel-title"><h2>Kundenanfrage</h2><small>INBOUND</small></div>${orderSource(type)}<p class="note">Beispielanfrage. Keine reale Kundenkommunikation.</p></div>
      <div class="panel"><div class="panel-title"><h2>Wolke verarbeitet</h2><small>${state.orderStep+1} / 6</small></div><div class="engine-list">${steps.map((it,i)=>`<div class="engine-step ${i===state.orderStep?'active':''} ${i<state.orderStep?'done':''}"><span class="engine-num">${i+1}</span><div><strong>${it[0]}</strong><p>${it[1]}</p></div></div>`).join('')}</div></div>
      <div class="panel"><div class="panel-title"><h2>Vorbereiteter Auftrag</h2><small>ERP</small></div><div class="erp-card"><div class="erp-row"><span>Kunde</span><b>${d.customer}</b></div><div class="erp-row"><span>Kundennr.</span><b>${d.id}</b></div><div class="erp-items">${d.rows.map(r=>`<div class="erp-item ${state.orderStep<2?'hidden':''}"><strong>${r[0]}</strong><small>${r[1]}</small></div>`).join('')}</div>${state.orderStep>=5?`<div class="success-box">✓ Auftrag ${d.order} vorbereitet</div>`:`<div class="concept-box">Unsichere Zuordnungen bleiben sichtbar. Die Freigabe liegt beim Mitarbeiter.</div>`}</div></div>
    </section>`;
}

function phoneHTML(){
  const n=state.voiceStep;
  const transcript=VOICE_TURNS.slice(0,n+1).map(t=>`<div class="transcript-line ${t.who==='Wolke'?'bot':''}"><span class="transcript-person">${t.who==='Wolke'?'W':'K'}</span><div class="transcript-bubble"><small>${t.who}</small>${t.text}</div></div>`).join('');
  const phase=n>=5?'Auftrag vorbereitet':n>=4?'Bestätigt':n>=2?'Artikel & Menge erkannt':n>=1?'Kundenhistorie':'Hört zu';
  return `<div class="order-page-header">${pageHeader('BESTELLUNGEN / TELEFON · KONZEPT','Telefonbestellungen erfassen.','Der Agent nimmt die Bestellung auf, gleicht Produkt und Gebinde mit Katalog und Bestellhistorie ab und lässt Unklarheiten bestätigen. Er verkauft nicht selbstständig.',`<span class="chip amber">Konzept · automatische Vorschau</span>`)}<button class="ghost-button order-reset-btn" id="resetDemo">Demo zurücksetzen</button></div>
    <section class="voice-shell">
      <div class="voice-call"><div class="voice-call-top"><span>☎ EINGEHENDER ANRUF</span><span>00:${String(3+n*3).padStart(2,'0')}</span></div><div class="voice-avatar">BS</div><h2>Bistro Sora</h2><p>Bestelltelefon · Beispielkunde</p><div class="voice-speaker">${VOICE_TURNS[n].speaker}</div><div class="voice-wave">${Array.from({length:17},(_,i)=>`<span style="--n:${i}"></span>`).join('')}</div><div class="call-controls"><span class="call-control">●</span><span class="call-control">⌁</span><span class="call-control end">☎</span></div></div>
      <div class="panel voice-transcript"><div class="panel-title"><h2>Gespräch</h2><small>AUTOMATISCH · 3 SEK.</small></div><div class="voice-transcript-content">${transcript}</div><p class="note">Illustration. Kein echter Anruf.</p></div>
      <div class="panel voice-erp"><div class="panel-title"><h2>Auftragsverarbeitung</h2><small>WOLKE + ERP</small></div><div class="voice-phase">${phase}</div><div class="erp-card"><div class="erp-row"><span>Kunde</span><b>Bistro Sora · K-00947</b></div>${n<2?`<div class="erp-empty">Warte auf Produktangaben ...</div>`:`<div class="erp-item"><strong>Mango-Nektar 1 L (12er)</strong><small>G-1077 · 6 Kartons</small></div><div class="erp-item"><strong>Jasminreis 5 kg</strong><small>R-3301 · 3 Kartons</small></div>`}${n>=4?`<div class="success-box">✓ Kunde hat die Positionen bestätigt</div>`:''}${n>=5?`<div class="success-box">✓ Auftrag WO-10484 vorbereitet</div>`:''}<div class="concept-box">Telefon ist nur ein weiterer Eingangskanal. Keine autonome Verkaufsberatung.</div></div></div>
    </section>`;
}

function customerHTML(){
  return `${pageHeader('KUNDEN & VERTRIEB / KUNDENPROFIL','Kundenprofil.','Bestellungen, Umsatz, Rohertrag, Retouren und Veränderungen werden in einem Kundenbild zusammengeführt. So sieht Vertrieb schneller, was sich beim Kunden verändert.')}
    <section class="profile-shell">
      <div class="profile-head"><div class="profile-id"><div class="avatar">AM</div><div><h2>Asia Markt Berlin</h2><p>Kunde 10231 · Einzelhandel · Berlin · Beispielansicht</p></div></div><span class="chip teal">Datenlage: gut</span></div>
      <div class="profile-kpis">
        <div class="kpi"><div class="kpi-label">Umsatz · 12 Mon.</div><div class="kpi-value">€184k</div><div class="kpi-sub">Beispieldaten</div></div>
        <div class="kpi"><div class="kpi-label">Rohertrag</div><div class="kpi-value">€36,8k</div><div class="kpi-sub">20,0 %</div></div>
        <div class="kpi"><div class="kpi-label">Bestelltrend</div><div class="kpi-value up">↑ +9 %</div><div class="kpi-sub">letzte 90 Tage</div></div>
        <div class="kpi"><div class="kpi-label">Frequenz</div><div class="kpi-value">3,2×</div><div class="kpi-sub">pro Woche</div></div>
        <div class="kpi"><div class="kpi-label">Retouren</div><div class="kpi-value">2,1 %</div><div class="kpi-sub">vom Warenwert</div></div>
      </div>
      <div class="profile-body">
        <div class="profile-col"><div class="section-label">Was kauft der Kunde?</div>
          <div class="product-line"><div><strong>Jasminreis & Reisprodukte</strong><small> · regelmäßig</small></div><div class="micro-bar"><i style="width:88%"></i></div></div>
          <div class="product-line"><div><strong>Saucen & Würzmittel</strong><small> · stabil</small></div><div class="micro-bar"><i style="width:74%"></i></div></div>
          <div class="product-line"><div><strong>Getränke</strong><small> · steigend</small></div><div class="micro-bar"><i style="width:61%"></i></div></div>
          <div class="product-line"><div><strong>Snacks</strong><small> · fallend</small></div><div class="micro-bar"><i style="width:38%"></i></div></div>
          <p class="note">Dazu sichtbar: Menge · Häufigkeit · letzter Kauf · Preis · Veränderung.</p>
        </div>
        <div class="profile-col"><div class="section-label">Was hat sich verändert?</div>
          <div class="change-line"><div><strong>Getränke +14 %</strong><small>letzte 90 Tage</small></div><span class="chip teal">steigt</span></div>
          <div class="change-line"><div><strong>Snacks −19 %</strong><small>Gesamtumsatz bleibt stabil</small></div><span class="chip red">prüfen</span></div>
          <div class="change-line"><div><strong>3 Stammartikel fehlen</strong><small>seit zwei Bestellungen</small></div><span class="chip amber">auffällig</span></div>
          <div class="change-line"><div><strong>Angebot 4481 offen</strong><small>seit 12 Tagen</small></div><span class="chip blue">offen</span></div>
        </div>
      </div>
      <div class="profile-trend"><div><div class="section-label">Entwicklung der letzten 6 Monate</div><p>Hier hilft die Kurve: Umsatz bleibt stabil, während sich einzelne Warengruppen verändern.</p></div>${lineChart({labels:['Mai','Jun','Jul','Aug','Sep','Okt'],series:[{name:'Umsatz',values:[100,103,101,104,102,103],color:'#143B4A'},{name:'Snacks',values:[100,98,96,92,87,81],color:'#D95D4E'},{name:'Getränke',values:[100,102,105,107,111,114],color:'#0B8F88'}],yLabel:'Index · Mai = 100'})}</div>
      <div class="profile-footer"><span class="signal-pill"><b>Sortiment:</b> 6 plausible Lücken</span><span class="signal-pill"><b>Preis:</b> 1 Entwicklung prüfen</span><span class="signal-pill"><b>Angebot:</b> 1 offen</span><span class="signal-pill"><b>Bestellung:</b> Frequenz stabil</span></div>
    </section>`;
}

function opportunitiesHTML(){
  return `${pageHeader('KUNDEN & VERTRIEB / VERKAUFSCHANCEN','Verkaufschancen.','Wolke prüft Bestellmuster und vergleichbare Kunden und zeigt wenige Fälle, die Vertrieb genauer ansehen kann. Der Hinweis ersetzt nicht das Kundengespräch.')}
    <section class="case-grid">${OPPORTUNITIES.map(o=>`<article class="case-card ${o.id==='opp-assortment'?'featured':''}"><div class="case-type">${o.type}</div><h3>${o.title}</h3><p>${o.text}</p><div class="case-meta">${o.chips.map(c=>`<span class="chip">${c}</span>`).join('')}</div><div class="case-actions"><button class="btn small" data-opportunity="${o.id}">Begründung ansehen</button></div></article>`).join('')}</section>`;
}

function actionsHTML(){
  const management = state.activeCampaign ? `<article class="action-card new"><div class="action-top"><div><div class="action-source">NEU · AUS MANAGEMENTENTSCHEIDUNG</div><h3>Brand X aktiv bei passenden Kunden vorstellen</h3><p>Geschäftsführung hat entschieden, den steigenden Bestand vier Wochen aktiv über passende Kundenprofile zu bearbeiten.</p></div><span class="chip teal">heute freigegeben</span></div><div class="action-stats"><div class="action-stat"><span>Passende Kunden</span><b>27</b></div><div class="action-stat"><span>Vertriebler</span><b>4</b></div><div class="action-stat"><span>angesprochen</span><b>${state.campaignProgress?21:0}</b></div><div class="action-stat"><span>gekauft</span><b>${state.campaignProgress?8:0}</b></div></div><div class="target-customers"><div class="target-row"><strong>Asia Markt Berlin</strong><span>kauft zwei vergleichbare Marken</span><button class="btn small">Brand X vorstellen</button></div><div class="target-row"><strong>Kim Gastro</strong><span>Brand X früher gekauft · letzter Kauf vor 4 Monaten</span><button class="btn small">Reaktivieren</button></div><div class="target-row"><strong>Dong Xuan Markt</strong><span>hohes Volumen in Kategorie · kein Brand X</span><button class="btn small">Sortiment prüfen</button></div></div>${!state.campaignProgress?`<div style="margin-top:14px"><button class="btn teal small" data-progress-campaign>Wirkung nach 4 Wochen simulieren</button></div>`:`<div class="success-box">Nach 4 Wochen: 21 Kunden angesprochen · 8 gekauft · +€18k Umsatz · Bestand −14 %. Häufigster Ablehnungsgrund: Preis.</div>`}</article>` : '';
  return `${pageHeader('','Vertriebsaktionen','Freigegebene Entscheidungen und konkrete Kundenhinweise landen beim zuständigen Vertriebler. Eine Managementaktion erscheint hier erst nach der Freigabe.')}
    <section class="action-list">${management || `<div class="empty-state"><div class="empty-icon">✓</div><h3>Noch keine neue Managementaktion.</h3><p>Öffnen Sie unter Geschäftsführung den Fall „Brand X Bestand“ und starten Sie dort ausdrücklich eine Vertriebsaktion. Erst dann erscheint sie hier.</p><button class="btn primary" data-view="decisions">Zu den Entscheidungen</button></div>`}
      <article class="action-card"><div class="action-top"><div><div class="action-source">AUS VERKAUFSCHANCE</div><h3>3 Stammartikel bei Kunde 11807 prüfen</h3><p>Der Vertriebler kann beim nächsten Kontakt prüfen, ob Bedarf, Bezugsquelle oder Sortiment sich verändert hat.</p></div><span class="chip">offen</span></div></article>
      <article class="action-card"><div class="action-top"><div><div class="action-source">ANGEBOT</div><h3>Angebot 4481 nachfassen</h3><p>Seit 12 Tagen offen; vergleichbare Angebote dieses Kundentyps werden schneller entschieden.</p></div><span class="chip">zugewiesen</span></div></article>
    </section>`;
}

const INTEL_CARD_LABELS = {
  assortment:'Sortimentslücke',
  customerChange:'Kundenentwicklung',
  newBrand:'Neue Marke',
  top3:'Priorisierung',
  margin:'Margenentwicklung',
  priceResponse:'Preisreaktion',
  stock:'Bestandsentwicklung',
  demand:'Wareneingang',
  offerFollow:'Angebot'
};

function miniIntelVisual(id){
  if(id==='margin') return `<div class="mini-line"><svg viewBox="0 0 220 54" aria-hidden="true"><path d="M4 10 C46 12 70 22 106 27 S165 42 216 47"/><path class="alt" d="M4 12 C50 14 95 15 130 17 S180 18 216 19"/></svg></div>`;
  if(id==='stock') return `<div class="mini-line"><svg viewBox="0 0 220 54" aria-hidden="true"><path class="amber" d="M4 47 C45 44 68 36 104 30 S160 18 216 8"/><path class="alt" d="M4 47 C60 45 105 43 150 41 S190 39 216 38"/></svg></div>`;
  if(id==='customerChange') return `<div class="mini-bars"><i style="height:33%"></i><i style="height:70%"></i><i class="down" style="height:92%"></i></div>`;
  if(id==='priceResponse') return `<div class="mini-line"><svg viewBox="0 0 220 54" aria-hidden="true"><path class="alt" d="M4 18 C55 18 93 20 132 18 S184 21 216 19"/><path d="M4 18 C52 24 86 31 126 35 S175 44 216 47"/></svg></div>`;
  return '';
}

function caseCard(id, c){
  const dynamic=state.intelMode==='dynamic';
  const visual=miniIntelVisual(id);
  return `<button class="intel-card ${dynamic?'dynamic':'clear'} ${c.mode==='hypothesis'?'hypothesis':''}" data-intel="${id}">
    <div class="intel-card-top"><span class="intel-kicker">${INTEL_CARD_LABELS[id]||c.type}</span>${c.mode==='hypothesis'?`<span class="intel-status">Hypothese</span>`:''}</div>
    <div class="intel-metric">${c.metric||c.title}</div>
    <div class="intel-submetric">${c.submetric||''}</div>
    ${visual}
    <div class="intel-question">${c.title}</div>
    <div class="intel-open">Ansehen →</div>
  </button>`;
}

function intelSection(title, note, ids){
  return `<section class="intel-section"><div class="intel-section-head"><div><h2>${title}</h2>${note?`<p>${note}</p>`:''}</div></div><div class="intel-bubble-grid">${ids.map(id=>caseCard(id,INTELLIGENCE_CASES[id])).join('')}</div></section>`;
}

function decisionsHTML(){
  const modeToggle=`<div class="intel-mode-toggle" role="group" aria-label="Darstellung"><button class="${state.intelMode==='clear'?'active':''}" data-intel-mode="clear">Klar</button><button class="${state.intelMode==='dynamic'?'active':''}" data-intel-mode="dynamic">Dynamisch</button></div>`;
  const modeLine='Wolke sucht in Kunden-, Preis-, Bestands- und Verkaufsdaten nach Dingen, die eine Entscheidung wert sein könnten.';
  return `${pageHeader('','Offene Entscheidungen',modeLine,modeToggle)}
    <div class="intel-mode-shell ${state.intelMode==='dynamic'?'dynamic-mode':'clear-mode'}">
      ${state.intelMode==='dynamic'?`<div class="dynamic-banner"><span class="pulse-dot"></span><strong>Wolke meldet sich.</strong><span>4 Themen</span></div>`:''}
      ${intelSection('Kunden & Sortiment','Was verändert sich beim Kunden, und wo könnte Geschäft liegen?',['assortment','customerChange','newBrand','top3'])}
      ${intelSection('Preis & Marge','Wo verändert sich die Wirtschaftlichkeit, obwohl das Geschäft ähnlich aussieht?',['margin','priceResponse'])}
      ${intelSection('Bestand & Einkauf','Wo bindet Ware Kapital, und wo könnte vor dem nächsten Wareneingang etwas fehlen?',['stock','demand'])}
      ${intelSection('Angebote & Vertrieb','Welche offenen Chancen verdienen Aufmerksamkeit?',['offerFollow'])}
    </div>`;
}

function historyHTML(){
  const liveRow = state.activeCampaign ? `<div class="history-row"><span>heute</span><strong>Brand X Bestand</strong><span>4 Wochen aktiv verkaufen</span><span>Geschäftsführung</span><span class="result">${state.campaignProgress?'+€18k · Bestand −14 %':'läuft'}</span><button class="history-open" data-history="live">›</button></div>` : '';
  return `${pageHeader('','Entscheidungshistorie','Entscheidung, Begründung und Ergebnis bleiben zusammen. So wird sichtbar, was umgesetzt wurde und was danach passiert ist.')}
    <section class="history-table"><div class="history-row head"><span>Datum</span><span>Fall</span><span>Entscheidung</span><span>Verantwortlich</span><span>Ergebnis</span><span></span></div>${liveRow}${HISTORY.map((h,i)=>`<div class="history-row"><span>${h.date}</span><strong>${h.case}</strong><span>${h.decision}</span><span>${h.owner}</span><span class="result">${h.result}</span><button class="history-open" data-history="${i}">›</button></div>`).join('')}</section>`;
}

// ---------- Lieferung & Vorgänge / Kunden an der Tour ----------
// ponytail: static mock data. "Ihre Regeln" only filter these lists; no real routing or scoring.
const TOUR = {
  options: ['Tour 3 · Mitte – Wedding – Reinickendorf – Spandau · Di & Fr', 'Tour 1 · Innenstadt · Mo–Fr', 'Tour 2 · Neukölln – Treptow · Mi & Sa'],
  areas: [['Mitte',6],['Wedding',5],['Reinickendorf',5],['Spandau',7]],
  types: ['Imbiss','Pizzeria','Asia-Imbiss','Café','Späti','Bistro','Restaurant'],
  reasons: ['Zu klein','Zu weit','Falscher Kundentyp','Kennen wir schon','Schlechte Zahlungsmoral bekannt'],
  candidates: {
    50: [
      {id:'c1', name:'Grillhaus Yaprak', type:'Imbiss', area:'Wedding', fit:3, peers:'Ähnlich wie 11 Ihrer Imbiss-Kunden (Ø 250 €/Woche)', detour:4, slot:'Dienstag-Slot hat Platz', order:[200,280], start:['Fladenbrot','Ayran','Sucuk','Frittieröl']},
      {id:'c2', name:'Pizzeria Due Ponti', type:'Pizzeria', area:'Mitte', fit:3, peers:'Ähnlich wie 6 Ihrer Pizzeria-Kunden (Ø 210 €/Woche)', detour:3, slot:'Dienstag-Slot hat Platz', order:[160,240], start:['Mozzarella','Tomaten','Mehl Typ 00','Olivenöl']},
      {id:'c3', name:'Café Lindenblatt', type:'Café', area:'Reinickendorf', fit:2, peers:'Ähnlich wie 4 Ihrer Café-Kunden, eher kleine Bestellungen', detour:5, slot:'Platz vorhanden', order:[95,145], start:['Milch','Kaffee','TK-Backwaren','Sirup']},
      {id:'c4', name:'Späti am Nordufer', type:'Späti', area:'Wedding', fit:2, peers:'Ähnlich wie 9 Ihrer Späti-Kunden, v. a. Getränke', detour:2, slot:'Platz vorhanden', order:[120,175], start:['Getränke','Snacks','Süßwaren']},
      {id:'c5', name:'Bistro Yildiz', type:'Bistro', area:'Spandau', fit:1, peers:'Kundentyp passt, aber nur wenige Vergleichskunden', detour:9, slot:'Platz vorhanden', order:[145,210], start:['Reis','Bulgur','Gewürze','Joghurt']},
      {id:'c6', name:'Restaurant Lale', type:'Restaurant', area:'Spandau', fit:2, peers:'Ähnlich wie 5 Ihrer Restaurant-Kunden (Ø 340 €/Woche)', detour:11, slot:'Freitag-Slot hat Platz', order:[280,380], start:['Lammfleisch','Reis','Olivenöl','Gewürze']},
    ],
    51: [
      {id:'d1', name:'Mekong Kitchen', type:'Asia-Imbiss', area:'Mitte', fit:3, peers:'Ähnlich wie 8 Ihrer Asia-Imbiss-Kunden (Ø 230 €/Woche)', detour:2, slot:'Dienstag-Slot hat Platz', order:[170,240], start:['Jasminreis','Kokosmilch','Fischsauce','Reisnudeln']},
      {id:'d2', name:'Imbiss Kervan', type:'Imbiss', area:'Spandau', fit:3, peers:'Ähnlich wie 11 Ihrer Imbiss-Kunden (Ø 250 €/Woche)', detour:3, slot:'Freitag-Slot hat Platz', order:[180,250], start:['Fladenbrot','Ayran','Hähnchen','Frittieröl']},
      {id:'d3', name:'Späti Sonnenschein', type:'Späti', area:'Mitte', fit:2, peers:'Ähnlich wie 9 Ihrer Späti-Kunden, v. a. Getränke', detour:2, slot:'Platz vorhanden', order:[110,160], start:['Getränke','Snacks','Süßwaren']},
      {id:'d4', name:'Café Kranich', type:'Café', area:'Wedding', fit:2, peers:'Ähnlich wie 4 Ihrer Café-Kunden, eher kleine Bestellungen', detour:3, slot:'Platz vorhanden', order:[80,120], start:['Milch','Kaffee','TK-Backwaren']},
      {id:'d5', name:'Pizzeria Mareblu', type:'Pizzeria', area:'Reinickendorf', fit:2, peers:'Ähnlich wie 6 Ihrer Pizzeria-Kunden (Ø 210 €/Woche)', detour:4, slot:'Platz vorhanden', order:[140,200], start:['Mozzarella','Tomaten','Mehl Typ 00']},
      {id:'d6', name:'Bistro Tigris', type:'Bistro', area:'Spandau', fit:1, peers:'Kundentyp passt, aber nur wenige Vergleichskunden', detour:8, slot:'Platz vorhanden', order:[130,180], start:['Reis','Bulgur','Gewürze']},
    ],
  },
  lost: [
    {id:'l1', name:'Imbiss Bosporus', type:'Imbiss', area:'Wedding', last:'vor 9 Wochen', avg:190, spark:[190,200,185,170,120,60,0,0], note:'Möglicher Zusammenhang: Preisänderung Sonnenblumenöl KW 38'},
    {id:'l2', name:'Restaurant Mavi', type:'Restaurant', area:'Spandau', last:'vor 6 Wochen', avg:330, spark:[340,330,300,270,220,160,90,0], note:'Bestellungen sanken über 3 Monate schrittweise'},
    {id:'l3', name:'Kiosk Eckhaus', type:'Späti', area:'Mitte', last:'vor 12 Wochen', avg:70, spark:[70,75,70,72,0,0,0,0], note:'Inhaberwechsel laut öffentlichem Verzeichnis möglich'},
  ],
  log: [
    'KW 49 · „Zu klein“ bei Café Morgenrot → Mindestbestellung angehoben',
    'KW 48 · „Kennen wir schon“ bei Kiosk Nord → Wird nicht erneut vorgeschlagen',
  ],
};
const TOUR_FIT = ['', 'Mittel', 'Gut', 'Sehr gut'];
const tourMid = c => (c.order[0] + c.order[1]) / 2;
const freshTour = () => ({week:50, tab:'new', tourIdx:0, rules:{perWeek:5, maxDetour:10, minOrder:100}, types:new Set(TOUR.types), changed:new Set(), status:{}, rejecting:null, log:TOUR.log.map(text=>({text})), learned:[], sim:false});
state.tour = freshTour();

function tourCandidates(){
  const t=state.tour, r=t.rules, shown=[], hidden={limit:0, detour:0, size:0, type:0};
  const isOut = c => t.status[c.id]?.kind==='rejected';
  [...TOUR.candidates[t.week]].sort((a,b)=>b.fit-a.fit||a.detour-b.detour).forEach(c=>{
    if(isOut(c)) { shown.push(c); return; } // rejected cards stay visible (greyed) for the rest of the week
    const why = c.detour>r.maxDetour ? 'detour' : tourMid(c)<r.minOrder ? 'size' : !t.types.has(c.type) ? 'type' : null;
    if(why) { hidden[why]++; return; }
    if(shown.filter(x=>!isOut(x)).length>=r.perWeek) { hidden.limit++; return; }
    shown.push(c);
  });
  return {shown, active:shown.filter(c=>!isOut(c)), hidden};
}

function tourMapSVG(newPins, lostPins){
  const X=[110,190,270,350], Y=112, ax=Object.fromEntries(TOUR.areas.map(([a],i)=>[a,X[i]]));
  const pins=(list,y,cls,label)=>list.map(c=>{
    const same=list.filter(o=>o.area===c.area), x=ax[c.area]+(same.indexOf(c)-(same.length-1)/2)*34;
    return `<line x1="${x}" y1="${y}" x2="${ax[c.area]}" y2="${Y}" class="tm-stem"/><circle cx="${x}" cy="${y}" r="7" class="${cls}"/>${label?`<text x="${x}" y="${y-12}" class="tm-pin-label">${label(c)}</text>`:''}`;
  }).join('');
  const stops=TOUR.areas.map(([,n],i)=>Array.from({length:n},(_,k)=>{const a=2*Math.PI*k/n-Math.PI/2;return `<circle cx="${(X[i]+19*Math.cos(a)).toFixed(1)}" cy="${(Y+19*Math.sin(a)).toFixed(1)}" r="3.6" class="tm-stop"/>`;}).join('')).join('');
  return `<svg viewBox="0 0 400 200" class="tour-map" role="img" aria-label="Schema der Tour mit bestehenden Kunden, neuen Kandidaten und verlorenen Kunden">
    <line x1="34" y1="${Y}" x2="${X[3]}" y2="${Y}" class="tm-route"/>
    ${pins(newPins,54,'tm-new',c=>`+${c.detour} Min`)}${pins(lostPins,172,'tm-lost')}${stops}
    <rect x="16" y="${Y-11}" width="22" height="22" rx="4" class="tm-depot"/><text x="27" y="${Y+30}" class="tm-label">Lager</text>
    ${X.map((x,i)=>`<circle cx="${x}" cy="${Y}" r="8" class="tm-node"/><text x="${x}" y="16" class="tm-label">${TOUR.areas[i][0]}</text>`).join('')}
  </svg>`;
}

function tourSpark(v){
  const max=Math.max(...v), pts=v.map((y,i)=>`${(i*90/(v.length-1)).toFixed(1)},${(25-y/max*21).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 90 28" class="tour-spark" aria-hidden="true"><polyline points="${pts}"/></svg>`;
}

function tourContactPill(s){ return s.kind==='contacted' ? `<span class="chip teal">Kontaktiert · ${s.by}</span>` : ''; }

function tourCard(c, i){
  const t=state.tour, s=t.status[c.id]||{}, far=c.detour>6;
  const actions = s.kind==='rejected' ? `<div class="tour-out">Aussortiert: ${s.reason}</div>`
    : t.rejecting===c.id ? `<div class="tour-reasons"><span>Warum passt es nicht?</span>${TOUR.reasons.map(r=>`<button class="chip" data-tour-reason="${r}" data-id="${c.id}">${r}</button>`).join('')}</div>`
    : `<div class="tour-actions"><button class="btn small soft" data-tour-contact="${c.id}" data-by="Fahrer">Fahrer gibt Probe ab</button><button class="btn small" data-tour-contact="${c.id}" data-by="Verkäufer">Verkäufer meldet sich</button><button class="btn small danger-soft" data-tour-reject="${c.id}">Passt nicht</button></div>`;
  return `<article class="tour-card ${s.kind==='rejected'?'rejected':''}">
    <div class="tour-card-head"><span class="tour-rank">${i+1}</span><div class="tour-name"><strong>${c.name}</strong><small>${c.type} · ${c.area}</small></div>${tourContactPill(s)}<span class="tour-fit">Passung <b>${TOUR_FIT[c.fit]}</b><i><span style="width:${c.fit/3*100}%"></span></i></span></div>
    <div class="tour-why"><div class="tour-why-title">Warum passt das?</div>
      <div class="tour-why-line"><span>≈</span>${c.peers}</div>
      <div class="tour-why-line ${far?'warn':''}"><span>↝</span>+${c.detour} Min Umweg${far?' – höher als üblich':''}</div>
      <div class="tour-why-line"><span>▣</span>${c.slot}</div></div>
    <div class="tour-facts"><div><small>Erwartete Bestellung</small><b>${c.order[0]}–${c.order[1]} €/Woche</b><small>geschätzt aus ähnlichen Kunden</small></div><div><small>Startsortiment</small><div class="tour-chips">${c.start.map(x=>`<span class="chip">${x}</span>`).join('')}</div></div></div>
    ${actions}
  </article>`;
}

function tourLostCard(c, tourName){
  const s=state.tour.status[c.id]||{};
  const actions = s.kind==='ended' ? `<div class="tour-out">Bewusst beendet · wird nicht mehr vorgeschlagen</div>`
    : `<div class="tour-actions"><button class="btn small soft" data-tour-contact="${c.id}" data-by="Fahrer">Fahrer fragt nach</button><button class="btn small" data-tour-contact="${c.id}" data-by="Angebot">Angebot vorbereiten</button><button class="btn small danger-soft" data-tour-end="${c.id}">Bewusst beendet</button></div>`;
  return `<article class="tour-card ${s.kind==='ended'?'rejected':''}">
    <div class="tour-card-head"><span class="tour-lost-label">Verlorener Kunde</span><div class="tour-name"><strong>${c.name}</strong><small>${c.type} · ${c.area}</small></div>${tourContactPill(s)}</div>
    <div class="tour-lost-body"><div><small>Letzte Bestellung</small><b>${c.last}</b></div><div><small>Früher Ø</small><b>${c.avg} €/Woche</b></div><div>${tourSpark(c.spark)}<small>Bestellungen, letzte 16 Wochen</small></div></div>
    <div class="tour-why-line warn"><span>i</span>${c.note}</div>
    <div class="tour-why-line"><span>↝</span>Liegt auf ${tourName}, kein Umweg</div>
    ${actions}
  </article>`;
}

function tourHTML(){
  const t=state.tour, r=t.rules, tourName=TOUR.options[t.tourIdx].split(' · ')[0];
  const {shown, active, hidden}=tourCandidates();
  const lostOpen=TOUR.lost.filter(c=>t.status[c.id]?.kind!=='ended');
  const right=`<div class="tour-controls"><span class="chip amber">Zielbild · Beispieldaten</span><select class="tour-select" data-tour-select aria-label="Tour wählen">${TOUR.options.map((o,i)=>`<option value="${i}" ${i===t.tourIdx?'selected':''}>${o}</option>`).join('')}</select><span class="tour-week">KW ${t.week} · Neue Vorschläge jeden Montag</span><button class="ghost-button" data-tour-reset="1">Zurücksetzen</button></div>`;
  const hiddenParts=[
    hidden.limit && `${hidden.limit} weitere passen, Ihr Limit ist ${r.perWeek} pro Woche`,
    hidden.detour && `${hidden.detour} mit Umweg über ${r.maxDetour} Min`,
    hidden.size && `${hidden.size} unter ${r.minOrder} €/Woche`,
    hidden.type && `${hidden.type} mit abgewähltem Kundentyp`,
  ].filter(Boolean);
  const rule=(key,label,unit,hint)=>`<label class="tour-rule ${t.changed.has(key)?'changed':''}"><span>${label}</span><span class="tour-rule-input"><input type="number" min="${key==='perWeek'?1:0}" step="${key==='minOrder'?10:1}" value="${r[key]}" data-tour-rule="${key}"> ${unit}</span><small>${t.changed.has(key)?'Angepasst durch Ihre Rückmeldung':hint}</small></label>`;
  const fromLastWeek=TOUR.candidates[50].map(c=>t.status[c.id]?.kind).filter(Boolean);
  const banner = t.week===51 ? `<div class="tour-banner"><b>KW 51 · Neue Vorschläge.</b> ${t.learned.length?`Ihre Rückmeldungen sind eingeflossen: ${t.learned.join(' · ')}.`:'Keine Rückmeldungen aus KW 50, Vorschläge nach Ihren Regeln.'} Aus KW 50: ${fromLastWeek.filter(k=>k==='contacted').length} kontaktiert, ${fromLastWeek.filter(k=>k==='rejected').length} aussortiert.</div>` : '';
  const funnel = t.sim ? `<div class="tour-funnel"><div class="tour-why-title">Nach 4 Wochen · Beispiel</div><div class="tour-funnel-steps"><span><b>20</b>vorgeschlagen</span>→<span><b>11</b>kontaktiert</span>→<span><b>4</b>Probebestellungen</span>→<span><b>2</b>Stammkunden</span></div><div class="success-box">+ 420 € Umsatz pro Woche auf ${tourName}, ohne neue Tour.</div></div>` : '';
  const weekBtn = t.week===50 ? `<button class="btn small teal" data-tour-week="51">Nächste Woche ansehen →</button>` : !t.sim ? `<button class="btn small teal" data-tour-sim="1">Wirkung nach 4 Wochen simulieren</button>` : '';
  const list = t.tab==='new'
    ? `<div class="tour-list-head"><p>Diese Woche: ${active.length} Vorschläge für ${tourName}, sortiert nach Passung</p>${weekBtn}</div>
       <div class="tour-cards">${shown.length?shown.map(tourCard).join(''):`<div class="empty-state"><h3>Keine Vorschläge, die zu Ihren Regeln passen.</h3><p>Lockern Sie eine Regel links, z. B. den maximalen Umweg.</p></div>`}</div>
       ${hiddenParts.length?`<p class="tour-hidden">Ausgeblendet durch Ihre Regeln: ${hiddenParts.join(' · ')}.</p>`:''}`
    : `<div class="tour-list-head"><p>Diese Kunden kennen Sie schon. Sie liegen auf Ihrer Tour, und der Weg zurück ist oft kürzer als zu einem Neukunden.</p></div>
       <div class="tour-cards">${TOUR.lost.map(c=>tourLostCard(c,tourName)).join('')}</div>`;
  return `${pageHeader('','Kunden an der Tour','Ihre Touren fahren sowieso. Wolke zeigt Ihnen jede Woche, welche Betriebe an Ihrer Strecke zu Ihnen passen – und ob sich der Stopp lohnt.',right)}
    <p class="tour-how">So funktioniert’s: Wolke kennt Ihre besten Kunden → sucht ähnliche Betriebe an Ihrer Strecke → lernt aus Ihrer Rückmeldung. Quellen: Ihre Warenwirtschaft + öffentliche Branchenverzeichnisse.</p>
    <section class="tour-kpis">
      <div class="kpi"><div class="kpi-label">Umsatz pro Tour</div><div class="kpi-value">5.470 €</div><div class="kpi-sub">Durchschnitt der letzten 8 Wochen</div></div>
      <div class="kpi"><div class="kpi-label">Stopps</div><div class="kpi-value">23</div><div class="kpi-sub">Davon 2 mit sinkenden Bestellungen</div></div>
      <div class="kpi"><div class="kpi-label">Freie Ladekapazität</div><div class="kpi-value">18 %</div><div class="kpi-sub">Dienstag · Platz für ca. 3–4 weitere Stopps</div></div>
    </section>
    <section class="tour-layout">
      <div class="tour-side">
        <div class="panel"><div class="panel-title"><h2>${tourName} im Überblick</h2><small>SCHEMA</small></div>
          ${tourMapSVG(active, lostOpen)}
          <div class="tour-legend"><span><i></i>Bestehende Kunden</span><span><i class="new"></i>Neue Kandidaten (+ Umweg)</span><span><i class="lost"></i>Verlorene Kunden</span></div></div>
        <div class="panel"><div class="panel-title"><h2>Ihre Regeln</h2><small>BITTE ANPASSEN</small></div>
          ${rule('perWeek','Vorschläge pro Woche','','So viele, wie Ihr Team wirklich bearbeiten kann')}
          ${rule('maxDetour','Maximaler Umweg','Min','Wie viel Zeit darf ein zusätzlicher Stopp kosten?')}
          ${rule('minOrder','Mindestbestellung','€/Woche','Ab wann lohnt sich ein zusätzlicher Stopp?')}
          <div class="tour-rule ${t.changed.has('types')?'changed':''}"><span>Kundentypen</span><div class="tour-types">${TOUR.types.map(ty=>`<label class="tour-type"><input type="checkbox" data-tour-type="${ty}" ${t.types.has(ty)?'checked':''}> ${ty}</label>`).join('')}</div>${t.changed.has('types')?'<small>Angepasst durch Ihre Rückmeldung</small>':''}</div></div>
        <div class="panel"><div class="panel-title"><h2>Letzte Rückmeldungen</h2><small>WOLKE LERNT</small></div>
          <ul class="tour-log">${t.log.map(l=>`<li class="${l.isNew?'new':''}">${l.text}</li>`).join('')}</ul>
          <p class="note">Je länger Sie Wolke nutzen, desto genauer werden die Vorschläge.</p></div>
      </div>
      <div class="panel tour-main">
        ${banner}${funnel}
        <div class="intel-mode-toggle tour-tabs" role="group" aria-label="Liste"><button class="${t.tab==='new'?'active':''}" data-tour-tab="new">Neu · ${active.length}</button><button class="${t.tab==='lost'?'active':''}" data-tour-tab="lost">Zurückgewinnen · ${lostOpen.length}</button></div>
        ${list}
      </div>
    </section>
    <section class="action-card new tour-pilot"><div class="action-source">Vorschlag</div><h3>4 Wochen, eine Tour.</h3>
      <div class="tour-pilot-grid"><div><b>Wir machen</b><p>Jede Woche Kandidaten für eine Tour, ausgewählt und begründet.</p></div><div><b>Sie machen</b><p>Kandidaten ansprechen und kurz zurückmelden: passt oder passt nicht.</p></div><div><b>Gemeinsam festlegen</b><p>Was nach 4 Wochen als Erfolg zählt.</p></div></div></section>`;
}

function tourLog(c, reason, effect){
  state.tour.log.forEach(l=>l.isNew=false);
  state.tour.log.unshift({text:`KW ${state.tour.week} · „${reason}“ bei ${c.name} → ${effect}`, isNew:true});
}

function tourReject(c, reason){
  const t=state.tour, r=t.rules;
  let effect = reason==='Kennen wir schon' ? 'Wird nicht erneut vorgeschlagen' : 'Hinweis gespeichert';
  if(reason==='Zu klein'){ r.minOrder=Math.max(r.minOrder, Math.ceil(tourMid(c)/10)*10+10); t.changed.add('minOrder'); effect=`Mindestbestellung angehoben auf ${r.minOrder} €/Woche`; }
  if(reason==='Zu weit'){ r.maxDetour=Math.max(0, Math.min(r.maxDetour, c.detour-1)); t.changed.add('maxDetour'); effect=`Maximaler Umweg verringert auf ${r.maxDetour} Min`; }
  if(reason==='Falscher Kundentyp'){ t.types.delete(c.type); t.changed.add('types'); effect=`${c.type} vorerst nicht mehr vorschlagen`; }
  if(['Zu klein','Zu weit','Falscher Kundentyp'].includes(reason)) t.learned.push(effect);
  t.status[c.id]={kind:'rejected', reason};
  t.rejecting=null;
  tourLog(c, reason, effect);
}

function tourClick(e){
  const el=e.target.closest('[data-tour-tab],[data-tour-contact],[data-tour-reject],[data-tour-reason],[data-tour-end],[data-tour-week],[data-tour-sim],[data-tour-reset]');
  if(!el) return false;
  const t=state.tour, d=el.dataset, find=id=>[...TOUR.candidates[50],...TOUR.candidates[51],...TOUR.lost].find(c=>c.id===id);
  if(d.tourTab) t.tab=d.tourTab;
  else if(d.tourContact) t.status[d.tourContact]={kind:'contacted', by:d.by};
  else if(d.tourReject) t.rejecting=d.tourReject;
  else if(d.tourReason) tourReject(find(d.id), d.tourReason);
  else if(d.tourEnd){ t.status[d.tourEnd]={kind:'ended'}; tourLog(find(d.tourEnd), 'Bewusst beendet', 'Wird nicht mehr vorgeschlagen'); }
  else if(d.tourWeek){ t.week=51; t.tab='new'; t.rejecting=null; }
  else if(d.tourSim) t.sim=true;
  else if(d.tourReset) state.tour=freshTour();
  render(false);
  return true;
}

document.addEventListener('change',e=>{
  const el=e.target, d=el.dataset, t=state.tour;
  if(d.tourRule){ t.rules[d.tourRule]=Math.max(d.tourRule==='perWeek'?1:0, Math.round(Number(el.value))||0); t.changed.delete(d.tourRule); }
  else if(d.tourType){ t.types[el.checked?'add':'delete'](d.tourType); t.changed.delete('types'); }
  else if(d.tourSelect!==undefined) t.tourIdx=Number(el.value);
  else return;
  render(false);
});

function clearDemoTimers(){
  if(state.orderTimer){clearTimeout(state.orderTimer);state.orderTimer=null;}
  if(state.voiceTimer){clearTimeout(state.voiceTimer);state.voiceTimer=null;}
}

function scheduleActiveDemo(){
  clearDemoTimers();
  if((state.view==='whatsapp'||state.view==='email') && state.orderStep<5){
    state.orderTimer=setTimeout(()=>{state.orderStep+=1;render(false);},3000);
  }
  if(state.view==='phone' && state.voiceStep<VOICE_TURNS.length-1){
    state.voiceTimer=setTimeout(()=>{state.voiceStep+=1;render(false);},3000);
  }
}

function render(resetScroll=false){
  $$('.nav-item[data-view]').forEach(el=>el.classList.toggle('active',el.dataset.view===state.view));
  $('#salesActionBadge').classList.toggle('hidden',!state.activeCampaign);
  let html = '';
  if(state.view==='home') html=homeHTML();
  else if(state.view==='bestellungen') html=bestellungenHTML();
  else if(state.view==='vertrieb') html=vertriebHTML();
  else if(state.view==='whatsapp' || state.view==='email') html=orderHTML(state.view);
  else if(state.view==='phone') html=phoneHTML();
  else if(state.view==='customer') html=customerHTML();
  else if(state.view==='opportunities') html=opportunitiesHTML();
  else if(state.view==='actions') html=actionsHTML();
  else if(state.view==='decisions') html=decisionsHTML();
  else if(state.view==='history') html=historyHTML();
  else if(state.view==='kunden-tour') html=tourHTML();
  $('#workspace').innerHTML = html;
  if(resetScroll) window.scrollTo({top:0,behavior:'auto'});
  if(history.state?.view!==state.view) history.pushState({view:state.view}, '', '#'+state.view); // re-renders on the same page don't add history entries
  scheduleActiveDemo();
}

function navigate(view){
  if(!VIEW_META[view]) return;
  state.view=view;
  if(view==='whatsapp'||view==='email') state.orderStep=0;
  if(view==='phone') state.voiceStep=0;
  render(true);
  $('#sidebar').classList.remove('show');
}

function evidenceTable(rows){
  return `<div class="evidence-table"><div class="evidence-row head"><span>Signal</span><span>Wert / Basis</span><span>Einordnung</span></div>${rows.map(r=>`<div class="evidence-row"><span>${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span></div>`).join('')}</div>`;
}

function openModal({eyebrow,title,recognized,evidence,question,discovery,canLaunch=false,chart=''}){
  $('#modalEyebrow').textContent=eyebrow;
  $('#modalTitle').textContent=title;
  $('#modalBody').innerHTML = `
    <div class="intel-modal-lead"><p>${recognized}</p>${chart || ''}</div>
    <div class="intel-modal-question"><span>Entscheidung</span><strong>${question}</strong></div>
    <div class="decision-options">${canLaunch?`<button class="btn teal" data-launch-sales>Vertriebsaktion starten</button><button class="btn">Einkauf prüfen</button><button class="btn">Beobachten</button><button class="btn danger-soft">Nicht relevant</button>`:`<button class="btn">Prüfen</button><button class="btn">Beobachten</button><button class="btn danger-soft">Nicht relevant</button>`}</div>
    <div class="intel-evidence-toggle"><button class="btn small" data-rechenweg>Beleg / Datenbasis ansehen</button></div>
    <div class="intel-evidence hidden" id="intelEvidence">${evidenceTable(evidence)}<p>Im echten Einsatz würden Datenquelle, Zeitraum, Filter und Berechnung für den Fall sichtbar dokumentiert.</p></div>
    ${canLaunch?`<p class="intel-after-note">Eine Vertriebsaktion erscheint erst nach Ihrer Freigabe beim zuständigen Vertrieb.</p>`:''}`;
  $('#modalBackdrop').classList.remove('hidden');
  $('#modal').classList.remove('hidden');
}

function closeModal(){ $('#modalBackdrop').classList.add('hidden'); $('#modal').classList.add('hidden'); }

function openOpportunity(id){
  const o=OPPORTUNITIES.find(x=>x.id===id); if(!o) return;
  openModal({eyebrow:o.detail.eyebrow,title:o.detail.title,recognized:o.detail.recognized,evidence:o.detail.evidence,question:o.detail.question,discovery:o.detail.discovery});
}

function openIntel(id){
  const c=INTELLIGENCE_CASES[id]; if(!c)return;
  openModal({eyebrow:`GESCHÄFTSFÜHRUNG · ${c.mode==='hypothesis'?'HYPOTHESE':'BEISPIEL'}`,title:c.title,recognized:c.recognized,evidence:c.evidence,question:c.question,discovery:c.discovery,canLaunch:!!c.canLaunch,chart:INTEL_CHARTS[id]?INTEL_CHARTS[id]():''});
}

function openHistory(id){
  const h = id==='live' ? {date:'heute',case:'Brand X Bestand',decision:'Brand X vier Wochen aktiv verkaufen',owner:'Geschäftsführung',result:state.campaignProgress?'+€18k Umsatz · Bestand −14 %':'läuft'} : HISTORY[Number(id)];
  if(!h)return;
  $('#modalEyebrow').textContent='ENTSCHEIDUNGSHISTORIE';
  $('#modalTitle').textContent=h.case;
  $('#modalBody').innerHTML=`<div class="detail-stage"><div class="detail-stage-label">AUSGANGSLAGE</div><p>Wolke hat einen wirtschaftlich auffälligen Fall mit Beleg zur Prüfung vorgelegt.</p></div><div class="detail-stage"><div class="detail-stage-label">ENTSCHEIDUNG</div><h4>${h.decision}</h4><p>Verantwortlich: ${h.owner} · ${h.date}</p></div><div class="detail-stage"><div class="detail-stage-label">WARUM?</div><p>Die Entscheidung und ihre Begründung bleiben Teil der Historie. Sie kann später gegen das Ergebnis geprüft werden.</p></div><div class="detail-stage"><div class="detail-stage-label">ERGEBNIS</div><h4>${h.result}</h4><p>Das Ergebnis wird nicht als „KI hatte recht“ verstanden, sondern als beobachtete Wirkung einer menschlichen Entscheidung.</p></div>`;
  $('#modalBackdrop').classList.remove('hidden'); $('#modal').classList.remove('hidden');
}

function showRechenweg(){
  const box=$('#intelEvidence');
  if(!box) return;
  box.classList.toggle('hidden');
  const btn=$('[data-rechenweg]');
  if(btn) btn.textContent=box.classList.contains('hidden')?'Beleg / Datenbasis ansehen':'Beleg ausblenden';
}

function launchSalesAction(){
  state.activeCampaign=true;
  closeModal();
  $('#salesActionBadge').classList.remove('hidden');
  navigate('actions');
}

function resetDemo(){
  clearDemoTimers();state.orderStep=0;state.voiceStep=0;state.activeCampaign=false;state.campaignProgress=0;state.dismissedCases.clear();state.intelMode='clear';state.tour=freshTour();
  closeModal();navigate('home');
}

document.addEventListener('click',e=>{
  const view=e.target.closest('[data-view]'); if(view){navigate(view.dataset.view);return;}
  const toggle=e.target.closest('[data-toggle]'); if(toggle){const g=toggle.closest('.nav-group');g.classList.toggle('open');toggle.setAttribute('aria-expanded',String(g.classList.contains('open')));return;}
  const order=e.target.closest('[data-order]'); if(order){if(order.dataset.order==='restart'){state.orderStep=0;render(false);}return;}
  const opp=e.target.closest('[data-opportunity]'); if(opp){openOpportunity(opp.dataset.opportunity);return;}
  const intelMode=e.target.closest('[data-intel-mode]'); if(intelMode){state.intelMode=intelMode.dataset.intelMode;render(false);return;}
  const intel=e.target.closest('[data-intel]'); if(intel){openIntel(intel.dataset.intel);return;}
  const hist=e.target.closest('[data-history]'); if(hist){openHistory(hist.dataset.history);return;}
  if(e.target.closest('[data-rechenweg]')){showRechenweg();return;}
  if(e.target.closest('[data-launch-sales]')){launchSalesAction();return;}
  if(e.target.closest('[data-progress-campaign]')){state.campaignProgress=1;render(false);return;}
  if(e.target.id==='resetDemo'||e.target.closest('#resetDemo')){resetDemo();return;}
  if(tourClick(e)) return;
});

$('#modalClose').addEventListener('click',closeModal);
$('#modalBackdrop').addEventListener('click',closeModal);
$('#mobileMenu').addEventListener('click',()=>$('#sidebar').classList.toggle('show'));
window.addEventListener('popstate',e=>{
  if(e.state&&e.state.view){
    state.view=e.state.view;
    if(state.view==='whatsapp'||state.view==='email') state.orderStep=0;
    if(state.view==='phone') state.voiceStep=0;
    render(true);
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});

state.view=VIEW_META[location.hash.slice(1)] ? location.hash.slice(1) : 'home'; // deep links like #kunden-tour
history.replaceState({view:state.view}, '', '#'+state.view);
render(true);
