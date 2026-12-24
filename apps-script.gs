/**
 * Generatore grafiche — collegamento al foglio
 *
 * Installazione (una volta sola):
 *  1. Nel foglio: Estensioni → Apps Script. Cancella il contenuto e incolla questo script.
 *  2. Qui sotto cambia TOKEN con una parola segreta lunga (almeno 20 caratteri) e salva.
 *  3. Distribuisci → Nuova distribuzione → App web. «Esegui come»: Me. «Chi ha accesso»: Chiunque.
 *  4. Autorizza (Avanzate → Vai a … → Consenti). È il tuo stesso script.
 *  5. Ricarica il foglio: compare il menu «Generatore». Scegli «Mostra codice di collegamento»
 *     e incolla il codice nel generatore (modalità «Completa»).
 *
 * Se modifichi lo script dopo la distribuzione: Distribuisci → Gestisci distribuzioni → modifica → Nuova versione.
 *
 * @OnlyCurrentDoc
 */

const TOKEN = "CAMBIA-QUESTA-PAROLA";

/* ------------------------------------------------------------ menu nel foglio */

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Generatore").addItem("Mostra codice di collegamento", "mostraCodice").addToUi();
}

function mostraCodice() {
  const ui = SpreadsheetApp.getUi();
  if (TOKEN === "CAMBIA-QUESTA-PAROLA") { ui.alert("Prima cambia la parola segreta (TOKEN) in cima allo script e salva."); return; }
  const url = ScriptApp.getService().getUrl();
  if (!url) { ui.alert("Prima distribuisci lo script come app web (Distribuisci → Nuova distribuzione → App web)."); return; }
  const html = HtmlService.createHtmlOutput(
    '<p style="font-family:sans-serif;font-size:14px">Copia questo codice e incollalo nel generatore, nel campo «Codice di collegamento».</p>' +
    '<textarea style="width:100%;height:90px;font-size:13px" onclick="this.select()">' + url + "#" + TOKEN + "</textarea>")
    .setWidth(540).setHeight(210);
  ui.showModalDialog(html, "Codice di collegamento");
}

/* ------------------------------------------------------------ app web */

function doGet(e) { return gestisci_((e && e.parameter) || {}); }

function doPost(e) {
  let p = {};
  try { p = JSON.parse(e.postData.contents); } catch (err) {}
  return gestisci_(p);
}

function risposta_(obj) {
  obj.at = new Date().toISOString();
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function gestisci_(p) {
  if (p.token !== TOKEN) return risposta_({ ok: false, error: "parola segreta non valida" });
  const lock = LockService.getScriptLock();
  let bloccato = false;
  try {
    lock.waitLock(20000); bloccato = true;                 // una richiesta alla volta: nessuna scrittura si perde
    const foglio = foglio_(p.gid);
    const col = colonne_(foglio);
    assegnaId_(foglio, col);
    if (p.action === "batch") return risposta_({ ok: true, results: batch_(foglio, col, p.ops || []) });
    return risposta_(operazione_(foglio, col, p));
  } catch (err) {
    return risposta_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    if (bloccato) lock.releaseLock();
  }
}

/* Più operazioni in una richiesta sola. Le «setDone» si scrivono tutte insieme (una sola scrittura della colonna). */
function batch_(foglio, col, ops) {
  const risultati = new Array(ops.length);
  const fatte = [];
  ops.forEach((op, i) => { if (op && op.action === "setDone") fatte.push(i); });
  if (fatte.length) {
    const n = foglio.getLastRow() - 1;
    const ids = n > 0 ? foglio.getRange(2, col.id, n, 1).getDisplayValues() : [];
    const val = n > 0 ? foglio.getRange(2, col.fatta, n, 1).getDisplayValues() : [];
    fatte.forEach(i => {
      const r = ids.findIndex(x => x[0] === ops[i].id);
      if (r < 0) { risultati[i] = { ok: false, error: "riga non trovata (forse è stata eliminata)" }; return; }
      val[r][0] = String(ops[i].done || ""); risultati[i] = { ok: true };
    });
    if (n > 0) foglio.getRange(2, col.fatta, n, 1).setValues(val);
  }
  ops.forEach((op, i) => {
    if (risultati[i]) return;
    try { risultati[i] = operazione_(foglio, col, op || {}); }
    catch (err) { risultati[i] = { ok: false, error: String((err && err.message) || err) }; }
  });
  return risultati;
}

function operazione_(foglio, col, p) {
  switch (p.action) {
    case "list": return { ok: true, rows: righe_(foglio, col) };
    case "add": {
      const r = foglio.getLastRow() + 1;
      scrivi_(foglio, r, col, { city: p.city, ora: p.ora, piazza: p.piazza, fatta: p.done, id: nuovoId_() });
      return { ok: true, row: riga_(foglio, col, r) };
    }
    case "update": {
      const r = trova_(foglio, col, p.id);
      const campi = {};
      for (const k of ["city", "ora", "piazza"]) if (p[k] !== undefined) campi[k] = p[k];
      if (p.done !== undefined) campi.fatta = p.done;
      scrivi_(foglio, r, col, campi);
      return { ok: true, row: riga_(foglio, col, r) };
    }
    case "setDone": {
      const r = trova_(foglio, col, p.id);
      scrivi_(foglio, r, col, { fatta: p.done || "" });
      return { ok: true, row: riga_(foglio, col, r) };
    }
    case "delete": {
      const r = trova_(foglio, col, p.id, true);
      if (r) foglio.deleteRow(r);
      return { ok: true, gone: !r };                         // già eliminata da un altro: va bene lo stesso
    }
    default: return { ok: false, error: "azione sconosciuta: " + p.action };
  }
}

/* ------------------------------------------------------------ foglio e colonne */

function foglio_(gid) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!gid) return ss.getSheets()[0];
  const f = ss.getSheets().filter(s => String(s.getSheetId()) === String(gid))[0];
  if (!f) throw new Error("scheda non trovata (gid " + gid + ")");
  return f;
}

