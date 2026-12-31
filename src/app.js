// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// always-run-in-app: true; icon-color: deep-blue; icon-glyph: tv;

// TV Kumanda: Sony BRAVIA (KDL-50W815B) icin ev agi uzerinden kumanda.
// Kod ve adres bu iPhone'un Anahtar Zinciri'nde durur, yalnizca TV'ye gonderilir.

const HTML = String.raw`@@HTML@@`;

const VERSION = 19;
const REPO = "fatihfitil-a11y/tv-kumanda", FILE = "TV-Kumanda.js";
const KC = "tv-kumanda";
const IRCC_NS = "urn:schemas-sony-com:service:IRCC:1";
// Yedek kodlar. TV kendi listesini verirse o kullanilir.
const CODES = {
  Power: "AAAAAQAAAAEAAAAVAw==", PowerOff: "AAAAAQAAAAEAAAAvAw==", TvPower: "AAAAAQAAAAEAAAAuAw==",
  Up: "AAAAAQAAAAEAAAB0Aw==", Down: "AAAAAQAAAAEAAAB1Aw==", Left: "AAAAAQAAAAEAAAA0Aw==", Right: "AAAAAQAAAAEAAAAzAw==",
  Confirm: "AAAAAQAAAAEAAABlAw==", Return: "AAAAAgAAAJcAAAAjAw==", Home: "AAAAAQAAAAEAAABgAw==",
  VolumeUp: "AAAAAQAAAAEAAAASAw==", VolumeDown: "AAAAAQAAAAEAAAATAw==", Mute: "AAAAAQAAAAEAAAAUAw==",
  Tv: "AAAAAQAAAAEAAAAkAw==",
  Play: "AAAAAgAAAJcAAAAaAw==", Pause: "AAAAAgAAAJcAAAAZAw==", Stop: "AAAAAgAAAJcAAAAYAw==", Rewind: "AAAAAgAAAJcAAAAbAw==", Forward: "AAAAAgAAAJcAAAAcAw==",
  EPG: "AAAAAgAAAKQAAABbAw==", Options: "AAAAAgAAAJcAAAA2Aw==", Display: "AAAAAQAAAAEAAAA6Aw==", SubTitle: "AAAAAgAAAJcAAAAoAw==", Audio: "AAAAAQAAAAEAAAAXAw==", Exit: "AAAAAQAAAAEAAABjAw==",
  SyncMenu: "AAAAAgAAABoAAABYAw==", Input: "AAAAAQAAAAEAAAAlAw==", Mode3D: "AAAAAgAAAHcAAABNAw==", FootballMode: "AAAAAgAAABoAAAB2Aw==", iManual: "AAAAAgAAABoAAAB7Aw==",
  Tv_Radio: "AAAAAgAAABoAAABXAw==", Teletext: "AAAAAQAAAAEAAAA/Aw==",
  Red: "AAAAAgAAAJcAAAAlAw==", Green: "AAAAAgAAAJcAAAAmAw==", Yellow: "AAAAAgAAAJcAAAAnAw==", Blue: "AAAAAgAAAJcAAAAkAw==",
  Num1: "AAAAAQAAAAEAAAAAAw==", Num2: "AAAAAQAAAAEAAAABAw==", Num3: "AAAAAQAAAAEAAAACAw==", Num4: "AAAAAQAAAAEAAAADAw==", Num5: "AAAAAQAAAAEAAAAEAw==",
  Num6: "AAAAAQAAAAEAAAAFAw==", Num7: "AAAAAQAAAAEAAAAGAw==", Num8: "AAAAAQAAAAEAAAAHAw==", Num9: "AAAAAQAAAAEAAAAIAw==", Num0: "AAAAAQAAAAEAAAAJAw==",
  ChannelUp: "AAAAAQAAAAEAAAAQAw==", ChannelDown: "AAAAAQAAAAEAAAARAw==",
  Hdmi1: "AAAAAgAAABoAAABaAw==", Hdmi2: "AAAAAgAAABoAAABbAw==", Hdmi3: "AAAAAgAAABoAAABcAw==", Hdmi4: "AAAAAgAAABoAAABdAw==",
};
const KEYS = 2; // CODES listesine tus eklenince 1 artir, kayitli TV kodlari tazelensin
const HDMI = [1, 2, 3, 4].map(n => ({ port: n, label: "" }));
const NO_ANSWER = "TV uykuda olabilir. Orijinal kumandayla aç. Açıksa telefonun Wi-Fi bağlantısına bak.";
const BAD_KEY = "TV kodu kabul etmedi. Ayarlar'dan Pre-Shared Key'i kontrol et.";

