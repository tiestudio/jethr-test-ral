# Calcolatore RAL → Netto — Documento di riferimento

Riferimento tecnico per il build. Spiega **ogni voce** trattenuta dal lordo,
la sua base di calcolo, l'aliquota e la fonte. Le stesse spiegazioni alimentano
i tooltip in pagina.

> **Caso modellato:** impiegato a tempo indeterminato, residente a Milano,
> nessuna agevolazione, nessun familiare a carico. Anno fiscale 2025 (di default;
> il 2026 è selezionabile e cambia il 2° scaglione IRPEF).

---

## La pipeline in sintesi

La RAL non si tassa "tutta insieme": passa attraverso una cascata in ordine preciso.

```
RAL (lordo annuo)
 └─ (1) − Contributi INPS 9,19%            → IMPONIBILE FISCALE
          └─ (2) IRPEF lorda a scaglioni
                  └─ (3) − Detrazioni lavoro dipendente
                  └─ (4) − Ulteriore detrazione (cuneo)   → IRPEF NETTA
 └─ (5) − Addizionale regionale (Lombardia)
 └─ (6) − Addizionale comunale (Milano)
 = NETTO ANNUO  →  / mensilità = NETTO MENSILE
```

---

## 1. Contributi previdenziali INPS (a carico del dipendente)

- **Base:** RAL (imponibile previdenziale).
- **Aliquota:** **9,19%** (settore privato, Fondo Pensioni Lavoratori Dipendenti).
  L'aliquota complessiva IVS è del 33%: il 23,81% è a carico del datore, il 9,19%
  è trattenuto in busta paga al dipendente.
- **Output:** `Imponibile fiscale = RAL − contributi INPS`. È la base di tutto il resto.
- **Semplificazioni:** ignorata l'aliquota aggiuntiva dell'1% oltre la prima fascia
  di retribuzione pensionabile (~55.008 €/anno) e il massimale contributivo
  (~120k), rilevanti solo per redditi alti.
