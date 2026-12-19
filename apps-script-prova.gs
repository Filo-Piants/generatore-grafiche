/**
 * Generatore grafiche — collegamento al foglio (VERSIONE DI PROVA)
 *
 * Va incollato nel foglio: Estensioni → Apps Script. Poi: Distribuisci → Nuova distribuzione → App web,
 * «Esegui come: Me» e «Chi ha accesso: Chiunque». L'indirizzo che termina con /exec si incolla nella pagina di prova.
 *
 * @OnlyCurrentDoc
 */

// Scrivi qui una parola segreta lunga (almeno 20 caratteri) e incollala anche nella pagina di prova.
const TOKEN = "CAMBIA-QUESTA-PAROLA";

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
  if (p.token !== TOKEN) return risposta_({ ok: false, error: "token non valido" });
  const lock = LockService.getScriptLock();
  let bloccato = false;
  try {
    lock.waitLock(20000); bloccato = true;                 // una operazione alla volta: nessuna scrittura si perde
    const foglio = foglio_(p.gid);
    const col = colonne_(foglio);
    assegnaId_(foglio, col);
    switch (p.action) {
      case "list": return risposta_({ ok: true, rows: righe_(foglio, col) });
      case "add": {
        const r = foglio.getLastRow() + 1;
        scrivi_(foglio, r, col, { city: p.city, ora: p.ora, piazza: p.piazza, fatta: p.done, id: nuovoId_() });
        return risposta_({ ok: true, row: riga_(foglio, col, r) });
      }
      case "update": {
        const r = trova_(foglio, col, p.id);
        const campi = {};
        for (const k of ["city", "ora", "piazza"]) if (p[k] !== undefined) campi[k] = p[k];
        if (p.done !== undefined) campi.fatta = p.done;
        scrivi_(foglio, r, col, campi);
        return risposta_({ ok: true, row: riga_(foglio, col, r) });
      }
      case "setDone": {
        const r = trova_(foglio, col, p.id);
        scrivi_(foglio, r, col, { fatta: p.done || "" });
        return risposta_({ ok: true, row: riga_(foglio, col, r) });
      }
      case "delete": {
        const r = trova_(foglio, col, p.id);
        foglio.deleteRow(r);
        return risposta_({ ok: true });
      }
      default: return risposta_({ ok: false, error: "azione sconosciuta: " + p.action });
    }
  } catch (err) {
    return risposta_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    if (bloccato) lock.releaseLock();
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

/* Le colonne si riconoscono dalle intestazioni nella prima riga; ID e Fatta si aggiungono in fondo se mancano. */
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
  if (!col.fatta) { col.fatta = ++ultima; foglio.getRange(1, col.fatta).setValue("Fatta"); }
  if (!col.id) {
    col.id = ++ultima;
    foglio.getRange(1, col.id).setValue("ID");
    foglio.hideColumns(col.id);                             // la colonna ID resta nascosta: serve solo al programma
  }
  return col;
}

function nuovoId_() { return "r" + Utilities.getUuid().replace(/-/g, "").slice(0, 7); }

/* Ogni riga con contenuto riceve un ID: anche quelle aggiunte a mano nel foglio. */
function assegnaId_(foglio, col) {
  const n = foglio.getLastRow() - 1;
  if (n <= 0) return;
  const ultima = Math.max(col.id, col.fatta, col.piazza, col.ora, col.city);
  const val = foglio.getRange(2, 1, n, ultima).getDisplayValues();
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

function riga_(foglio, col, r) {
  const ultima = Math.max(col.id, col.fatta, col.piazza, col.ora, col.city);
  const v = foglio.getRange(r, 1, 1, ultima).getDisplayValues()[0];
  return { id: v[col.id - 1], city: v[col.city - 1], ora: v[col.ora - 1], piazza: v[col.piazza - 1], done: v[col.fatta - 1] };
}

function righe_(foglio, col) {
  const n = foglio.getLastRow() - 1;
  if (n <= 0) return [];
  const ultima = Math.max(col.id, col.fatta, col.piazza, col.ora, col.city);
  return foglio.getRange(2, 1, n, ultima).getDisplayValues()
    .map(v => ({ id: v[col.id - 1], city: v[col.city - 1], ora: v[col.ora - 1], piazza: v[col.piazza - 1], done: v[col.fatta - 1] }))
    .filter(x => x.city || x.ora || x.piazza);
}

function trova_(foglio, col, id) {
  if (!id) throw new Error("manca l'id della riga");
  const n = foglio.getLastRow() - 1;
  if (n > 0) {
    const ids = foglio.getRange(2, col.id, n, 1).getDisplayValues();
    for (let i = 0; i < n; i++) if (ids[i][0] === id) return i + 2;
  }
  throw new Error("riga non trovata (forse è stata eliminata): " + id);
}

/* I valori si scrivono sempre come testo, così «18:30» non diventa un orario e «8.30» non diventa un numero. */
function scrivi_(foglio, r, col, campi) {
  for (const k of Object.keys(campi)) {
    if (campi[k] === undefined || !col[k]) continue;
    const cella = foglio.getRange(r, col[k]);
    cella.setNumberFormat("@");
    cella.setValue(String(campi[k]));
  }
}
