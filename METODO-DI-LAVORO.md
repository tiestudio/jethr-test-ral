# Metodo di lavoro — dal brief al prototipo

Documento di riepilogo del processo seguito per costruire il calcolatore
RAL → Netto richiesto dal task Jet HR. Non è un log di prompt, è una
ricostruzione delle **decisioni** prese lungo il percorso — cosa è stato
chiesto, perché, e dove l'output dell'AI è stato verificato, corretto o
respinto invece che accettato passivamente.

L'AI (Claude) è stata usata come **strumento di ricerca e costruzione**:
ha cercato le fonti, scritto il codice, proposto opzioni di design. Le
decisioni di dominio, le correzioni e le richieste di verifica sono mie.

---

## Fase 1 — Comprensione del dominio

**Punto di partenza:** avevo la JD e la task, ma non un quadro chiaro
della logica RAL → netto (quali trattenute, in che ordine, su quale base).

**Cosa ho chiesto:** di spiegarmi il dominio partendo dalla JD e dalla
task, e di costruire un piano di lavoro.

**Output:** ricerca delle normative attuali (scaglioni IRPEF, aliquote
INPS, detrazioni, addizionali Lombardia/Milano), spiegazione della
pipeline RAL → netto, un'ancora numerica di validazione (RAL 40.000 €),
un piano di lavoro in 5 punti.

**Decisione mia:** ho preso il piano come base ma non l'ho eseguito alla
lettera — è servito a fissare i concetti prima di scrivere codice.

---

## Fase 2 — Scelta architetturale: personalizzazione vs semplicità

**Cosa ho proposto:** una pagina principale a pochi campi ma con un
pannello impostazioni per le variabili che cambiano caso per caso, e
tooltip con fonte per ogni voce di trattenuta.

**Perché ho chiesto un parere invece di procedere subito:** il task
avverte esplicitamente di evitare il perfezionismo e i knob "finti" —
volevo un secondo parere su dove sta il limite tra parametro onesto e
copertura promessa-ma-non-mantenuta.

**Output ricevuto:** distinzione tra parametri "veri" (quelli che il
motore usa davvero: RAL, mensilità, anno fiscale, aliquote) e assunzioni
dichiarate ma non parametrizzate (impiegato TI, nessun familiare a
carico) — per evitare dropdown che promettono copertura nazionale non
supportata dal motore.

**Decisione mia:** ho adottato la distinzione e l'ho usata come regola
per tutto il resto del build.

---

## Fase 3 — Motore di calcolo, config, documento di riferimento

**Cosa ho chiesto:** costruire il motore di calcolo separato dalla
configurazione (cioè i parametri come oggetto esplicito, non costanti
nascoste nel codice), e un documento con la spiegazione di ogni voce e
le relative fonti, da usare come riferimento durante il build.

**Verifica fatta:** il motore è stato validato contro l'ancora dei 40.000 €
definita in Fase 1 (IRPEF netta 7.706,57 €, netto annuo 27.793,76 €) —
non ho accettato il codice senza controllo numerico.

---

## Fase 4 — Interfaccia

**Cosa ho chiesto:** costruire la UI (pagina a 2 campi + settings +
tooltip) sopra il motore già validato.