let cfg = null;
let stop = false; // kumanda kapaninca true olur, calisan her sey durur
try { if (Keychain.contains(KC)) cfg = JSON.parse(Keychain.get(KC)); } catch (e) { cfg = null; }

class TvError extends Error { constructor(kind, msg) { super(msg || kind); this.kind = kind; } }

async function post(ip, path, headers, body, timeout) {
  const r = new Request("http://" + ip + path);
  r.method = "POST";
  r.headers = headers;
  r.body = body;
  r.timeoutInterval = timeout || 4;
  r.allowInsecureRequest = true;
  let text;
  try { text = await r.loadString(); } catch (e) { throw new TvError("net", String(e)); }
  const status = r.response && r.response.statusCode;
  if (!status) throw new TvError("net");
  return { status, text: text || "" };
}

async function rest(c, service, method, params, timeout) {
  const headers = { "Content-Type": "application/json; charset=UTF-8" };
  if (c.psk) headers["X-Auth-PSK"] = c.psk;
  const res = await post(c.ip, "/sony/" + service, headers, JSON.stringify({ method, id: 1, params: params || [], version: "1.0" }), timeout);
  if (res.status === 401 || res.status === 403) throw new TvError("auth");
  let j;
  try { j = JSON.parse(res.text); } catch (e) { throw new TvError("api", "HTTP " + res.status); }
  if (j.error) throw new TvError(j.error[0] === 401 || j.error[0] === 403 ? "auth" : "api", String(j.error));
  return j.result || j.results || [];
}

async function ircc(c, key) {
  const code = (c.codes && c.codes[key]) || CODES[key];
  if (!code) throw new TvError("api", key);
  const xml = '<?xml version="1.0" encoding="utf-8"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" s:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"><s:Body><u:X_SendIRCC xmlns:u="' + IRCC_NS + '"><IRCCCode>' + code + "</IRCCCode></u:X_SendIRCC></s:Body></s:Envelope>";
  const headers = { "Content-Type": "text/xml; charset=UTF-8", SOAPACTION: '"' + IRCC_NS + '#X_SendIRCC"', "X-Auth-PSK": c.psk };
  // Eski modeller /sony/IRCC, yeniler /sony/ircc bekliyor.
  let res = await post(c.ip, c.path || "/sony/IRCC", headers, xml);
  if (res.status === 404) {
    const other = (c.path || "/sony/IRCC") === "/sony/IRCC" ? "/sony/ircc" : "/sony/IRCC";
    res = await post(c.ip, other, headers, xml);
    if (res.status === 200) { c.path = other; store(); }
  }
  if (res.status === 401 || res.status === 403) throw new TvError("auth");
  if (res.status !== 200) throw new TvError("api", "HTTP " + res.status);
}

function store() { if (cfg) Keychain.set(KC, JSON.stringify(cfg)); }
const pageConfig = () => ({ saved: !!cfg, ip: cfg ? cfg.ip : "", inputs: inputList(), asleep: cfg && /^[1-4]$/.test(cfg.asleep) ? cfg.asleep : "", screen: (cfg && cfg.screen) || "", version: VERSION, backup: hasBackup(), apps: hasApps() });
const connected = c => "Bağlı: " + (c.model || c.ip);
function explain(e) {
  if (e.kind === "net") return { state: NO_ANSWER, bad: true, off: true };
  if (e.kind === "auth") return { state: BAD_KEY, bad: true };
  return { state: "TV bu komutu şu an kabul etmedi.", bad: true };
}

