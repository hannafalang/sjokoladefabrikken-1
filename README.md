# SjokoDesigneren – Sjokoladefabrikken

Studentprototype i IS-219 Digitalisering og tjenestedesign (UiA, høsten 2026), gruppe 16.
Kunden kan designe sin egen sjokoladeplate, få forslag fra Smaksprofessoren og se platen og prisen før bestilling.

Prototypen: https://hannafalang.github.io/sjokoladefabrikken-1/

## Filer

- `index.html`, `app.js`, `styles.css` – designsiden (sjokolade, topping, allergenfilter, Smaksprofessoren, bilde/hilsen i 3D, innpakning)
- `bestilling.html`, `bestilling.js` – bestillingssiden (henting/levering og demo-betaling)
- `assets/` – logo og bilder
- `tests/relief.test.cjs` – tester for 3D-relieffet (`npm test`)

Siden er statisk og kan åpnes direkte i nettleseren.

## Viktig

- Priser, vekt og allergener er **eksempeldata**. De må avklares med Sjokoladefabrikken.
- Smaksprofessoren er regelbasert (ikke KI). Den har hurtigvalg (Søtt og salt, Til barn, Overrask meg …), forklarer hvorfor smakene passer sammen, og følger allergenfilteret og allergener kunden skriver om, for eksempel «noe søtt uten nøtter».
- Ingen bestilling eller betaling blir sendt.

## Endringer etter brukertestene

- «Smågodt» heter nå «topping».
- Allergenfilteret er alltid synlig øverst i steg 2. Toppinger som ikke passer med filteret, fjernes fra platen.
- Alle toppinger har allergenopplysninger (eksempeldata).
- På mobil vises totalpris og allergener hele tiden over platen, og prisendringen vises når man legger til topping.
- Smaksprofessoren er alltid synlig i steg 2, med hurtigvalg og forklaringer.
- Toppingene fordeles jevnt over hele platen.
- Bestillingssiden viser platen fra begge sider (forside med bilde/hilsen, bakside med topping), og hilsenen står i oppsummeringen.
- Totalprisen vises rett under platen i forhåndsvisningen, også på PC.
- Prisoversikt, eksempelvekt, levering og demo-betaling.