function chiave_(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }

/* Le colonne si riconoscono dalle intestazioni nella prima riga; Fatta e ID si aggiungono in fondo (nascoste) se mancano. */
function colonne_(foglio) {
  const n = Math.max(foglio.getLastColumn(), 1);
  const intest = foglio.getRange(1, 1, 1, n).getDisplayValues()[0].map(chiave_);
  const cerca = re => intest.findIndex(h => re.test(h)) + 1;
  const col = {
    city: cerca(/^(citta|city|comune)$/), ora: cerca(/^(ora|ore|orario)$/), piazza: cerca(/^(piazza|luogo|posto)$/),
    id: cerca(/^id$/), fatta: cerca(/^fatta$/),
  };
  if (!col.city || !col.ora || !col.piazza) throw new Error("nella prima riga servono le intestazioni Città, Ore e Piazza");
  let ultima = n;
  if (!col.fatta) { col.fatta = ++ultima; foglio.getRange(1, col.fatta).setValue("Fatta"); foglio.hideColumns(col.fatta); }
  if (!col.id) { col.id = ++ultima; foglio.getRange(1, col.id).setValue("ID"); foglio.hideColumns(col.id); }
  return col;
}

function nuovoId_() { return "r" + Utilities.getUuid().replace(/-/g, "").slice(0, 7); }

function ultimaCol_(col) { return Math.max(col.id, col.fatta, col.piazza, col.ora, col.city); }

/* Ogni riga con contenuto riceve un ID: anche quelle aggiunte a mano nel foglio. */
function assegnaId_(foglio, col) {
  const n = foglio.getLastRow() - 1;
  if (n <= 0) return;
  const val = foglio.getRange(2, 1, n, ultimaCol_(col)).getDisplayValues();
  let cambiato = false;
  const ids = val.map(r => {
    const vuota = !r[col.city - 1] && !r[col.ora - 1] && !r[col.piazza - 1];
    let id = r[col.id - 1];
    if (!id && !vuota) { id = nuovoId_(); cambiato = true; }
    return [id];
  });
  if (cambiato) {
    foglio.getRange(2, col.id, n, 1).setNumberFormat("@");
    foglio.getRange(2, col.id, n, 1).setValues(ids);
  }
}

/* ------------------------------------------------------------ lettura e scrittura */

function datiRiga_(v, col) {
  return { id: v[col.id - 1], city: v[col.city - 1], ora: v[col.ora - 1], piazza: v[col.piazza - 1], done: v[col.fatta - 1] };
}

function riga_(foglio, col, r) {
  return datiRiga_(foglio.getRange(r, 1, 1, ultimaCol_(col)).getDisplayValues()[0], col);
}

function righe_(foglio, col) {
  const n = foglio.getLastRow() - 1;
  if (n <= 0) return [];
  return foglio.getRange(2, 1, n, ultimaCol_(col)).getDisplayValues().map(v => datiRiga_(v, col)).filter(x => x.city || x.ora || x.piazza);
}

function trova_(foglio, col, id, ammettiMancante) {
  if (!id) throw new Error("manca l'id della riga");
  const n = foglio.getLastRow() - 1;
  if (n > 0) {
    const ids = foglio.getRange(2, col.id, n, 1).getDisplayValues();
    for (let i = 0; i < n; i++) if (ids[i][0] === id) return i + 2;
  }
  if (ammettiMancante) return 0;
  throw new Error("riga non trovata (forse è stata eliminata)");
}

/* Città, ora e piazza si scrivono sempre come testo, così «18:30» non diventa un orario e «8.30» non diventa un numero. */
function scrivi_(foglio, r, col, campi) {
  for (const k of Object.keys(campi)) {
    if (campi[k] === undefined || !col[k]) continue;
    const cella = foglio.getRange(r, col[k]);
    if (k === "city" || k === "ora" || k === "piazza") cella.setNumberFormat("@");
    cella.setValue(String(campi[k]));
  }
}
