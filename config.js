/**
 * config.js — Parametri fiscali del calcolatore RAL → Netto
 * -----------------------------------------------------------------------------
 * Ogni valore qui dentro è un PARAMETRO, non una costante nascosta nel codice.
 * Questo è il punto: le "semplificazioni" del task diventano scelte esplicite e
 * modificabili. La UI dei settings non fa altro che esporre questo oggetto.
 *
 * NOTA sulle assunzioni NON parametrizzate (dichiarate, non esposte come knob):
 *   - Impiegato a tempo indeterminato
 *   - Nessuna agevolazione particolare (no impatriati, no bonus specifici)
 *   - Nessun familiare a carico
 *   - reddito complessivo ≈ imponibile fiscale (RAL - contributi INPS)
 *   - aliquota INPS aggiuntiva 1% (oltre la prima fascia pensionabile) IGNORATA
 *   - massimale contributivo IGNORATO (rileva solo per RAL molto alte)
 *
 * Le fonti di ogni numero sono nel file RIFERIMENTO.md.
 */

const CONFIG = {
  // Anno fiscale selezionato: cambia scaglioni IRPEF (2026 → 2° scaglione 33%)
  anno: "2025",

  // Numero di mensilità usato SOLO per dividere il netto annuo (12 o 13).
  // Non cambia gli importi annui, solo la vista mensile.
  mensilita: 13,

  // Se true, le addizionali regionale/comunale vengono sottratte dal netto.
  // (Di fatto si pagano l'anno successivo: includerle è una scelta di modello.)
  includiAddizionali: false, // default: esclude le addizionali (allineato all'esempio ufficiale 28.617,43 €)

  // --- CONTRIBUTI INPS (quota a carico del dipendente) ---
  inps: {
    aliquotaDipendente: 0.0919, // 9,19% settore privato FPLD
  },

  // --- SCAGLIONI IRPEF (per anno) ---
  // soglia = limite superiore dello scaglione; null = infinito
  irpef: {
    "2025": [
      { soglia: 28000, aliquota: 0.23 },
      { soglia: 50000, aliquota: 0.35 },
      { soglia: null, aliquota: 0.43 },
    ],
    "2026": [
      { soglia: 28000, aliquota: 0.23 },
      { soglia: 50000, aliquota: 0.33 }, // ridotto dal 35% al 33%
      { soglia: null, aliquota: 0.43 },
    ],
  },

  // --- DETRAZIONI DA LAVORO DIPENDENTE (art. 13 TUIR) ---
  // Formule a scaglioni sul reddito complessivo. Valori 2025.
  detrazioniLavoro: {
    fasciaBassa: { limite: 15000, importo: 1955, minimo: 690 },
    // 15.000–28.000: 1.910 + 1.190 * (28.000 - reddito) / 13.000
    fasciaMedia: { limite: 28000, base: 1910, extra: 1190, divisore: 13000, riferimento: 28000 },
    // 28.000–50.000: 1.910 * (50.000 - reddito) / 22.000
    fasciaAlta: { limite: 50000, base: 1910, divisore: 22000, riferimento: 50000 },
    // Maggiorazione di 65€ se reddito tra 25.000 e 35.000
    maggiorazione65: { da: 25000, a: 35000, importo: 65 },
  },

  // --- ULTERIORE DETRAZIONE / TAGLIO CUNEO 2025 (redditi 20.000–40.000) ---
  ulterioreDetrazione: {
    da: 20000,
    aFissa: 32000, // fino a 32.000 → importo fisso
    a: 40000, // fino a 40.000 → decrescente, poi azzerata
    importoFisso: 1000,
    divisore: 8000, // 1.000 * (40.000 - reddito) / 8.000
    riferimento: 40000,
  },

  // --- ADDIZIONALI LOCALI ---
  // Default: Milano / Lombardia. Sono PARAMETRI: si modellano le aliquote,
  // non si promette copertura di tutti i comuni/regioni d'Italia.
  addizionali: {
    // Regionale Lombardia, progressiva a scaglioni (stesse soglie IRPEF)
    regionale: {
      nome: "Lombardia",
      scaglioni: [
        { soglia: 15000, aliquota: 0.0123 },
        { soglia: 28000, aliquota: 0.0158 },
        { soglia: 50000, aliquota: 0.0172 },
        { soglia: null, aliquota: 0.0173 },
      ],
    },
    // Comunale Milano: aliquota unica con soglia di esenzione
    comunale: {
      nome: "Milano",
      aliquota: 0.008, // 0,80%
      esenzioneFinoA: 23000, // se imponibile ≤ 23.000 → non dovuta
    },
  },
};

// Export compatibile sia con Node (test) sia con <script> nel browser
if (typeof module !== "undefined" && module.exports) {
  module.exports = { CONFIG };
}
