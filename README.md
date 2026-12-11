# Wolke Client Demo v3

Open `index.html` in a browser. No build step and no external dependencies are required.

## Important demo behavior

- WhatsApp, E-Mail and Telefon progress automatically every 3 seconds.
- `Geschäftsführung > Offene Entscheidungen` has the switch **Klar | Dynamisch**. Both modes show the same intelligence cases; only the presentation changes.
- The intelligence page is organised by business category. Bubbles are deliberately short: signal first, explanation after click.
- Open **Brand X / Bestand** and choose **Vertriebsaktion starten**. Only after this explicit management decision does the action appear under `Kunden & Vertrieb > Vertriebsaktionen`.
- Discovery/interview questions are intentionally not shown in the client-facing UI. Use the presenter prompts below.

## Intelligence hypotheses / presenter prompts

### Kunden & Sortiment
- **Sortimentslücken:** Wie erkennen Ihre Vertriebler heute Artikel, die ähnliche Kunden kaufen, ein konkreter Kunde aber nicht? Was wäre ein guter Hinweis statt Rauschen?
- **Kundenveränderung:** Wenn Umsatz fällt, wie unterscheiden Sie Bedarf, Verfügbarkeit, Preis und Sortimentsverschiebung? Wann wäre die Information noch handlungsrelevant?
- **Neue Marke / Produkt:** Wie wählen Sie heute die ersten Kunden für einen neuen Artikel oder eine neue Marke aus? Zentral oder je Vertriebler?
- **Top-3-Kunden:** Wäre eine kleine priorisierte Liste hilfreich oder würde sie als Einmischung empfunden? Wer bestimmt die Kriterien?

### Preis & Marge
- **Margenabweichung:** Wie sehen Sie heute, wenn sich realisierte Marge bei ähnlichem Geschäft unterschiedlich entwickelt? Müssen dafür mehrere Ansichten verbunden werden?
- **Historische Preisreaktion:** Sehen Sie nach Preisänderungen systematisch, wo Menge stabil blieb und wo sie reagierte? Welche Störfaktoren müssten berücksichtigt werden?

### Bestand & Einkauf
- **Kapitalbindung / Slow mover:** Was ist wirtschaftlich wichtiger: Kapitalbindung, Lagerplatz, Abschreibung oder Reichweite? Wann würden Sie aktiv verkaufen statt nur weniger einkaufen?
- **Nachfrage / Wareneingang:** Wo entstehen heute Überraschungen trotz vorhandener Daten? Sind Fehlbestand oder Überbestand das größere Problem? Wie weit im Voraus ist eine Warnung nützlich?

### Angebote & Vertrieb
- **Angebots-Follow-up:** Ist Nachverfolgung überhaupt ein Engpass? Wie wird priorisiert, welches Angebot zuerst nachgefasst wird?

## Lieferung & Vorgänge › Kunden an der Tour (`#kunden-tour`)

Target picture (Zielbild) with sample data. Message: ranked by the client's own customer data, a visible learning loop, and win-back. It is deliberately not a Google-Maps list of businesses.

Demo flow:
- Show **Warum passt das?** on a card. The weight is on the reason, not on the name.
- Click **Passt nicht → Zu weit** on Bistro Yildiz. The card turns grey, a new line appears under *Letzte Rückmeldungen*, and *Maximaler Umweg* under *Ihre Regeln* drops to 8 Min.
- Let the client change **Ihre Regeln** live (suggestions per week, max. detour, minimum order, customer types). The list and the map update. Hidden candidates are counted honestly below the list.
- Click **Nächste Woche ansehen**. KW 51 shows new candidates and states which feedback was applied. Then **Wirkung nach 4 Wochen simulieren**.
- Use the **Zurückgewinnen** tab for lost customers on the tour (no detour).
- Close on the pilot card: 4 weeks, one tour. **Zurücksetzen** restores the start state.

Presenter prompts (deliberately not shown in the UI):
- Wie viele neue Kontakte pro Woche kann Ihr Team realistisch bearbeiten? Lieber wenige gute als viele, die liegen bleiben.
- Wer kümmert sich heute um Neukunden? Fahrer mit Probe, Verkäufer, oder beides?
- Welche Kundentypen sind am profitabelsten, und welche machen eher Ärger (Zahlungsmoral, Kleinstmengen)?
- Ab welchem Bestellwert pro Woche lohnt sich ein zusätzlicher Stopp? Wie viele Minuten darf er kosten?
- Auf welcher Tour hätten Sie am ehesten Platz für weitere Stopps?
- Was ist wichtiger: neue Kunden gewinnen oder verlorene zurückholen?
- Eine feste Wochenliste oder laufend? Am Rechner, auf dem Handy oder per WhatsApp/E-Mail?
- Woran würden Sie nach 4 Wochen erkennen, dass es sich gelohnt hat? (That becomes the shared yardstick for the pilot.)

## Cross-client logic

The cases intentionally cover the recurring hypotheses from the Vinh Loi/AsRopa and GoodLife discussions without forcing every possible feature onto one screen: customer/sales development, owner decisions, price/margin, stock/purchasing, demand, and data-to-decision. Delivery/operative exceptions remain a separate product area.