- **Fonti (ufficiali):**
  - INPS — pagina istituzionale "Aliquote contributive" (conferma l'aliquota IVS complessiva del 33% per il Fondo Pensioni Lavoratori Dipendenti): https://www.inps.it/it/it/inps-comunica/diritti-e-obblighi-in-materia-di-sicurezza-sociale-nell-unione-e/per-le-imprese/aliquote-contributive.html
  - INPS — Circolare n. 27 del 30/01/2025 (comunica le aliquote contributive per l'anno, incluso lo split 9,19% dipendente / 23,81% datore): https://www.inps.it/it/it/inps-comunica/atti/circolari-messaggi-e-normativa/dettaglio.circolari-e-messaggi.2025.01.circolare-numero-27-del-30-01-2025_14807.html — apri "Scarica il documento" nella pagina per il PDF con la tabella completa.

## 2. IRPEF lorda (imposta progressiva a scaglioni)

- **Base:** imponibile fiscale.
- **Meccanismo:** ogni aliquota si applica **solo alla porzione di reddito** che
  ricade nello scaglione, non a tutto il reddito.
- **Scaglioni 2025:**

  | Scaglione            | Aliquota |
  |----------------------|----------|
  | fino a 28.000 €      | 23%      |
  | 28.000 – 50.000 €    | 35%      |
  | oltre 50.000 €       | 43%      |

- **Novità 2026:** il secondo scaglione (28.000–50.000) scende dal 35% al **33%**.
- **Fonti (ufficiali):**
  - Normattiva (Gazzetta Ufficiale) — Legge 30 dicembre 2024, n. 207, art. 1, commi 2–9 (testo di legge, fonte primaria): https://www.normattiva.it/eli/stato/LEGGE/2024/12/30/207/ORIGINAL
  - Agenzia delle Entrate — "Aliquote e calcolo dell'Irpef" (scheda esplicativa): https://www.agenziaentrate.gov.it/portale/imposta-sul-reddito-delle-persone-fisiche-irpef-/aliquote-e-calcolo-dell-irpef

## Le detrazioni: sconto sull'imposta, non sul reddito

Concetto chiave, da tenere presente prima delle formule. Le detrazioni **non
sono una tassa e non riducono il reddito**: riducono l'**imposta già calcolata**.
Agiscono in un punto solo della pipeline — tra IRPEF lorda e IRPEF netta:

```
IRPEF lorda (aliquote sul reddito)
   − detrazioni                        ← qui, e solo qui
   = IRPEF netta (quello che paghi davvero)
```

Per questo nel calcolatore le detrazioni **non** compaiono come riga negativa a sé:
sono già dentro l'IRPEF netta. Mostrarle di nuovo come voce sottratta significherebbe
contarle due volte. Le riportiamo solo come **sotto-voce informativa** (in grigio,
indentata, senza segno meno) per spiegare *perché* l'IRPEF netta è più bassa della lorda.

Analogia: è uno sconto in cassa. Prezzo pieno (IRPEF lorda) − sconto (detrazioni)
= prezzo pagato (IRPEF netta). Lo sconto è scritto sullo scontrino per trasparenza,
ma non lo si sottrae una seconda volta dal totale.

Nel caso-tipo (RAL 40.000 €, reddito 36.324 €) lo "sconto" totale è **1.646,83 €**,
somma di due detrazioni distinte descritte qui sotto.

## 3. Detrazione da lavoro dipendente (art. 13 TUIR)

Prima delle due componenti. Parte da un massimo e **decresce** man mano che il reddito
sale, fino ad azzerarsi a 50.000 €. Formule 2025 per fascia di reddito:

- **fino a 15.000 €:** 1.955 € fissi (minimo garantito 690 €).
- **15.000 – 28.000 €:** `1.910 + 1.190 × [(28.000 − reddito) / 13.000]`
- **28.000 – 50.000 €:** `1.910 × [(50.000 − reddito) / 22.000]`
- **oltre 50.000 €:** nessuna detrazione.
- **Maggiorazione:** +65 € se il reddito è tra 25.000 e 35.000 €.

**Esempio (reddito 36.324 €)** → fascia 28.000–50.000:
`1.910 × [(50.000 − 36.324) / 22.000] = 1.910 × 0,6216 =` **1.187,33 €**.
(Il reddito è > 35.000, quindi la maggiorazione di 65 € non si applica.)

- **Fonti (ufficiali):**
  - Agenzia delle Entrate — Circolare n. 4/E del 16/05/2025, "Novità in materia d'imposta sul reddito delle persone fisiche (IRPEF) e sulla tassazione dei redditi di lavoro dipendente" (illustra le formule per fascia e la maggiorazione di 65 €): https://www.agenziaentrate.gov.it/portale/documents/20143/8410823/Circolare+lavoro+dipendente+LB2025+DD+IRPEF+n.+4+del+16+maggio+2025.pdf/36979eaa-9fc5-a4ec-a7aa-136497c53f91
  - Normativa: art. 13 TUIR (DPR 917/1986), come modificato dalla L. 207/2024.

## 4. Ulteriore detrazione — taglio del cuneo 2025 (redditi 20.000–40.000)

Seconda componente, introdotta dalla Legge di Bilancio 2025. Anch'essa decresce e
sparisce del tutto oltre i 40.000 €:

- **20.000 – 32.000 €:** 1.000 € fissi.
- **32.000 – 40.000 €:** `1.000 × [(40.000 − reddito) / 8.000]` (decrescente).
- **oltre 40.000 €:** azzerata.

**Esempio (reddito 36.324 €)** → fascia 32.000–40.000:
`1.000 × [(40.000 − 36.324) / 8.000] = 1.000 × 0,4595 =` **459,50 €**.

- **Fonti (ufficiali):**
  - Agenzia delle Entrate — stessa Circolare n. 4/E del 16/05/2025, sezione "riduzione del cuneo fiscale" (art. 1, commi 4–9, L. 207/2024): https://www.agenziaentrate.gov.it/portale/documents/20143/8410823/Circolare+lavoro+dipendente+LB2025+DD+IRPEF+n.+4+del+16+maggio+2025.pdf/36979eaa-9fc5-a4ec-a7aa-136497c53f91

### Come si arriva a 1.646,83 €

Le due detrazioni si **sommano**. Nel caso-tipo cadono entrambe nella loro fascia
decrescente:

| Componente                        | Importo     |
|-----------------------------------|-------------|
| Detrazione lavoro dipendente      | 1.187,33 €  |
| Ulteriore detrazione (cuneo)      | 459,50 €    |
| **Totale detrazioni**             | **1.646,83 €** |

Da cui: **IRPEF netta = 9.353,40 (lorda) − 1.646,83 = 7.706,57 €** (mai < 0).

Al variare della RAL cambiano entrambe: salendo verso 50k la prima si assottiglia,
oltre 40k la seconda sparisce, sotto 28k la prima usa una formula più generosa.

### Nota — bonus/somma esente sotto i 20.000 €
Per redditi ≤ 20.000 € spetta un bonus in busta paga esente da imposte (una % del
reddito da lavoro). **Non modellato** perché fuori dal caso-tipo di un impiegato a
Milano. Da menzionare come semplificazione consapevole in interview.
Fonte (ufficiale): Agenzia delle Entrate, Circolare n. 4/E del 16/05/2025, stessa sezione cuneo fiscale citata sopra.

## 5. Addizionale regionale IRPEF — Lombardia

- **Base:** imponibile fiscale. Progressiva sugli stessi scaglioni IRPEF.
- **Aliquote Lombardia:**

  | Scaglione            | Aliquota |
  |----------------------|----------|
  | 0 – 15.000 €         | 1,23%    |
  | 15.001 – 28.000 €    | 1,58%    |
  | 28.001 – 50.000 €    | 1,72%    |
  | oltre 50.000 €       | 1,73%    |

- **Fonte:** Regione Lombardia (art. 72, l.r. 10/2003):
  https://www.regione.lombardia.it/bollo-auto-e-tributi-regionali/red-addizionale-regionale-irpef

## 6. Addizionale comunale IRPEF — Milano

- **Base:** imponibile fiscale.
- **Aliquota:** **0,80%** (aliquota unica).
- **Esenzione:** imponibile fino a 23.000 € → non dovuta.
- **Fonte (ufficiale):** Comune di Milano — Centro Supporto, "Qual è l'aliquota dell'addizionale comunale Irpef?":
  https://servizicrm.comune.milano.it/centro-supporto/KA-01934/Aliquota-addizionale-comunale-IRPEF

> **Scelta di modello:** le addizionali si versano di fatto l'anno successivo.
> Includerle o meno nel "netto annuo" è una scelta legittima. Il calcolatore le
> **esclude di default** (allineandosi all'esempio ufficiale dei 40k e alla
> maggioranza dei calcolatori online), ma offre un interruttore direttamente
> nella schermata dei risultati per includerle e vedere l'impatto (~824 € sul
> caso RAL 40.000 €) — gestito dal flag `includiAddizionali` in config.

---

## Netto finale

```
Netto annuo   = RAL − contributi INPS − IRPEF netta − addizionali
Netto mensile = Netto annuo / mensilità (12 o 13)
```

**Vista mensile:** dividere per 12 dà la media mensile (13ª spalmata); dividere per
13 approssima il cedolino reale. È un parametro, non un dato: da dichiarare in UI.

---

## Ancora di validazione (RAL 40.000 €, 2025)

Se il motore restituisce questi valori, la logica è corretta:

| Voce                     | Valore atteso |
|--------------------------|---------------|
| Contributi INPS (9,19%)  | 3.676,00 €    |
| Imponibile fiscale       | 36.324,00 €   |
| IRPEF lorda              | 9.353,40 €    |
| Detrazione lavoro dip.   | 1.187,33 €    |
| Ulteriore detrazione     | 459,50 €      |
| **IRPEF netta**          | **7.706,57 €**|
| Add. regionale Lombardia | 533,07 €      |
| Add. comunale Milano     | 290,59 €      |
| **Netto annuo**          | **27.793,76 €**|

L'IRPEF netta (7.706,57 €) e il netto senza addizionali (28.617,43 €) coincidono
con l'esempio pubblicato da GEPS e Moneyfarm.

Riscontro incrociato (verifica numerica indipendente, non fonte normativa —
le formule ufficiali restano quelle citate nelle sezioni 1–4):
- Moneyfarm — tassazione stipendio 2025: https://blog.moneyfarm.com/it/finanza-personale/tassazione-stipendio-come-funziona/
- GEPS — busta paga 2025: https://www.geps.it/cosa-cambia-nel-2025-nella-busta-paga-dei-lavoratori-fra-conferme-e-novita-9103/

---

## Elenco semplificazioni (da dichiarare nel README e in interview)

1. reddito complessivo ≈ imponibile fiscale (no altri redditi/oneri deducibili)
2. contratto a tempo indeterminato, nessuna agevolazione
3. nessun familiare a carico
4. aliquota INPS aggiuntiva 1% (oltre ~55.008 € di RAL) e massimale contributivo
   (~120.000 €/anno) ignorati
5. bonus esente sotto i 20.000 € di reddito (~22.024 € di RAL) non modellato
6. addizionali: modellate solo Milano/Lombardia (le aliquote sono parametri)
7. addizionali imputate all'anno corrente (non all'anno di versamento effettivo)
8. dal 2026, il meccanismo di "sterilizzazione" del beneficio della riduzione
   IRPEF per redditi complessivi sopra 200.000 € non è modellato
