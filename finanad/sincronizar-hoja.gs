/**
 * FinaNad → hoja "Mis pagos"
 *
 * Copia lo que Nadia escribe en FinaNad (nadiapp.site/nadinero) a su hoja de
 * Google Sheets, para que la hoja y el plan de los dos (GOD'S PLAN) sigan al día.
 * Solo escribe en las celdas "azules" (las que antes se llenaban a mano);
 * las fórmulas de la hoja no se tocan.
 *
 * Cómo instalarlo (una sola vez):
 *  1. Abre la hoja "Mis pagos" → Extensiones → Apps Script.
 *  2. Borra lo que haya, pega este archivo completo y guarda.
 *  3. Engrane (Configuración del proyecto) → Propiedades de la secuencia de comandos:
 *       FINANAD_CORREO = luis@godsplan.site
 *       FINANAD_CLAVE  = (la contraseña de Luis en NadiApp)
 *  4. Arriba elige la función "instalar" y dale Ejecutar. Acepta los permisos.
 *     Desde ahí se copia solo cada hora. Para copiar al momento: "sincronizar".
 */

const FB_KEY = "AIzaSyBqXPV9LA3j1MY6swbM-d4YqsuxGT37Q7g";
const FB_PROYECTO = "nadiapp-b44ae";
const RUTA = "artifacts/finanad/public/data/estado/nadia";

function instalar() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === "sincronizar")
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("sincronizar").timeBased().everyHours(1).create();
  sincronizar();
}

function sincronizar() {
  const S = leerFinaNad_();
  if (!S) return;
  const libro = SpreadsheetApp.getActive();
  const hoja = libro.getSheetByName("Mis pagos");
  const conf = libro.getSheetByName("Configuración");
  const quin = libro.getSheetByName("Por quincena");

  const [y, m] = String(S.inicio || "2026-12").split("-").map(Number);
  const inicio = new Date(y, m - 1, 1);
  const meses = Array.from({ length: 13 }, (_, i) => new Date(y, m - 1 + i, 1));
  const clave = d => Utilities.formatDate(d, Session.getScriptTimeZone(), "yyyy-MM");

  // Mes de inicio y color
  conf.getRange("B4").setValue(inicio);
  if (S.tema) conf.getRange("B19").setValue(S.tema);

  // Créditos (hasta 10)
  const cred = (S.creditos || []).slice(0, 10);
  const nombres = [], pagos = [], debo = [], pausas = [];
  for (let i = 0; i < 10; i++) {
    const c = cred[i];
    nombres.push(c ? [c.nombre || "", c.dia || ""] : ["", ""]);
    pagos.push(meses.map(mm => (c && c.pagos && c.pagos[clave(mm)]) || ""));
    debo.push(c ? [c.debo == null ? "" : c.debo, c.limite == null ? "" : c.limite] : ["", ""]);
    pausas.push([!!(c && c.pausado)]);
  }
  hoja.getRange("A25:B34").setValues(nombres);
  hoja.getRange("C25:O34").setValues(pagos);
  hoja.getRange("T25:U34").setValues(debo);
  conf.getRange("B8:B17").setValues(pausas);

  // Gastos fijos (hasta 12)
  const gas = (S.gastos || []).slice(0, 12), g1 = [], gNota = [];
  for (let i = 0; i < 12; i++) {
    const g = gas[i];
    g1.push(g ? [g.nombre || "", g.monto || "", g.dia || ""] : ["", "", ""]);
    gNota.push([g ? g.nota || "" : ""]);
  }
  hoja.getRange("A39:C50").setValues(g1);
  hoja.getRange("F39:F50").setValues(gNota);

  // Mes por mes: sueldo y extra
  const sm = meses.map(mm => {
    const o = (S.meses || {})[clave(mm)] || {};
    return [o.sueldo != null ? o.sueldo : S.sueldoBase || "", o.extra || ""];
  });
  hoja.getRange("E55:F67").setValues(sm);

  // Extra por quincena (columna F de "Por quincena")
  if (quin) {
    const ex = [];
    for (let k = 0; k < 26; k++) {
      const d = new Date(y, m - 1 + Math.floor(k / 2), k % 2 ? 20 : 5);
      const kk = Utilities.formatDate(d, Session.getScriptTimeZone(), "yyyy-MM-dd");
      ex.push([(S.extraQ || {})[kk] || ""]);
    }
    quin.getRange("F9:F34").setValues(ex);
  }

  // Días festivos
  const fest = (S.festivos || []).slice().sort((a, b) => (a.f < b.f ? -1 : 1)).slice(0, 24);
  conf.getRange("D7:E30").clearContent();
  if (fest.length) {
    conf.getRange(7, 4, fest.length, 2).setValues(fest.map(x => {
      const [fy, fm, fd] = x.f.split("-").map(Number);
      return [new Date(fy, fm - 1, fd), x.n || ""];
    }));
  }
}

/* ---------- Leer FinaNad de Firebase ---------- */
function leerFinaNad_() {
  const p = PropertiesService.getScriptProperties();
  const correo = p.getProperty("FINANAD_CORREO"), clave = p.getProperty("FINANAD_CLAVE");
  if (!correo || !clave) throw new Error("Faltan FINANAD_CORREO y FINANAD_CLAVE en las propiedades del script.");

  const login = UrlFetchApp.fetch(
    "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + FB_KEY,
    { method: "post", contentType: "application/json", muteHttpExceptions: true,
      payload: JSON.stringify({ email: correo, password: clave, returnSecureToken: true }) });
  const L = JSON.parse(login.getContentText());
  if (!L.idToken) throw new Error("No pude entrar a NadiApp: revisa el correo y la contraseña.");

  const r = UrlFetchApp.fetch(
    "https://firestore.googleapis.com/v1/projects/" + FB_PROYECTO + "/databases/(default)/documents/" + RUTA,
    { headers: { Authorization: "Bearer " + L.idToken }, muteHttpExceptions: true });
  if (r.getResponseCode() === 404) return null; // todavía no hay nada guardado
  if (r.getResponseCode() !== 200) throw new Error("Firestore respondió " + r.getResponseCode());
  return valor_({ mapValue: { fields: JSON.parse(r.getContentText()).fields || {} } });
}

function valor_(v) {
  if (v == null) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(valor_);
  if ("mapValue" in v) {
    const o = {}, f = v.mapValue.fields || {};
    Object.keys(f).forEach(k => (o[k] = valor_(f[k])));
    return o;
  }
  return null;
}