**Scelta di design:** una visualizzazione a cascata ("come si distribuisce
il lordo") come elemento centrale, per rendere visibile la pipeline di
trattenute invece di limitarsi a una tabella.

---

## Fase 5 — Bug report da screenshot

**Cosa ho fatto:** ho testato la UI, fatto uno screenshot e segnalato tre
problemi concreti — separatore delle migliaia mancante sul netto
mensile, riga "detrazioni" disallineata, testo del pannello impostazioni
troppo piccolo.

**Verifica ricevuta:** ogni fix è stato riprodotto e testato prima della
consegna (es. il bug del separatore mancante è stato riprodotto in
isolamento per capire che era un comportamento della locale `it-IT` sui
numeri a 4 cifre, non un errore di formula).

---

## Fase 6 — Tre domande di chiarimento sul concetto "detrazioni"

Questa è la parte che dimostra più chiaramente di aver capito la logica
e non solo copiato l'output:

1. **"Perché le detrazioni non sono in negativo come le altre imposte?"**
   → ho fatto approfondire la differenza tra trattenuta (esce denaro) e
   detrazione (sconto sull'imposta già calcolata).
2. **"Quindi sono escluse dal calcolo iniziale?"**
   → ho fatto correggere l'imprecisione: non sono escluse, agiscono una
   volta sola dentro l'IRPEF netta; se contate due volte il conto sballa.
3. **"Non ho capito come si arriva a 1.646,83 €."**
   → ho richiesto lo svolgimento numerico completo delle due formule
   (detrazione lavoro dipendente + ulteriore detrazione/cuneo) passo per
   passo, con i numeri del caso RAL 40.000 €.

**Perché ha senso documentarlo:** sono esattamente il tipo di domande che
un intervistatore farebbe per capire se conosco la logica dietro al
prototipo o se ho solo eseguito un prompt.

---

## Fase 7 — Riportare la comprensione nel report

**Cosa ho chiesto:** non tenere la spiegazione solo nella chat — farla
confluire nel documento di riferimento, in una forma più chiara, così
resta come materiale di consultazione.

**Richiesta aggiuntiva nello stesso turno:** un dettaglio di stile (font
dei decimali nei riepiloghi) — piccola ma indicativa: ho continuato a
controllare l'output a livello di dettaglio, non solo di sostanza.

---

## Fase 8 — Perché quella riga sta proprio lì

**Cosa ho chiesto:** perché la sotto-voce "detrazioni applicate" si trova
tra IRPEF e addizionale regionale nell'elenco.

**Ragionamento richiesto e ottenuto:** la posizione non è arbitraria —
codifica la relazione "sotto-voce di IRPEF", motivo per cui deve stare
subito dopo quella riga e prima che inizi una voce indipendente.

**Follow-up mio:** ho chiesto di rendere quella relazione più evidente
graficamente (indentazione più marcata) — non mi bastava la spiegazione
verbale, volevo che il layout comunicasse la stessa cosa da solo.

**Risultato:** riquadro tratteggiato rientrato con connettore a gomito,
riga "genitore" senza divisore per segnalare l'attacco visivo.

---

## Fase 9 — Coerenza tra dati mostrati e dati modificabili

**Cosa ho notato:** la chip "anno 2025" in alto era presentata come le
altre ipotesi fisse (impiegato TI, Milano), ma l'anno è in realtà un
parametro modificabile nei settings — un'incoerenza percettiva.

**Verifica fatta prima di rispondere:** è stato controllato nel codice se
la chip si aggiornasse davvero al cambio di parametro (lo faceva già),
isolando quindi il problema come solo visivo, non funzionale.

**Fix:** stile distinto per la chip "live" + click che apre direttamente
il pannello impostazioni sul campo pertinente.

---

## Fase 10 — Controllo qualità delle fonti

**Cosa ho fatto notare:** a parte l'addizionale regionale (sito Regione
Lombardia), tutte le altre fonti citate erano blog non ufficiali —
inadeguato per un criterio di valutazione che cita esplicitamente la
"ricerca delle informazioni rilevanti dalle fonti".

**Ricerca fatta:** sostituzione con fonti istituzionali (INPS, Agenzia
delle Entrate, Normattiva/Gazzetta Ufficiale, Comune di Milano).

**Errore trovato e corretto durante la verifica:** un primo link INPS
scelto come fonte per l'aliquota 9,19% risultava, ad apertura diretta,
un documento diverso (circolare sui piccoli coloni agricoli) — scoperto
solo verificando ogni link una per una invece di fidarsi dello snippet
di ricerca. Sostituito con la pagina istituzionale corretta.

---

## Fase 11 — Controllo di coerenza tra i file

**Cosa ho chiesto:** se `engine.js` e `config.js` (i file standalone
creati in Fase 3) fossero rimasti sincronizzati con la logica dentro
`index.html`, modificata più volte nelle fasi successive.

**Verifica:** confronto esplicito, confermando che la logica di calcolo
è rimasta identica nei due posti (stessi risultati sull'ancora dei 40k),
pur segnalando che i file standalone non riflettono le modifiche di UI
fatte solo nell'HTML.

---

## Fase 12 — Cosa manca prima della consegna

**Cosa ho chiesto:** se l'HTML da solo bastasse per la consegna, secondo
il brief.

**Punto emerso:** il task richiede un **link**, non un file — servono
hosting (GitHub Pages / Vercel / Drive) e rispetto dei vincoli email
(oggetto invariato, task@jethr.com in CC, no allegati).

---

## Fase 13 — Test dei limiti del modello

**Cosa ho chiesto:** se il calcolatore funzionasse solo sotto i 50.000 €
di reddito, ipotizzando che mancassero parametri per le fasce più alte.

**Verifica fatta prima di rispondere:** test del motore su RAL fino a
150.000 € per controllare che le formule (scaglioni IRPEF, addizionale
regionale) si estendessero correttamente — non era un'assunzione, era
un fatto verificabile nel codice.

**Correzione della mia premessa:** il vero limite pratico non è 50.000 €
di RAL ma ~55.000 € (la soglia di legge è sul reddito dopo l'INPS), e le
vere semplificazioni ignorate sopra quella soglia sono altre (aliquota
INPS aggiuntiva, massimale contributivo, sterilizzazione 2026) — già in
parte documentate, una aggiunta in questa fase.

---

## Fase 14 — Warning dinamico per redditi alti

**Cosa ho chiesto:** un avviso quando la RAL supera i 50.000 €, che
elenchi le semplificazioni rilevanti.

**Scelta implementativa:** lista **dinamica**, non statica — mostra solo
le semplificazioni effettivamente rilevanti per la RAL inserita (es. la
nota sul massimale contributivo compare solo sopra i 120.000 €), invece
di un elenco fisso sempre uguale.

**Verifica:** testato su 5 valori di RAL diversi (40k, 51k, 60k, 130k,
250k con anno 2026) per controllare che il numero di voci mostrate
scalasse correttamente.

---

## Fase 15 — Bug report

**Cosa ho segnalato:** il box del warning restava visibile (bordo e
sfondo) anche sotto i 50.000 €, quando solo il testo avrebbe dovuto
sparire.

**Causa individuata:** conflitto di specificità CSS — la regola
`.warn-banner { display: flex }` sovrascriveva il comportamento
predefinito dell'attributo `hidden`. Corretto con una regola esplicita
`.warn-banner[hidden] { display: none }`.

---

## Cosa dimostra questo processo

- **Fase 1–3:** ricerca del dominio prima di scrivere codice, non dopo.
- **Fase 5, 15:** i bug sono stati trovati testando l'output, non dando
  per scontato che fosse corretto.
- **Fase 6, 8, 13:** le domande di comprensione non erano retoriche —
  hanno portato a correggere premesse sbagliate (es. "sono esclusi dal
  calcolo?", "il calcolo si rompe sopra 50k?") prima che diventassero
  errori nel prodotto finale.
- **Fase 9, 10, 11:** controlli di coerenza interna (dati mostrati vs
  modificabili, qualità delle fonti, sincronia tra file) fatti di
  proposito, non richiesti dal task ma utili alla qualità del lavoro.
- **Fase 10:** un errore dell'AI (fonte sbagliata) è stato scoperto
  perché è stata chiesta e fatta la verifica diretta di ogni link, non
  accettato il primo risultato di ricerca.

Il ruolo dell'AI è stato scrivere codice, cercare fonti e proporre
opzioni; il controllo — cosa è corretto, cosa manca, cosa va rifatto —
è rimasto un lavoro mio in ogni fase.