async function powerState(c, timeout) {
  const r = await rest(c, "system", "getPowerStatus", [], timeout);
  return r[0] && r[0].status;
}
// HDMI adlari: once kullanicinin yazdigi (names, silinmis ad bos durur), yoksa TV'nin verdigi (label). Gizli girisin adi yoktur. TV adi ya girisin
// etiketinde ya da HDMI uzerinden kendini tanitan cihazin (cec) satirinda durur.
const inputList = () => ((cfg && cfg.inputs) || HDMI).map(i => {
  const names = (cfg && cfg.names) || {}, hidden = !!(cfg && cfg.hidden && cfg.hidden[i.port]);
  return { port: i.port, hidden, name: hidden ? "" : i.port in names ? names[i.port] : i.label || "" };
});
let inputsRead = false;
async function readInputs(c) {
  try {
    const ports = {}, devices = {};
    for (const i of (await rest(c, "avContent", "getCurrentExternalInputsStatus"))[0] || []) {
      const p = /^extInput:(hdmi|cec)\?(?:.*&)?port=([1-4])(?:&|$)/.exec(i.uri || "");
      if (!p) continue;
      const name = [i.label, i.title].map(x => String(x || "").replace(/\s*\(?HDMI\s*\d.*$/i, "").trim()).find(Boolean) || "";
      if (p[1] === "hdmi") ports[p[2]] = name; else if (name) devices[p[2]] = name;
    }
    const found = Object.keys(ports).map(n => ({ port: +n, label: ports[n] || devices[n] || "" }));
    if (found.length) c.inputs = found;
    inputsRead = true;
  } catch (e) {}
}
function saveNames(m) {
  const names = {}, hidden = {}, labels = {};
  for (const i of cfg.inputs || HDMI) labels[i.port] = i.label || "";
  for (const n of [1, 2, 3, 4]) { const v = String((m.names || {})[n] || "").trim().slice(0, 20); if ((m.hidden || {})[n]) { hidden[n] = true; names[n] = ""; } else if (v !== labels[n]) names[n] = v; }
  cfg.names = names;
  cfg.hidden = hidden;
  store();
  return { t: "names", inputs: inputList() };
}
// Ekranda isaretlenecek kaynak: "tv", HDMI numarasi ya da bos.
async function source() {
  try { const u = await playingUri(); return /^tv:/.test(u) ? "tv" : (/^extInput:(?:hdmi|cec)\?(?:.*&)?port=(\d)/.exec(u) || [])[1] || ""; }
  catch (e) { return ""; }
}

// TV'nin kendi tus kodlari. SEN (uygulamalar) icin yedek kod yok, TV verirse dugmesi gorunur.
const hasApps = () => !!(cfg && cfg.codes && cfg.codes.SEN);
async function readCodes(c) {
  try {
    const list = (await rest(c, "system", "getRemoteControllerInfo"))[1] || [], codes = {};
    for (const k of list) if (CODES[k.name] || k.name === "SEN") codes[k.name] = k.value;
    if (list.length) { c.codes = codes; c.keys = KEYS; }
  } catch (e) {}
}
// off: TV kapali ya da uykuda, sayfa arada bir yeniden sorar (auto). O sirada tuslar uzun beklemesin diye sure kisa.
async function check(auto) {
  try {
    const p = await powerState(cfg, auto ? 2 : 4);
    if (cfg.keys !== KEYS) { await readCodes(cfg); store(); }
    const off = !!p && p !== "active";
    if (!off && !inputsRead) { await readInputs(cfg); store(); }
    return { apps: hasApps(), off, inputs: inputList(), now: off ? "" : await source(), state: off ? "TV kapalı. Güç tuşuyla açmayı dene." : connected(cfg) };
  } catch (e) { return e.kind === "api" ? { state: connected(cfg) } : explain(e); }
}

// Kutuyu yoneten tek tus kodu yok, TV'nin Sync Menu'su kullanilir. Sira kullanicinin TV'sinden (31.12.2026):
// Sync Menu: Cihaz Secimi, Cihaz Kontrolu... Cihaz Kontrolu: Home (Menu), Secenekler, Icerik Listesi, Ses, Gucu Kapat.
const BOX_MENU = { home: 0, off: 4 };
async function boxMenu(down) {
  const steps = [["SyncMenu", 0], ["Down", 1500], ["Confirm", 350]];
  for (let n = 0; n < down; n++) steps.push(["Down", n ? 350 : 1200]);
  steps.push(["Confirm", down ? 350 : 1200]);
  for (const [key, before] of steps) {
    if (before) await pause(before);
    if (stop) return;
    await ircc(cfg, key);
  }
}
// Kapali kutuyu acma yolu yok: ne TV'nin cihaz listesinde ne agda gorunuyor (31.12.2026). Kendi kumandasi gerekir.
// asleep: buradan kapatilan kutunun girisi. TV kutunun durumunu soylemiyor, son yapilan is hatirlanir.
function setAsleep(v) { if ((cfg.asleep || "") !== v) { cfg.asleep = v; store(); } return v; }
// Eski Chromecast HDMI'dan yalnizca Geri ve oynatma tuslarini dinliyor, uygulama acik kaliyor. Fotografli ana ekran
// icin uygulama agdan kapatilir (DIAL, 8008). Mi Box da bu kapiyi acabilir, bu yuzden modele bakilir.
const CAST_APPS = ["YouTube", "Netflix"];
async function castHttp(ip, method, path, timeout) {
  const r = new Request("http://" + ip + ":8008" + path);
  r.method = method;
  r.timeoutInterval = timeout || 3;
  r.allowInsecureRequest = true;
  let text = "";
  try { text = await r.loadString(); } catch (e) {}
  return { status: (r.response && r.response.statusCode) || 0, text: text || "" };
}
const isChromecast = async ip => /<modelName>\s*Chromecast/i.test((await castHttp(ip, "GET", "/ssdp/device-desc.xml", 1.5)).text);
async function castHome() {
  let ip = cfg.cast;
  if (!ip || !(await isChromecast(ip))) {
    ip = await scan(cfg.ip.replace(/\.\d+$/, ""), async x => (await isChromecast(x)) && x);
    if (!ip) return "Chromecast Wi-Fi'de bulunamadı";
    cfg.cast = ip;
    store();
  }
  const codes = [];
  for (const app of CAST_APPS) {
    const path = "/apps/" + app, running = r => /<state>\s*running/i.test(r.text);
    const now = await castHttp(ip, "GET", path);
    codes.push(now.status);
    if (!running(now)) continue;
    const run = (/<link[^>]*rel="run"[^>]*href="([\w-]+)"/.exec(now.text) || /<link[^>]*href="([\w-]+)"[^>]*rel="run"/.exec(now.text) || [])[1] || "run";
    for (const target of [path + "/" + run, path]) {
      codes.push((await castHttp(ip, "DELETE", target)).status);
      await pause(1000);
      if (!running(await castHttp(ip, "GET", path))) return "Chromecast ana ekrana döndü";
    }
    return "Chromecast uygulamayı kapatmadı (Kod: " + codes.join("/") + ")";
  }
  return "Chromecast'te kapatılacak uygulama görünmüyor (Kod: " + codes.join("/") + ")";
}
async function box(m) {
  const port = String(m.port);
  if (!/^[1-4]$/.test(port)) return { t: "box" };
  if (m.do === "cast") return { t: "box", state: await castHome() };
  const now = await source();
  if (now && now !== port) return { t: "box", now, state: "Önce TV'yi bu cihaza geçir" }; // menu baska cihaza giderdi
  await boxMenu(BOX_MENU[m.do === "off" ? "off" : "home"]);
  return m.do === "off" ? { t: "box", asleep: setAsleep(port), state: "Cihaz kapatıldı. Açmak için kendi kumandası gerekir." } : { t: "box", state: connected(cfg) };
}
async function power() {
  let p = null;
  try { p = await powerState(cfg); } catch (e) { if (e.kind !== "api") throw e; }
  if (p === "active") { await ircc(cfg, "PowerOff"); return { state: "TV kapatılıyor" }; }
  if (!p) { await ircc(cfg, "Power"); return { state: "Güç komutu gönderildi" }; }
  try { await rest(cfg, "system", "setPowerStatus", [{ status: true }]); }
  catch (e) { if (e.kind !== "api") throw e; await ircc(cfg, "TvPower"); }
  return { state: "TV açılıyor" };
}

async function connect(m) {
  const c = { ip: m.ip, psk: m.psk || (cfg && cfg.psk) || "" };
  let info;
  // getSystemInformation kod istiyor, yani kodun dogrulugu burada anlasilir.
  try { info = await rest(c, "system", "getSystemInformation", [], 6); }
  catch (e) {
    if (e.kind === "net") return { field: "ip", error: "Bu adresten cevap gelmedi. TV açık mı bak, yerel ağ iznini kontrol et, sonra tekrar bağlan." };
    if (e.kind === "auth") return { field: "psk", error: "TV bu kodu kabul etmedi. TV'deki Pre-Shared Key ile aynı mı bak." };
    return { field: "ip", error: "Bu adreste kumandayı destekleyen bir Sony TV bulunamadı (" + e.message + ")." };
  }
  c.model = info[0] && info[0].model;
  await readCodes(c);
  for (const k of ["names", "hidden", "asleep", "screen", "cast"]) if (cfg && cfg[k]) c[k] = cfg[k];
  await readInputs(c);
  cfg = c;
  store();
  return { config: pageConfig() };
}

// Agdaki 254 adresi ayni anda 64'erli dener, test'in ilk dolu yanitini verir.
async function scan(net, test) {
  let next = 1, hit = null;
  const worker = async () => {
    while (!stop && !hit && next < 255) {
      const ip = net + "." + next++;
      try { const r = await test(ip); if (r && !hit) hit = r; } catch (e) {}
    }
  };
  await Promise.all(Array.from({ length: 64 }, worker));
  return hit;
}
async function find(hint) {
  const nets = ["192.168.2", "192.168.178", "192.168.1", "192.168.0"];
  const own = /^(\d{1,3}\.\d{1,3}\.\d{1,3})\./.exec(hint || "");
  if (own) nets.unshift(own[1]);
  for (const net of [...new Set(nets)]) {
    if (stop) break;
    const hit = await scan(net, async ip => {
      const r = await rest({ ip }, "system", "getInterfaceInformation", [], 1.5);
      return r[0] && { ip, name: r[0].modelName || r[0].productName || "Sony TV" };
    });
    if (hit) return hit;
  }
  return {};
}

// TV'nin kendi yayinina gec. Once kumandanin TV tusu, olmazsa dogrudan yayin adresi.
async function toTv() {
  try { await ircc(cfg, "Tv"); } catch (e) { if (e.kind !== "api") throw e; }
  await pause(1200);
  if (/^tv:/.test(await playingUri())) return { now: "tv", state: "TV yayını açık" };
  try { await rest(cfg, "avContent", "setPlayContent", [{ uri: "tv:" }]); return { now: "tv", state: "TV yayını açılıyor" }; }
  catch (e) { if (e.kind !== "api") throw e; }
  const saved = readChannels();
  if (saved && saved.length) { await rest(cfg, "avContent", "setPlayContent", [{ uri: saved[0].uri }]); return { now: "tv", state: "Açılıyor: " + saved[0].name }; }
  return { state: "TV yayınına geçilemedi. Kanallar menüsünden bir kanal seç.", bad: true };
}

async function playingUri() {
  try { const r = await rest(cfg, "avContent", "getPlayingContentInfo"); return (r[0] && r[0].uri) || ""; }
  catch (e) { if (e.kind !== "api") throw e; return ""; }
}

const channelFile = () => { const f = FileManager.local(); return [f, f.joinPath(f.libraryDirectory(), "tv-kumanda-kanallar.json")]; };
function readChannels() {
  try { const [f, p] = channelFile(); if (!f.fileExists(p)) return null; const d = JSON.parse(f.readString(p)); return d.model === cfg.model ? d.list : null; }
  catch (e) { return null; }
}
function saveChannels(list) { try { const [f, p] = channelFile(); f.writeString(p, JSON.stringify({ model: cfg.model, list })); } catch (e) {} }

async function readFromTv() {
  const list = [], seen = new Set();
  const sources = (await rest(cfg, "avContent", "getSourceList", [{ scheme: "tv" }]))[0] || [];
  for (const s of sources) {
    let at = 0;
    for (let page = 0; !stop && page < 60; page++) {
      let items;
      try { items = (await rest(cfg, "avContent", "getContentList", [{ source: s.source, stIdx: at, cnt: 50, type: "" }], 8))[0] || []; }
      catch (e) { if (e.kind !== "api") throw e; break; } // bos kaynak ya da listenin sonu
      let fresh = 0;
      for (const i of items) {
        if (!i.uri || seen.has(i.uri)) continue;
        seen.add(i.uri); fresh++;
        if (i.title && i.title.trim()) list.push({ uri: i.uri, no: i.dispNum || "", name: i.title.trim(), ...(/radio/i.test(i.programMediaType || "") ? { radio: true } : {}) });
      }
      if (!fresh) break;
      const last = items[items.length - 1].index;
      at = typeof last === "number" && last >= at ? last + 1 : at + items.length;
    }
  }
  return list;
}

async function channels(fresh) {
  let list = fresh ? null : readChannels();
  try {
    if (!list || !list.length) { list = await readFromTv(); if (list.length) saveChannels(list); }
  } catch (e) {
    return { ...explain(e), error: e.kind === "api" ? "TV kanal listesini vermedi. TV'yi bir kez TV yayınına geçirip tekrar dene." : explain(e).state };
  }
  let playing = "";
  try { playing = await playingUri(); } catch (e) { return { list, ...explain(e) }; }
  return { list, playing, state: list.length ? list.length + " kanal. Açmak için dokun." : connected(cfg) };
}

async function play(m) {
  if (!/^tv:/.test(m.uri || "")) return {};
  try { await rest(cfg, "avContent", "setPlayContent", [{ uri: m.uri }]); }
  catch (e) { if (e.kind !== "api") throw e; return { state: "Açılamadı: " + m.name + ". Liste eskiyse yenile.", bad: true }; }
  return { t: "play", now: "tv", uri: m.uri, state: "Açık: " + m.name };
}

// Guncelleme: yalnizca dugmeye basilinca calisir. Yeni kod denetlenmeden dosyaya yazilmaz.
const backupFile = () => { const f = FileManager.local(); return [f, f.joinPath(f.libraryDirectory(), "tv-kumanda-onceki.js")]; };
function hasBackup() { try { const [f, p] = backupFile(); return f.fileExists(p); } catch (e) { return false; } }
function versionOf(code) { const v = /^const VERSION = (\d+);$/m.exec(code || ""); return v ? +v[1] : 0; }
function broken(code) {
  if (!code.startsWith("// Variables used by Scriptable.") || !versionOf(code) || !code.trimEnd().endsWith("Script.complete();")) return true;
  try { new (Object.getPrototypeOf(async function () {}).constructor)(code); return false; }
  catch (e) { return e instanceof SyntaxError; }
}
function ownFile() {
  let f = FileManager.local();
  const p = module.filename;
  if (f.isFileStoredIniCloud(p)) f = FileManager.iCloud();
  return [f, p];
}
async function download() {
  const sources = [["https://api.github.com/repos/" + REPO + "/contents/" + FILE, { Accept: "application/vnd.github.raw+json" }], ["https://raw.githubusercontent.com/" + REPO + "/main/" + FILE, {}]];
  for (const [url, headers] of sources) {
    try {
      const r = new Request(url);
      r.headers = headers;
      r.timeoutInterval = 15;
      const code = await r.loadString();
      if (r.response && r.response.statusCode === 200) return code;
    } catch (e) {}
  }
  return null;
}
async function update(revert) {
  const say = (msg, bad) => ({ t: "update", msg, bad: !!bad, backup: hasBackup() });
  let code;
  if (revert) {
    const [f, p] = backupFile();
    code = f.fileExists(p) ? f.readString(p) : null;
    if (!code) return say("Kayıtlı önceki sürüm yok.", true);
  } else {
    code = await download();
    if (!code) return say("Yeni sürüme ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.", true);
  }
  if (broken(code)) return say("Gelen dosya eksik ya da bozuk. Kurulmadı, eski sürüm duruyor.", true);
  const v = versionOf(code);
  if (!revert && v <= VERSION) return say("Sürüm " + VERSION + " kurulu, en yenisi bu.");
  try {
    const [f, p] = ownFile();
    const old = f.readString(p);
    if (!revert) { const [bf, bp] = backupFile(); bf.writeString(bp, old); }
    f.writeString(p, code);
    if (f.readString(p) !== code) { f.writeString(p, old); return say("Dosya yazılamadı, eski sürüm duruyor.", true); }
  } catch (e) { return say("Dosya yazılamadı: " + e.message, true); }
  return say("Sürüm " + v + " kuruldu. Kumandayı kapatıp yeniden aç.");
}

async function handle(m) {
  try {
    if (m.t === "find") return { t: "find", ...(await find(m.ip)) };
    if (m.t === "save") return { t: "save", ...(await connect(m)) };
    if (m.t === "update") return await update(!!m.revert);
    if (!cfg) return {};
    if (m.t === "screen") { cfg.screen = /^[1-4]$/.test(m.port) ? m.port : ""; store(); return {}; }
    if (m.t === "names") return saveNames(m);
    if (m.t === "check") return await check(m.auto);
    if (m.t === "box") return await box(m);
    if (m.t === "power") return await power();
    if (m.t === "tv") return await toTv();
    if (m.t === "channels") return { t: "channels", ...(await channels(m.fresh)) };
    if (m.t === "play") return await play(m);
    if (m.t === "key") { if (m.awake) setAsleep(""); await ircc(cfg, m.key); const h = /^Hdmi(\d)$/.exec(m.key); return { state: connected(cfg), ...(h ? { now: h[1] } : {}) }; }
    return {};
  } catch (e) { return { t: m.t, ...explain(e), ...(m.t === "save" ? { error: "Bağlanılamadı: " + e.message } : {}) }; }
}

const pause = ms => new Promise(done => Timer.schedule(ms, false, () => done()));
// Kisayollar'daki "Run Script" adimi betigin bitmesini bekler ve bir sure sonra "cancelled" uyarisi verir.
// Bu yuzden betik kendini adresiyle yeniden acar ve hemen biter. Yeni acilis gelmezse (denendi kaydi kalirsa)
// sonraki acilista bu surum icin vazgecilir, kumanda eskisi gibi acilir.
const START = KC + "-acilis";
function reopen() {
  try {
    if ((args.queryParameters || {}).direkt === "1") { Keychain.set(START, "oldu"); return false; }
    const [was, info] = (Keychain.contains(START) ? Keychain.get(START) : "").split(":");
    if (was === "olmuyor" && +info === VERSION) return false;
    if (was === "denendi") {
      if (Date.now() - info > 5000) Keychain.set(START, "olmuyor:" + VERSION);
      return false;
    }
    const url = URLScheme.forRunningScript();
    Keychain.set(START, "denendi:" + Date.now());
    Safari.open(url + (url.includes("?") ? "&" : "?") + "direkt=1");
    return true;
  } catch (e) { return false; }
}

async function main() {
  const view = new WebView();
  const page = () => HTML.replace("/*CFG*/", () => "window.__cfg=" + JSON.stringify(pageConfig()).replace(/</g, "\\u003c") + ";");
  await view.loadHTML(page());

  let failure = null, watch = null;
  // Yanit hic gelmezse beklemeyi keser, yoksa dongu orada kalir.
  async function within(ms, promise) {
    const late = new Promise((_, no) => { watch = Timer.schedule(ms, false, () => no(new Error("sayfa cevap vermedi"))); });
    try { return await Promise.race([promise, late]); } finally { watch.invalidate(); }
  }
  const ask = js => within(1500, view.evaluateJavaScript(js, false));

  // Sayfayi yoklar. Yalnizca duz metin donen cagrilar kullanilir, geri cagirma (completion) yok.
  // Ekran kilitlenince ya da baska uygulamaya gecince de sayfa durur: bu kapanma sayilmaz. Betik uykudayken gecen
  // zaman sayilmaz (tur basina en cok 5 sn), uyanikken bu kadar hareket yoksa pencere kapanmis demektir.
  // present() hala bekliyorsa kapanmayi kendisi haber verir, OPEN yalnizca son care. Erken donduyse tek isaret QUIET.
  const QUIET = 40000, OPEN = 900000;
  let early = false;
  async function serve() {
    let errors = 0, tick = -1, quiet = 0, last = Date.now();
    while (!stop) {
      let got = null;
      try { got = JSON.parse(await ask("window.__take(" + Math.round(quiet / 1000) + "," + errors + ")")); errors = 0; }
      catch (e) { failure = e; errors++; }
      if (stop) return;
      const now = Date.now();
      quiet = got && got.tick !== tick ? 0 : quiet + Math.min(now - last, 5000);
      last = now;
      if (got) tick = got.tick;
      if (quiet > (early ? QUIET : OPEN)) return;
      if (got && got.cmds.length) {
        for (const m of got.cmds) {
          const reply = await handle(m);
          if (stop) return;
          try { await ask("window.__put(" + JSON.stringify([reply]) + ")"); } catch (e) { failure = e; }
          if (stop) return;
        }
        last = Date.now();
      } else {
        // iOS arka planda sayfayi bellekten silebilir: yeniden kur.
        if (errors && errors % 10 === 0) { try { await within(5000, view.loadHTML(page())); } catch (e) { failure = e; } }
        if (stop) return;
        await pause(quiet > 1500 ? 500 : 60);
      }
    }
  }
  const serving = serve();
  const shownAt = Date.now();
  await Promise.race([view.present(true), serving]);
  // Normalde present() pencere kapaninca doner: hemen dur. Bir saniyeden once donduyse pencere hala acik olabilir.
  if (Date.now() - shownAt < 1000) { early = true; await serving; }
  stop = true;
  if (watch) watch.invalidate();
  if (failure) console.error("TV Kumanda: " + failure);
}
if (!reopen()) await main();
Script.complete();
