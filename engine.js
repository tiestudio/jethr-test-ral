/**
 * engine.js — Motore di calcolo RAL → Netto
 * -----------------------------------------------------------------------------
 * Funzione PURA: riceve (RAL, config) e restituisce un oggetto con TUTTE le voci
 * intermedie, non solo il netto. Serve a:
 *   1. mostrare in pagina "tutte le voci trattenute al lordo" (richiesta del task)
 *   2. alimentare i tooltip (ogni voce sa la sua base, aliquota, importo)
 *   3. debuggare e validare contro calcolatori esterni
 *
 * Nessuna dipendenza, nessuno stato globale: entra un numero, esce un breakdown.
 */

// --- Helper: IRPEF a scaglioni (usato sia per IRPEF sia per addizionale reg.) ---
function calcolaAScaglioni(imponibile, scaglioni) {
  let imposta = 0;
  let precedente = 0;
  const dettaglio = [];

  for (const s of scaglioni) {
    const tetto = s.soglia === null ? Infinity : s.soglia;
    if (imponibile <= precedente) break;
    const quota = Math.min(imponibile, tetto) - precedente; // parte di reddito in questo scaglione
    const importo = quota * s.aliquota;
    imposta += importo;
    dettaglio.push({
      da: precedente,
      a: s.soglia,
      aliquota: s.aliquota,
      baseTassata: quota,
      importo,
    });
    precedente = tetto;
  }
  return { imposta, dettaglio };
}

// --- Detrazione da lavoro dipendente (art. 13 TUIR) ---
function calcolaDetrazioneLavoro(reddito, cfg) {
  const d = cfg.detrazioniLavoro;
  let importo;

  if (reddito <= d.fasciaBassa.limite) {
    importo = d.fasciaBassa.importo; // fisso 1.955
  } else if (reddito <= d.fasciaMedia.limite) {
    // 1.910 + 1.190 * (28.000 - reddito) / 13.000
    importo =
      d.fasciaMedia.base +
      d.fasciaMedia.extra * ((d.fasciaMedia.riferimento - reddito) / d.fasciaMedia.divisore);
  } else if (reddito <= d.fasciaAlta.limite) {
    // 1.910 * (50.000 - reddito) / 22.000
    importo = d.fasciaAlta.base * ((d.fasciaAlta.riferimento - reddito) / d.fasciaAlta.divisore);
  } else {
    importo = 0; // oltre 50.000 → nessuna detrazione
  }

  // Maggiorazione di 65€ per redditi tra 25.000 e 35.000
  const m = d.maggiorazione65;
  if (reddito > m.da && reddito <= m.a) importo += m.importo;

  // Minimo garantito (non oltre 50.000)
  if (reddito > d.fasciaBassa.limite && reddito <= d.fasciaAlta.limite) {
    importo = Math.max(importo, d.fasciaBassa.minimo);
  }

  return Math.max(0, importo);
}

// --- Ulteriore detrazione / taglio cuneo 2025 (redditi 20.000–40.000) ---
function calcolaUlterioreDetrazione(reddito, cfg) {
  const u = cfg.ulterioreDetrazione;
  if (reddito <= u.da || reddito > u.a) return 0; // fuori fascia
  if (reddito <= u.aFissa) return u.importoFisso; // fisso 1.000
  // decrescente: 1.000 * (40.000 - reddito) / 8.000
  return u.importoFisso * ((u.riferimento - reddito) / u.divisore);
}

// --- Addizionale comunale (aliquota unica con esenzione) ---
function calcolaAddizionaleComunale(imponibile, comunale) {
  if (imponibile <= comunale.esenzioneFinoA) return 0;
  return imponibile * comunale.aliquota;
}

// =============================================================================
// FUNZIONE PRINCIPALE
// =============================================================================
function calcolaNetto(ral, cfg) {
  // 1) Contributi INPS a carico del dipendente (base: RAL)
  const contributiInps = ral * cfg.inps.aliquotaDipendente;

  // 2) Imponibile fiscale = RAL - contributi
  const imponibileFiscale = ral - contributiInps;

  // Per il caso semplificato: reddito complessivo ≈ imponibile fiscale
  const redditoComplessivo = imponibileFiscale;

  // 3) IRPEF lorda a scaglioni
  const scaglioniIrpef = cfg.irpef[cfg.anno];
  const { imposta: irpefLorda, dettaglio: dettaglioIrpef } = calcolaAScaglioni(
    imponibileFiscale,
    scaglioniIrpef
  );

  // 4) Detrazioni
  const detrazioneLavoro = calcolaDetrazioneLavoro(redditoComplessivo, cfg);
  const ulterioreDetrazione = calcolaUlterioreDetrazione(redditoComplessivo, cfg);
  const detrazioniTotali = detrazioneLavoro + ulterioreDetrazione;

  // 5) IRPEF netta (mai negativa)
  const irpefNetta = Math.max(0, irpefLorda - detrazioniTotali);

  // 6) Addizionali
  const { imposta: addRegionale, dettaglio: dettaglioAddReg } = calcolaAScaglioni(
    imponibileFiscale,
    cfg.addizionali.regionale.scaglioni
  );
  const addComunale = calcolaAddizionaleComunale(imponibileFiscale, cfg.addizionali.comunale);
  const addizionaliTotali = cfg.includiAddizionali ? addRegionale + addComunale : 0;

  // 7) Netto annuo e mensile
  const nettoAnnuo = ral - contributiInps - irpefNetta - addizionaliTotali;
  const nettoMensile = nettoAnnuo / cfg.mensilita;

  // Totale trattenute (tutto ciò che se ne va dal lordo)
  const totaleTrattenute = contributiInps + irpefNetta + addizionaliTotali;

  return {
    input: { ral, anno: cfg.anno, mensilita: cfg.mensilita },
    contributiInps,
    imponibileFiscale,
    irpef: {
      lorda: irpefLorda,
      dettaglioScaglioni: dettaglioIrpef,
      detrazioneLavoro,
      ulterioreDetrazione,
      netta: irpefNetta,
    },
    addizionali: {
      regionale: addRegionale,
      dettaglioRegionale: dettaglioAddReg,
      comunale: addComunale,
      totale: addizionaliTotali,
      incluse: cfg.includiAddizionali,
    },
    totaleTrattenute,
    nettoAnnuo,
    nettoMensile,
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    calcolaNetto,
    calcolaAScaglioni,
    calcolaDetrazioneLavoro,
    calcolaUlterioreDetrazione,
  };
}
