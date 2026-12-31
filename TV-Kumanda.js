// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// always-run-in-app: true; icon-color: deep-blue; icon-glyph: tv;

// TV Kumanda: Sony BRAVIA (KDL-50W815B) icin ev agi uzerinden kumanda.
// Kod ve adres bu iPhone'un Anahtar Zinciri'nde durur, yalnizca TV'ye gonderilir.

const HTML = String.raw`<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>TV Kumanda</title>
<style>
/* fitil-tokens v2 (Apple): tek standart. Sayfada degistirilmez, DESIGN.md ile birlikte guncellenir. */
:root{
  --font:-apple-system,BlinkMacSystemFont,system-ui,sans-serif;
  /* bosluk: iki cihazda ortak */
  --space-2:2px; --space-4:4px; --space-8:8px; --space-12:12px; --space-16:16px;
  --space-20:20px; --space-24:24px; --space-32:32px; --space-40:40px; --space-48:48px;
  /* iPhone. 1rem = 17px, iPhone yazi boyutu ayariyla buyur */
  --text-title:1.6471rem/2rem;          /* 28/34 Title 1 */
  --text-number:1.2941rem/1.6471rem;    /* 22/28 Title 2 */
  --text-section:1.1765rem/1.4706rem;   /* 20/25 Title 3 */
  --text-body:1rem/1.2941rem;           /* 17/22 Body, Headline */
  --text-secondary:.8824rem/1.1765rem;  /* 15/20 Subhead */
  --text-label:.7059rem/.9412rem;       /* 12/16 Caption 1 */
  --size-control:44px; --size-check:24px; --size-mark:14px; --size-icon:18px; --size-toggle:22px; --size-area:88px;
  --space-line:11px;                    /* ilk satiri kontrolun ortasina hizalar */
  --radius-card:20px; --radius-field:12px; --radius-button:999px; --radius-tag:6px; --radius-check:999px;
  /* ortak */
  --radius-full:999px; --stroke-1:1px; --stroke-2:2px; --stroke-4:4px; --size-dot:8px; --size-bar:4px;
  --col-read:640px; --col-wide:1200px; --col-card:320px; --col-field:420px; --glass:20px;
  --gutter:var(--space-16);
}
@media (hover:hover) and (pointer:fine){:root{
  /* Mac */
  --text-title:22px/26px;      /* Title 1 */
  --text-number:17px/22px;     /* Title 2 */
  --text-section:15px/20px;    /* Title 3 */
  --text-body:13px/16px;       /* Body */
  --text-secondary:12px/15px;  /* Callout */
  --text-label:11px/14px;      /* Subheadline */
  --size-control:28px; --size-check:16px; --size-mark:10px; --size-icon:14px; --size-toggle:14px; --size-area:64px;
  --space-line:6px;
  --radius-card:12px; --radius-field:6px; --radius-button:6px; --radius-tag:4px; --radius-check:4px;
}}
@media (min-width:640px){:root{--gutter:var(--space-20)}}
@media (min-width:1024px){:root{--gutter:var(--space-32)}}
html{font-size:17px;scroll-padding-top:env(safe-area-inset-top,0px)}
@supports (-webkit-touch-callout:none){html{font:-apple-system-body}}
:root{color-scheme:light dark;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);-webkit-text-size-adjust:100%;text-size-adjust:100%}
:root[data-theme="light"]{color-scheme:light}
:root[data-theme="dark"]{color-scheme:dark}
*,*::before,*::after{box-sizing:border-box}
[hidden]:not([hidden="until-found"]){display:none!important}
body{margin:0;background:var(--bg);color:var(--ink);font:400 var(--text-body) var(--font);overflow-wrap:break-word;overflow-x:clip;-webkit-font-smoothing:antialiased}
h1,h2,h3,p,ul{margin:0}
h1,h2,h3{text-wrap:balance}
img{max-width:100%}
button,input,select,textarea{font:inherit;color:inherit;margin:0;border-radius:var(--radius-field)}
button{cursor:default;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
button:active,summary:active{opacity:.6}
:focus-visible{outline:var(--stroke-2) solid var(--accent);outline-offset:var(--space-2)}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}}
/* fitil-tokens son */
/* tema */
:root{
  --bg:light-dark(#F2F4F8,#0F1320); --surface:light-dark(#FFFFFF,#171C2C); --well:light-dark(#F2F4F8,#0F1320);
  --ink:light-dark(#1B2440,#E6E9F2); --muted:light-dark(#566079,#9AA3BD); --line:light-dark(#DCE1EC,#2A3146); --line-strong:light-dark(#7F8AA6,#6B7695);
  --accent:light-dark(#2A44B8,#93A5FF); --accent-soft:light-dark(#E6EAFA,#232B4D); --on-accent:light-dark(#FFFFFF,#0F1320);
  --ok:light-dark(#1E7A4E,#5CC98E); --ok-soft:light-dark(#E2F3EA,#173326); --warn:light-dark(#8A4F08,#E8B560); --warn-soft:light-dark(#FBEFD9,#3A2E17);
  --bad:light-dark(#B3261E,#FF8A80); --bad-soft:light-dark(#FBE4E2,#47201E);
  --glow:light-dark(#CFD8FF,#28306A); --key:light-dark(#FFFFFF,#252C45); --key-low:light-dark(#F3F5FC,#1A2034); --edge:light-dark(#FFFFFF,#3A4364); --shade:light-dark(#1B244024,#00000080);
  --accent-hi:light-dark(#4660DC,#B4C0FF); --power:light-dark(#B3261E,#E5574D); --power-hi:light-dark(#D0342B,#FF8A80); --on-power:light-dark(#FFFFFF,#0F1320);
  --art-dial:220px; --art-ok:84px; --art-tool:52px; --art-dial-big:280px; --art-ok-big:104px;
  --tv-red:light-dark(#C62828,#FF6B60); --tv-green:light-dark(#1E7A4E,#5CC98E); --tv-yellow:light-dark(#D99A00,#F2C230); --tv-blue:light-dark(#1F6FD6,#5AA2FF);
}
/* sayfa */
body{padding-block:var(--space-12) var(--space-12);padding-inline:max(var(--gutter),env(safe-area-inset-left,0px)) max(var(--gutter),env(safe-area-inset-right,0px));background:radial-gradient(120% 60% at 50% 0,var(--glow),transparent) no-repeat var(--bg)}
.wrap{max-width:var(--col-field);margin:0 auto;display:flex;flex-direction:column;gap:var(--space-16)}
.head{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:start;gap:var(--space-4) var(--space-8)}
h1{font:700 var(--text-title) var(--font)}
.head h1{align-self:center}
h2{font:600 var(--text-section) var(--font)}
.meta{font:400 var(--text-secondary) var(--font);color:var(--muted)}
.state{grid-column:1/-1;min-height:var(--space-40);position:relative;padding-inline-start:var(--space-16)}
.state:empty::before{display:none}
.state::before{content:"";position:absolute;inset-inline-start:0;top:var(--space-8);width:var(--size-dot);height:var(--size-dot);border-radius:var(--radius-full);background:var(--line-strong)}
.state.on::before{background:var(--ok)}
.state.bad{color:var(--bad)}
.state.bad::before{background:var(--bad)}
.card{background:var(--surface);border:var(--stroke-1) solid var(--line);border-radius:var(--radius-card);padding:var(--space-16)}
.group{display:flex;flex-direction:column;gap:var(--space-8)}
svg{width:var(--size-icon);height:var(--size-icon);fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block;flex:none;pointer-events:none}
/* tuslar */
.btn,.key,.dir,.tool,.src{border:0;color:var(--ink);font:600 var(--text-secondary) var(--font);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.btn{min-height:var(--size-control);padding:var(--space-4) var(--space-16);border-radius:var(--radius-button);background:var(--accent-soft);color:var(--accent)}
.btn.pri{background:var(--accent);color:var(--on-accent)}
.btn.icon{width:var(--size-control);height:var(--size-control);padding:0;display:grid;place-items:center}
.key,.dial,.rock,.src,.tool span,.btn.icon,.inputs .btn{background:linear-gradient(var(--key),var(--key-low));box-shadow:inset 0 var(--stroke-1) 0 var(--edge),0 var(--space-4) var(--space-12) var(--shade)}
.btn.icon.power{background:linear-gradient(var(--power-hi),var(--power));color:var(--on-power)}
.key{display:flex;align-items:center;justify-content:center;gap:var(--space-8);min-width:0;padding:var(--space-20) var(--space-4);border-radius:var(--radius-card)}
.key svg,.dir svg,.tool svg{color:var(--accent)}
[data-rep]{touch-action:none}
/* yon tusu ve cevresi */
.pad{display:grid;grid-template-columns:repeat(2,auto);justify-content:space-between;align-content:space-between;position:relative;height:var(--art-dial)}
.tool{display:flex;flex-direction:column;align-items:center;gap:var(--space-4);width:calc(var(--art-tool) + var(--space-20));padding:0;background:none;font:600 var(--text-label) var(--font);color:var(--muted)}
.tool span{display:grid;place-items:center;width:var(--art-tool);height:var(--art-tool);border-radius:var(--radius-full)}
.dial{position:absolute;inset-inline-start:calc(50% - var(--art-dial)/2);top:0;width:var(--art-dial);height:var(--art-dial);border-radius:var(--radius-full);overflow:hidden}
.dir{position:absolute;display:grid;padding:var(--space-24);background:none;border-radius:0}
.up,.down{left:0;width:100%;height:50%;justify-items:center}
.left,.right{top:0;width:50%;height:100%;align-items:center}
.up{top:0;align-items:start;clip-path:polygon(0 0,100% 0,50% 100%)}
.down{bottom:0;align-items:end;clip-path:polygon(50% 0,100% 100%,0 100%)}
.left{left:0;justify-items:start;clip-path:polygon(0 0,100% 50%,0 100%)}
.right{right:0;justify-items:end;clip-path:polygon(100% 0,100% 100%,0 50%)}
.dir:active,.dir:focus-visible{opacity:1;background:var(--accent-soft)}
.ok{position:absolute;inset:calc(50% - var(--art-ok)/2);border:0;border-radius:var(--radius-full);background:linear-gradient(var(--accent-hi),var(--accent));color:var(--on-accent);font:700 var(--text-section) var(--font);box-shadow:0 0 0 var(--space-8) var(--well),0 var(--space-4) var(--space-16) var(--shade)}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-8)}
.three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-8)}
.col{display:flex;flex-direction:column;gap:var(--space-8);text-align:center}
.col .key{flex:1}
.rock{border-radius:var(--radius-full);gap:0;overflow:hidden}
.rock .key{background:none;box-shadow:none;border-radius:0}
.col.rock .key{padding-block:var(--space-24)}
.rock .key:active{opacity:1;background:var(--accent-soft)}
/* kaynaklar */
.src{display:grid;justify-items:start;align-content:center;gap:var(--space-2);min-width:0;padding:var(--space-8) var(--space-12);border-radius:var(--radius-card);text-align:start}
.src svg{color:var(--accent);margin-bottom:var(--space-4)}
.src b,.src small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.src b{font:600 var(--text-secondary) var(--font)}
.src small{font:400 var(--text-label) var(--font);color:var(--muted)}
.src[aria-pressed=true]{background:linear-gradient(var(--accent-hi),var(--accent));color:var(--on-accent)}
.src[aria-pressed=true] svg,.src[aria-pressed=true] small{color:inherit}
/* ekran secici: TV | Mi Box. Iki ekranda da ayni yerde durur. */
.seg{display:flex;min-width:0;border-radius:var(--radius-full);background:linear-gradient(var(--key),var(--key-low));box-shadow:inset 0 var(--stroke-1) 0 var(--edge),0 var(--space-4) var(--space-12) var(--shade)}
.seg .btn{flex:1 1 auto;min-width:var(--size-control);padding-inline:var(--space-8);border-radius:var(--radius-full);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.seg .btn[aria-pressed=false]{background:none;color:var(--ink)}
.sr{position:absolute;width:var(--stroke-1);height:var(--stroke-1);overflow:hidden;clip-path:inset(50%)}
#name-list{column-gap:var(--space-20)}
.pick{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 var(--space-8)}
.tick{display:flex;align-items:center;gap:var(--space-8);min-height:var(--size-control);font:400 var(--text-secondary) var(--font)}
.tick input{width:var(--size-icon);height:var(--size-icon);margin:0;accent-color:var(--accent)}
/* kutu ekrani */
#box{--art-dial:var(--art-dial-big);--art-ok:var(--art-ok-big)}
.vol{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:center;text-align:center}
/* Tuslar ekrani */
.four{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--space-8)}
.five{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-radius:var(--radius-full)}
.four .key{flex-direction:column;padding-block:var(--space-12)}
.four .key::before{content:"";width:var(--space-32);height:var(--space-8);border-radius:var(--radius-full);background:var(--tv)}
[data-key=Red]{--tv:var(--tv-red)}[data-key=Green]{--tv:var(--tv-green)}[data-key=Yellow]{--tv:var(--tv-yellow)}[data-key=Blue]{--tv:var(--tv-blue)}
.digits .key{padding-block:var(--space-12);min-height:var(--space-48)}
.digits .key.num{font:600 var(--text-number) var(--font)}
.inputs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-8)}
.inputs .btn{padding-inline:var(--space-8);overflow-wrap:anywhere;color:var(--ink)}
.inputs .btn:last-child:nth-child(3n+1){grid-column:1/-1}
/* kanallar */
.bar{position:sticky;top:0;z-index:1;-webkit-backdrop-filter:blur(var(--glass));backdrop-filter:blur(var(--glass));padding-block:var(--space-8);margin-block:calc(-1*var(--space-8));display:flex;flex-direction:column;gap:var(--space-8)}
.list{padding:0;overflow:hidden}
.ch,.more{width:100%;min-height:var(--size-control);padding:var(--space-8) var(--space-16);border:0;border-radius:0;background:none;text-align:start;display:grid;grid-template-columns:var(--space-48) minmax(0,1fr) auto;align-items:center;gap:var(--space-8)}
.ch+.ch,*+.more,.more+.ch,*+.sec{border-top:var(--stroke-1) solid var(--line)}
.ch .meta{font-variant-numeric:tabular-nums}
.ch[aria-current=true]{background:var(--accent-soft);font-weight:600}
.more{font-weight:600}
.more svg{color:var(--muted)}
.more[aria-expanded=true] svg{transform:rotate(90deg)}
.sec{padding:var(--space-12) var(--space-16) var(--space-8);font:600 var(--text-secondary) var(--font);color:var(--muted)}
.sec+.ch{border-top:0}
.tag{font:600 var(--text-label) var(--font);color:var(--accent)}
.empty{padding:var(--space-16);color:var(--muted)}
.btn[aria-pressed=true]{background:var(--accent);color:var(--on-accent)}
/* form */
.form{display:flex;flex-direction:column;gap:var(--space-12)}
.field{display:flex;flex-direction:column;gap:var(--space-4)}
.inp{width:100%;height:var(--size-control);padding:0 var(--space-12);border:var(--stroke-1) solid var(--line);background:var(--well)}
.inp[aria-invalid=true]{border-color:var(--bad)}
.err{font:400 var(--text-secondary) var(--font);color:var(--bad)}
.actions{display:flex;justify-content:flex-end;align-items:center;gap:var(--space-8);flex-wrap:wrap}
</style>
</head>
<body>
<p class="wrap meta" id="boot">Kumanda açılıyor. Bu yazı kalırsa sayfa betiği çalışmadı (A1).</p>
<main class="wrap" id="remote" hidden>
  <header class="head">
    <h1 id="title">TV Kumanda</h1>
    <div class="seg" role="group" aria-label="Kumanda seç" hidden></div>
    <button class="btn icon" type="button" id="open" aria-label="Ayarlar" title="Ayarlar"><svg viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg></button>
    <button class="btn icon power" type="button" data-cmd="power" aria-label="Güç" title="Güç"><svg viewBox="0 0 24 24"><path d="M12 3v9M6.5 6.8a8 8 0 1 0 11 0"/></svg></button>
    <p class="meta state" id="state" role="status">Bağlanıyor</p>
  </header>
  <section class="pad" aria-label="Yön tuşları ve menüler">
    <button class="tool" type="button" data-key="EPG" data-menu><span><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h4M7 17h7"/></svg></span>Rehber</button>
    <button class="tool" type="button" data-key="Options" data-menu><span><svg viewBox="0 0 24 24"><path d="M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11"/></svg></span>Seçenekler</button>
    <button class="tool" type="button" data-key="Return"><span><svg viewBox="0 0 24 24"><path d="M9 6l-5 5 5 5M4 11h10a5 5 0 0 1 0 10h-2"/></svg></span>Geri</button>
    <button class="tool" type="button" data-key="Home"><span><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9H4z"/></svg></span>Home</button>
    <div class="dial">
      <button class="dir up" type="button" data-key="Up" data-rep aria-label="Yukarı"><svg viewBox="0 0 24 24"><path d="M5 15l7-7 7 7"/></svg></button>
      <button class="dir left" type="button" data-key="Left" data-rep aria-label="Sol"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button class="dir right" type="button" data-key="Right" data-rep aria-label="Sağ"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
      <button class="dir down" type="button" data-key="Down" data-rep aria-label="Aşağı"><svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg></button>
      <button class="ok" type="button" data-key="Confirm">OK</button>
    </div>
  </section>
  <section class="three" aria-label="Ses ve kanal">
    <div class="col rock">
      <button class="key" type="button" data-key="VolumeUp" data-rep aria-label="Sesi aç"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
      <span class="meta">Ses</span>
      <button class="key" type="button" data-key="VolumeDown" data-rep aria-label="Sesi kıs"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
    </div>
    <div class="col">
      <button class="key" type="button" data-key="Mute"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/></svg>Sessiz</button>
      <button class="key" type="button" data-open="keys"><svg viewBox="0 0 24 24"><path stroke-width="4" d="M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01"/></svg>Tuşlar</button>
    </div>
    <div class="col rock">
      <button class="key" type="button" data-key="ChannelUp" data-rep aria-label="Sonraki kanal"><svg viewBox="0 0 24 24"><path d="M5 15l7-7 7 7"/></svg></button>
      <span class="meta">Kanal</span>
      <button class="key" type="button" data-key="ChannelDown" data-rep aria-label="Önceki kanal"><svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg></button>
    </div>
  </section>
  <section class="three" id="inputs" aria-label="Kaynaklar"></section>
</main>

<!-- Mi Box gibi kutular: tuslar TV uzerinden (HDMI-CEC) kutuya gider. Yon ve oynatma tuslari diger ekranlardan kopyalanir. -->
<main class="wrap" id="box" hidden>
  <header class="head">
    <h1 class="sr" id="box-name"></h1>
    <div class="seg" role="group" aria-label="Kumanda seç"></div>
    <button class="btn icon" type="button" id="box-open" aria-label="Ayarlar" title="Ayarlar"><svg viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg></button>
    <button class="btn icon power" type="button" data-cmd="boxpower" aria-label="Cihazı kapat" title="Cihazı kapat"><svg viewBox="0 0 24 24"><path d="M12 3v9M6.5 6.8a8 8 0 1 0 11 0"/></svg></button>
    <p class="meta state" id="box-state" role="status"></p>
  </header>
  <section class="pad" id="box-pad" aria-label="Yön tuşları"></section>
  <section class="three" aria-label="Geri, ana ekran ve sessiz">
    <button class="key" type="button" data-key="Return"><svg viewBox="0 0 24 24"><path d="M9 6l-5 5 5 5M4 11h10a5 5 0 0 1 0 10h-2"/></svg>Geri</button>
    <button class="key" type="button" data-cmd="boxhome"><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9H4z"/></svg>Home</button>
    <button class="key" type="button" data-key="Mute"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/></svg>Sessiz</button>
  </section>
  <section class="rock vol" aria-label="Ses">
    <button class="key" type="button" data-key="VolumeDown" data-rep aria-label="Sesi kıs"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
    <span class="meta">Ses</span>
    <button class="key" type="button" data-key="VolumeUp" data-rep aria-label="Sesi aç"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
  </section>
</main>

<main class="wrap" id="keys" hidden>
  <header class="head">
    <h1>Tuşlar</h1>
    <button class="btn" type="button" id="key-back">Kumanda</button>
    <p class="meta state" id="key-state" role="status"></p>
  </header>
  <section class="five rock" aria-label="Oynatma">
    <button class="key" type="button" data-key="Rewind" aria-label="Geri sar" title="Geri sar"><svg viewBox="0 0 24 24"><path d="M11 6l-7 6 7 6zM20 6l-7 6 7 6z"/></svg></button>
    <button class="key" type="button" data-key="Play" aria-label="Oynat" title="Oynat"><svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z"/></svg></button>
    <button class="key" type="button" data-key="Pause" aria-label="Duraklat" title="Duraklat"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button>
    <button class="key" type="button" data-key="Stop" aria-label="Durdur" title="Durdur"><svg viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg></button>
    <button class="key" type="button" data-key="Forward" aria-label="İleri sar" title="İleri sar"><svg viewBox="0 0 24 24"><path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/></svg></button>
  </section>
  <section class="inputs" aria-label="Menüler">
    <button class="btn" type="button" data-key="Display">Bilgi</button>
    <button class="btn" type="button" data-key="SubTitle">Altyazı</button>
    <button class="btn" type="button" data-key="Audio">Ses dili</button>
    <button class="btn" type="button" data-key="Exit">Çıkış</button>
    <button class="btn" type="button" data-key="Input" data-menu>Girişler</button>
    <button class="btn" type="button" data-key="SyncMenu" data-menu>Sync Menu</button>
    <button class="btn" type="button" data-key="Mode3D" data-menu>3D</button>
    <button class="btn" type="button" data-key="FootballMode">Futbol</button>
    <button class="btn" type="button" data-key="iManual" data-menu>i-Manual</button>
    <button class="btn" type="button" data-key="SEN" data-menu id="apps" hidden>Uygulamalar</button>
  </section>
  <section class="four" aria-label="Renkli tuşlar">
    <button class="key" type="button" data-key="Red">Kırmızı</button>
    <button class="key" type="button" data-key="Green">Yeşil</button>
    <button class="key" type="button" data-key="Yellow">Sarı</button>
    <button class="key" type="button" data-key="Blue">Mavi</button>
  </section>
  <section class="three digits" aria-label="Rakamlar">
    <button class="key num" type="button" data-key="Num1">1</button>
    <button class="key num" type="button" data-key="Num2">2</button>
    <button class="key num" type="button" data-key="Num3">3</button>
    <button class="key num" type="button" data-key="Num4">4</button>
    <button class="key num" type="button" data-key="Num5">5</button>
    <button class="key num" type="button" data-key="Num6">6</button>
    <button class="key num" type="button" data-key="Num7">7</button>
    <button class="key num" type="button" data-key="Num8">8</button>
    <button class="key num" type="button" data-key="Num9">9</button>
    <button class="key" type="button" data-key="Tv_Radio">TV / Radyo</button>
    <button class="key num" type="button" data-key="Num0">0</button>
    <button class="key" type="button" data-key="Teletext">Teletekst</button>
  </section>
</main>

<main class="wrap" id="channels" hidden>
  <header class="head">
    <h1>Kanallar</h1>
    <button class="btn icon" type="button" id="ch-load" aria-label="Listeyi yenile" title="Listeyi yenile"><svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.5-5.8M20 3v5h-5"/></svg></button>
    <button class="btn" type="button" id="ch-back">Kumanda</button>
    <p class="meta state" id="ch-state" role="status"></p>
  </header>
  <div class="bar">
    <input class="inp" id="q" type="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Kanal adı ya da numarası" aria-label="Kanal ara">
    <div class="two" id="kinds" hidden><button class="btn" type="button" data-kind="tv" aria-pressed="true">TV</button><button class="btn" type="button" data-kind="radio" aria-pressed="false">Radyo</button></div>
  </div>
  <section class="card list" id="list" aria-label="Kanal listesi"></section>
</main>

<main class="wrap" id="setup" hidden>
  <h1>TV bağlantısı</h1>
  <form class="card form" id="form" novalidate>
    <div class="field">
      <label class="meta" for="ip">TV'nin IP adresi</label>
      <input class="inp" id="ip" inputmode="decimal" autocomplete="off" autocorrect="off" placeholder="192.168.2.40" aria-describedby="ip-err">
      <p class="err" id="ip-err" role="alert" hidden></p>
    </div>
    <div class="actions"><span class="meta" id="find-state" role="status"></span><button class="btn" type="button" id="find">TV'yi bul</button></div>
    <div class="field">
      <label class="meta" for="psk">Pre-Shared Key (TV'de yazdığın kod)</label>
      <input class="inp" id="psk" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-describedby="psk-err">
      <p class="err" id="psk-err" role="alert" hidden></p>
    </div>
    <p class="err" id="form-err" role="alert" hidden></p>
    <div class="actions"><button class="btn" type="button" id="cancel" hidden>Vazgeç</button><button class="btn pri" type="submit" id="save">Bağlan</button></div>
  </form>
  <form class="card form" id="names" novalidate hidden>
    <h2>Cihaz adları</h2>
    <p class="meta">Düğmede görünecek adı yaz. Adı silersen yalnızca HDMI numarası görünür. Boş girişleri gizlemek için Göster işaretini kaldır.</p>
    <div class="two" id="name-list"></div>
    <div class="actions"><span class="meta" id="name-state" role="status"></span><button class="btn" type="submit">Kaydet</button></div>
  </form>
  <section class="card group">
    <h2>TV'de hazırlık</h2>
    <p class="meta">Ayarlar, Ağ, Ev Ağı Kurulumu, IP Control: Authentication için "Normal and Pre-Shared Key" seç, sonra Pre-Shared Key satırına bir kod yaz.</p>
    <p class="meta">iPhone yerel ağ izni sorarsa "İzin Ver" seç. Sormadıysa: iPhone Ayarlar, Gizlilik ve Güvenlik, Yerel Ağ, Scriptable.</p>
  </section>
  <section class="card group">
    <h2>Güncelleme</h2>
    <p class="meta" id="up-state" role="status">Kurulu sürüm okunuyor.</p>
    <div class="actions"><button class="btn" type="button" id="revert" hidden>Önceki sürüme dön</button><button class="btn" type="button" id="update">Güncelle</button></div>
  </section>
</main>
<script>
(function(){
var $=function(id){return document.getElementById(id)};
var queue=[],pending=0,saved=false,busy=false,linked=false;
/* Kopru: Scriptable duzenli olarak __take ile komutlari alir, __put ile yaniti verir. */
function send(m){m.at=Date.now();pending++;queue.push(m)}
/* Betik cevap vermezse: once bekler, sonra durdugunu nedeniyle yazar. Cevap gelince kendiliginden toparlar.
   Kod: surum / son yoklamadan beri sn / hareketsiz sn / ust uste hata */
var ver='',heard=0,quietFor=0,fails=0,lost=0;
function drop(){queue=queue.filter(function(m){return ['key','power','box','tv','play'].indexOf(m.t)<0});pending=queue.length;boxBusy=0} /* eski tuslar sonradan gitmesin */
setInterval(function(){
  if(!linked)return;
  var now=Date.now(),busyScript=pending>queue.length&&now-heard<60000;
  if(!lost&&queue.length&&!busyScript&&now-Math.max(queue[0].at,heard)>2500){lost=now;state('Yeniden bağlanıyor')}
  if(!lost)return;
  drop();
  if(now-lost>8000)state('Kumanda durdu. Kapatıp yeniden aç. (Kod: '+[ver,Math.round((now-heard)/1000),quietFor,fails].join('/')+')',true);
},500);
window.__take=function(q,e){
  linked=true;heard=Date.now();quietFor=q||0;fails=e||0;
  if(lost){lost=0;drop();if(saved)send({t:'check'})}
  pending=queue.length;return JSON.stringify({tick:tick,cmds:queue.splice(0)});
};
/* Ekran gorunurken artar, pencere kapaninca durur. */
var tick=0;(function beat(){tick++;requestAnimationFrame(beat)})();
window.__put=function(replies){heard=Date.now();replies.forEach(function(r){pending=Math.max(0,pending-1);receive(r)});return 'ok'};
setTimeout(function(){if(!linked){var t='Ekran açıldı ama Scriptable ile bağlantı kurulamadı (B1).';state(t,true);err('form',t)}},5000);

function state(t,bad){
  if(shown==='box')t=t.replace('Güç tuşuyla açmayı dene.','Üstten TV kumandasını seçip aç.');
  ['state','ch-state','key-state','box-state'].forEach(function(id){if($(id).textContent!==t)$(id).textContent=t;$(id).classList.toggle('bad',!!bad);$(id).classList.toggle('on',!bad&&/^(Bağlı|Açık)/.test(t))})}
function err(id,t){var e=$(id+'-err');e.textContent=t||'';e.hidden=!t;var f=$(id);if(f&&f.tagName==='INPUT'){if(t)f.setAttribute('aria-invalid','true');else f.removeAttribute('aria-invalid')}}
var shown='';
function view(id){if(id===shown)return;shown=id;$('boot').hidden=true;['remote','box','channels','keys','setup'].forEach(function(v){$(v).hidden=v!==id});scrollTo(0,0)}
/* Ustteki secim yalnizca kumandayi degistirir, TV'nin kaynagina dokunmaz. Kaynak degisince de kumanda degismez. Son secim hatirlanir. */
var sources=[],pick='';
function boxOf(i){return /^(box|cast)$/.test(iconFor(i.name||''))?i.name:''}
function boxName(){var i=sources.filter(function(x){return String(x.port)===pick})[0];return i?boxOf(i):''}
function show(setup){var n=boxName();if(n)$('box-name').textContent=n;view(setup?'setup':n?'box':'remote');segments()}
function segments(){
  var list=[{port:'tv',name:'TV'}].concat(sources.filter(boxOf).map(function(i){return{port:String(i.port),name:boxOf(i)}})),key=JSON.stringify(list),many=list.length>1;
  $('title').classList.toggle('sr',many);boxPowerLook();
  document.querySelectorAll('.seg').forEach(function(s){
    s.hidden=!many;
    if(s.dataset.list!==key){s.dataset.list=key;s.textContent='';list.forEach(function(i){var b=document.createElement('button');b.type='button';b.className='btn';b.dataset.go=i.port;b.textContent=i.name;s.appendChild(b)})}
    var on=s.closest('main').id==='box'?pick:'tv';
    [].forEach.call(s.children,function(b){b.setAttribute('aria-pressed',String(b.dataset.go===on))});
  });
}
function go(p){pick=p==='tv'?'':p;show(false);send({t:'screen',port:pick})}
/* Kutunun gucu ve ana ekrani: TV menusunde birkac tus surer, o sirada baska tus gonderilmez. */
var asleep='',boxBusy=0;
function boxDo(what,p){
  if(Date.now()<boxBusy)return;boxBusy=Date.now()+15000;
  state({off:'Cihaz kapatılıyor',home:'Ana ekran açılıyor',cast:'Chromecast ana ekrana dönüyor'}[what]);send({t:'box',do:what,port:p});
}
/* Chromecast'te guc ve Home tuslari acik uygulamayi kapatir, fotografli ekran gelir. */
function isCast(){return iconFor(boxName())==='cast'}
function boxPowerLook(){var b=document.querySelector('[data-cmd=boxpower]'),cast=isCast(),off=!cast&&!!pick&&asleep===pick;b.classList.toggle('power',!off);b.title=cast?'Ana ekrana dön':off?'Cihaz kapalı':'Cihazı kapat';b.setAttribute('aria-label',b.title)}
$('box-pad').appendChild(document.querySelector('.dial').cloneNode(true));
$('box').appendChild(document.querySelector('.five').cloneNode(true));
/* Kaynak kartlari. Simge cihaz adindan secilir. */
var ICONS={
  tv:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 21h8M8 2l4 4 4-4"/>',
  list:'<path d="M4 6h16M4 12h16M4 18h10"/>',
  hdmi:'<path d="M3 8h18v5l-3 4H6l-3-4zM8 12h8"/>',
  box:'<rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 13h.01M12 13h5"/>',
  cast:'<path d="M3 8V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-6M3 12a7 7 0 0 1 7 7M3 16a3 3 0 0 1 3 3"/>',
  game:'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M8 10v5M5.5 12.5h5M15 14h.01M18 11h.01"/>',
  disc:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/>',
  sound:'<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3"/><path d="M12 7h.01"/>',
  pc:'<rect x="4" y="5" width="16" height="11" rx="1"/><path d="M2 20h20"/>'
};
function iconFor(n){n=fold(n);
  return /cast/.test(n)?'cast':/play ?station|\bps ?\d|xbox|switch|nintendo|wii|konsol/.test(n)?'game':/blu|dvd|disk|disc/.test(n)?'disc':/sound|bar\b|audio|ses|hoparlor/.test(n)?'sound':/mac|pc\b|laptop|notebook|bilgisayar/.test(n)?'pc':/box|android|mi ?tv|google tv|apple|fire|stick|receiver|kutu|roku|shield/.test(n)?'box':'hdmi';
}
var active='';
function setActive(v){if(v!==undefined)active=String(v||'');document.querySelectorAll('.src[data-src]').forEach(function(b){var on=b.dataset.src===active;b.setAttribute('aria-pressed',String(on));b.lastChild.textContent=b.dataset.sub+(on?', açık':'')})}
function inputs(list){
  var box=$('inputs');box.textContent='';list=sources=list.filter(function(i){return !i.hidden});
  function add(icon,name,sub,data){var b=document.createElement('button');b.type='button';b.className='src';b.innerHTML='<svg viewBox="0 0 24 24">'+ICONS[icon]+'</svg>';[['b',name],['small',sub]].forEach(function(x){var e=document.createElement(x[0]);e.textContent=x[1];b.appendChild(e)});b.dataset.sub=sub;for(var k in data)b.dataset[k]=data[k];box.appendChild(b)}
  add('tv','TV','Yayın',{cmd:'tv',src:'tv'});
  list.forEach(function(i){var h='HDMI '+i.port,n=i.name||'';add(iconFor(n),n||h,n?h:'Giriş',{key:'Hdmi'+i.port,src:i.port})});
  add('list','Kanallar','Liste',{open:'channels'});
  setActive();segments();
}
function nameFields(list){
  var box=$('name-list');box.textContent='';
  list.forEach(function(i){var d=document.createElement('div'),l=document.createElement('label'),f=document.createElement('input'),r=document.createElement('div'),k=document.createElement('label'),c=document.createElement('input');d.className='field';r.className='pick';k.className='tick';c.type='checkbox';c.checked=!i.hidden;c.dataset.show=i.port;c.setAttribute('aria-label','HDMI '+i.port+' göster');k.appendChild(c);k.appendChild(document.createTextNode('Göster'));l.className='meta';l.htmlFor=f.id='name'+i.port;l.textContent='HDMI '+i.port;f.className='inp';f.maxLength=20;f.autocomplete='off';f.value=i.name||'';f.placeholder=i.port===1?'Örn. Mi Box':'';f.dataset.port=i.port;r.appendChild(l);r.appendChild(k);d.appendChild(r);d.appendChild(f);box.appendChild(d)});
}
function setBusy(v){busy=v;$('save').textContent=v==='save'?'Bağlanıyor':'Bağlan';$('find-state').textContent=v==='find'?'Aranıyor, 30 saniye kadar sürebilir':''}
/* TV kapaliyken birkac saniyede bir sorar, acilinca yazi kendiliginden duzelir. */
var retry=null;
function watchTv(off){
  clearTimeout(retry);
  if(off)retry=setTimeout(function(){if(document.hidden||pending||!$('setup').hidden)watchTv(true);else send({t:'check',auto:true})},3000);
}
function receive(r){
  if(r.config){asleep=r.config.asleep||'';pick=r.config.screen||''}
  if('asleep' in r){asleep=r.asleep;boxPowerLook()}
  if(r.config){ver=r.config.version;$('up-state').textContent='Sürüm '+r.config.version+' kurulu.';$('revert').hidden=!r.config.backup;saved=r.config.saved;$('ip').value=r.config.ip||'';$('psk').value='';$('psk').placeholder=saved?'Kayıtlı, değişmeyecekse boş bırak':'';$('cancel').hidden=$('names').hidden=!saved;inputs(r.config.inputs);nameFields(r.config.inputs);show(!saved);if(saved){state('Bağlanıyor');send({t:'check'})}}
  if(r.config)$('apps').hidden=!r.config.apps;
  if('apps' in r)$('apps').hidden=!r.apps;
  if(r.inputs){inputs(r.inputs);if($('setup').hidden||r.t==='names')nameFields(r.inputs)}
  if('now' in r)setActive(r.now);
  if(r.t==='names')$('name-state').textContent=r.error||'Kaydedildi';
  if(r.t==='box')boxBusy=0;
  if(r.state){state(r.state,r.bad);watchTv(r.off)}
  if(r.t==='channels')channels(r);
  if(r.t==='update'){upBusy=false;$('up-state').textContent=r.msg;$('up-state').className=r.bad?'err':'meta';if(r.backup)$('revert').hidden=false}
  if(r.t==='play'&&r.uri){playing=r.uri;mark()}
  if(r.t==='find'){setBusy(false);if(r.ip){$('ip').value=r.ip;err('ip');$('find-state').textContent='Bulundu: '+r.name}else err('ip',"TV bulunamadı. TV açık mı ve aynı Wi-Fi ağında mı bak ya da adresi elle yaz.")}
  if(r.t==='save'){setBusy(false);if(r.error)err(r.field||'form',r.error)}
}

/* Kanallar */
var all=null,playing='',kind='tv',loading=false,failed='';
function fold(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u0131/g,'i')}
/* Kablo temel paketinin sirasi: once acik HD, sonra SD. Listede olmayan ad en alttaki kapali bolume duser. */
var HD='Das Erste HD|ZDF HD|ZDFinfo HD|INFO HD|ZDFneo HD|neo HD|MDR Sachsen HD|WDR HD Köln|arte HD|NDR FS NDS HD|phoenix HD|3sat HD|BR Süd HD|rbb Berlin HD|KiKA HD|hr-fernsehen HD|SWR RP HD|DF1 HD|SR Fernsehen HD|ALEX BERLIN HD|Parlamentsfernsehen HD|rbb Brandenburg HD|Bibel TV HD|DELUXE MUSIC HD|123.live HD|HSE HD|HSE Extra HD|QVC HD|QVC ZWEI HD|QVC STYLE HD|Shop LC HD'.split('|');
var SD='RTL|ProSieben|VOX|SAT.1|kabel eins|RTLZWEI|COMEDY CENTRAL|ProSieben MAXX|ntv|NITRO|DMAX|Kabel Eins Doku|SUPER RTL|RTLup|TLC|SAT.1 GOLD|WELT|Disney TV|sixx|TELE 5|Nick|VOXup|SPORT1|N24 Doku|DELUXE MUSIC|TOGGO plus|Eurosport 1|MTV|HOME & GARDEN TV|NICETV|Spreekanal|TV BERLIN|HSE Trend|Juwelo|ANIXE+|Spirit TV|Al Jazeera International (eng)|BBC News (eng)|CGTN|CNBC (eng)|CNN International (eng)|DIE NEUE ZEIT TV|DOKUSAT|euronews|Hope TV|K-TV|SonLife (eng)|DMF|DMF2'.split('|');
var OTHER=HD.length+SD.length,order={},more=false;
function plain(s){return fold(s).replace(/[^a-z0-9]+/g,' ').trim()}
HD.concat(SD).forEach(function(x,i){order[plain(x)]=i});
function rank(c){var k=plain(c.name);return order.hasOwnProperty(k)?order[k]:OTHER}
function moreRow(t,count){
  var b=document.createElement('button');b.type='button';b.className='more';b.setAttribute('aria-expanded',String(more));
  b.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg><span></span><span class="tag"></span>';
  b.children[1].textContent=t;b.children[2].textContent=count;return b;
}
function channels(r){loading=false;failed=r.error||'';if(r.list){all=r.list;playing=r.playing||playing}draw()}
function loadChannels(fresh){if(loading)return;loading=true;failed='';if(fresh)all=null;draw();send({t:'channels',fresh:!!fresh})}
function note(t,label,fn){var d=document.createElement('div');d.className='empty form';var p=document.createElement('p');p.textContent=t;d.appendChild(p);if(label){var a=document.createElement('div');a.className='actions';var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=label;b.onclick=fn;a.appendChild(b);d.appendChild(a)}$('list').appendChild(d)}
function draw(){
  var box=$('list');box.textContent='';
  $('kinds').hidden=!(all&&all.some(function(c){return c.radio})&&all.some(function(c){return !c.radio}));
  if($('kinds').hidden&&all&&all.length)kind=all[0].radio?'radio':'tv';
  document.querySelectorAll('[data-kind]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.kind===kind))});
  if(loading&&!all)return note('Kanallar TV\'den okunuyor.');
  if(failed)return note(failed,'Tekrar dene',function(){loadChannels(true)});
  if(!all)return;
  if(!all.length)return note('TV\'de kayıtlı kanal yok. Önce TV\'nin kendi menüsünden kanal araması yap, sonra listeyi yenile.','Yenile',function(){loadChannels(true)});
  var q=fold($('q').value.trim()),f=document.createDocumentFragment(),n=0;
  var tv=all.filter(function(c){return (c.radio?'radio':'tv')===kind}),cable=kind==='tv'&&tv.filter(function(c){return rank(c)<OTHER}).length>=20;
  function hit(c){return !q||fold(c.name).indexOf(q)>=0||String(c.no).replace(/^0+/,'').indexOf(q.replace(/^0+(?=.)/,''))===0}
  function rows(list){list.forEach(function(c){
    var b=document.createElement('button');b.type='button';b.className='ch';b.dataset.uri=c.uri;
    [['meta',String(c.no).replace(/^0+(?=.)/,'')],['',c.name],['tag','']].forEach(function(x){var s=document.createElement('span');s.className=x[0];s.textContent=x[1];b.appendChild(s)});
    f.appendChild(b);n++;
  })}
  if(!cable)rows(tv.filter(hit));
  else [['HD',0,HD.length],['SD',HD.length,OTHER],['Açılmayanlar ve diğerleri',OTHER,OTHER+1]].forEach(function(g){
    var list=tv.filter(function(c){var r=rank(c);return r>=g[1]&&r<g[2]&&hit(c)}).sort(function(a,b){return rank(a)-rank(b)});
    if(!list.length)return;
    if(g[1]===OTHER&&!q){f.appendChild(moreRow(g[0],list.length));n++;if(more)rows(list);return}
    var h=document.createElement('h2');h.className='sec';h.textContent=g[0];f.appendChild(h);rows(list);
  });
  if(!n)return note('Aramaya uyan kanal yok.','Aramayı temizle',function(){$('q').value='';draw()});
  box.appendChild(f);mark();
}
function mark(){document.querySelectorAll('.ch').forEach(function(b){var on=b.dataset.uri===playing;if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');b.lastChild.textContent=on?'Açık':''})}
$('key-back').onclick=$('ch-back').onclick=function(){show(false)};
$('ch-load').onclick=function(){loadChannels(true)};
$('q').oninput=draw;
$('kinds').onclick=function(e){if(e.target.dataset.kind){kind=e.target.dataset.kind;draw()}};
$('list').onclick=function(e){if(e.target.closest('.more')){more=!more;draw();document.querySelector('.more').focus({preventScroll:true});return}var b=e.target.closest('.ch');if(!b)return;if(document.activeElement===$('q'))$('q').blur();state('Açılıyor: '+b.children[1].textContent);send({t:'play',uri:b.dataset.uri,name:b.children[1].textContent})};

/* Tuslar. Basili tutunca tekrar eder, onceki komut bitmeden yenisi gitmez. */
var timer=null,skip=false;
function fire(b){
  var c=b.dataset.cmd,k=b.dataset.key,m;
  if((c==='boxpower'||c==='boxhome')&&isCast())return boxDo('cast',pick);
  if(c==='boxpower')return asleep===pick?state('Cihaz kapalı. Kendi kumandasıyla açtıysan önce bir ok tuşuna bas.'):boxDo('off',pick);
  if(c==='boxhome')return boxDo('home',pick);
  if(Date.now()<boxBusy)return;
  m=c?{t:c}:{t:'key',key:k};
  if(asleep&&shown==='box'&&k&&!/^(Volume|Mute)/.test(k)){m.awake=true;asleep='';boxPowerLook()} /* kutuda geziniyor, demek ki acik */
  send(m);
}
function stop(){clearTimeout(timer);timer=null}
function again(b){timer=setTimeout(function(){if(!pending)fire(b);again(b)},180)}
document.addEventListener('pointerdown',function(e){
  skip=false;var b=e.target.closest&&e.target.closest('[data-rep]');if(!b||e.button)return;
  skip=true;stop();fire(b);timer=setTimeout(function(){again(b)},420);
});
['pointerup','pointercancel','blur'].forEach(function(n){addEventListener(n,stop)});
document.addEventListener('visibilitychange',function(){stop();if(!document.hidden&&saved&&!pending)send({t:'check'})}); /* ekrana donunce durumu tazele */
document.addEventListener('contextmenu',function(e){if(e.target.closest('.key'))e.preventDefault()});
document.addEventListener('click',function(e){
  var g=e.target.closest('[data-go]');if(g)return go(g.dataset.go);
  var o=e.target.closest('[data-open]');if(o){view(o.dataset.open);if(o.dataset.open==='channels')loadChannels(false);return}
  var b=e.target.closest('[data-key],[data-cmd]');if(!b)return;
  if(b.hasAttribute('data-rep')&&skip){skip=false;return}
  fire(b);
  if(b.hasAttribute('data-menu'))show(false); /* TV'de menu acildi, yon tuslari gerekiyor */
});

/* Guncelleme */
var upBusy=false;
function up(revert){if(upBusy)return;upBusy=true;$('up-state').className='meta';$('up-state').textContent=revert?'Önceki sürüm yükleniyor':'Yeni sürüm aranıyor';send({t:'update',revert:revert})}
$('update').onclick=function(){up(false)};
$('revert').onclick=function(){up(true)};

/* Ayarlar */
$('open').onclick=$('box-open').onclick=function(){$('name-state').textContent='';err('ip');err('psk');err('form');show(true)};
$('names').onsubmit=function(e){e.preventDefault();var n={},h={};document.querySelectorAll('#name-list .inp').forEach(function(f){n[f.dataset.port]=f.value.trim()});document.querySelectorAll('#name-list [data-show]').forEach(function(c){h[c.dataset.show]=!c.checked});$('name-state').textContent='Kaydediliyor';send({t:'names',names:n,hidden:h})};
$('name-list').oninput=function(){$('name-state').textContent=''};
$('cancel').onclick=function(){show(false)};
var okIp=function(){
  var v=$('ip').value.trim().replace(/,/g,'.');$('ip').value=v;
  var p=v.split('.'),good=p.length===4&&p.every(function(x){return /^\d{1,3}$/.test(x)&&+x<256});
  var home=good&&(p[0]==='10'||(p[0]==='192'&&p[1]==='168')||(p[0]==='172'&&+p[1]>15&&+p[1]<32));
  err('ip',home?'':"Adresi 192.168.2.40 gibi yaz ya da TV'yi bul düğmesine bas.");return home;
};
$('ip').oninput=function(){if($('ip').hasAttribute('aria-invalid'))err('ip')};
$('psk').oninput=function(){err('psk')};
$('find').onclick=function(){if(busy)return;err('ip');setBusy('find');send({t:'find',ip:$('ip').value.trim()})};
$('form').onsubmit=function(e){
  e.preventDefault();if(busy)return;err('form');
  var a=okIp(),psk=$('psk').value.trim(),b=!!psk||saved;err('psk',b?'':"TV'de belirlediğin kodu yaz.");
  if(!a||!b){$(a?'psk':'ip').focus();return}
  setBusy('save');send({t:'save',ip:$('ip').value,psk:psk});
};
inputs([1,2,3,4].map(function(n){return{port:n}}));
/*CFG*/
if(window.__demo==='kanal'){view('channels');state('Bağlı: KDL-50W815B');channels({list:HD.slice(0,8).concat(SD.slice(0,14),['RTL HD','Sky One','Bayerisches Fernsehen Süd mit einem sehr langen Namen']).map(function(n,i){return{uri:'tv:'+i,no:('00'+(i+1)).slice(-3),name:n}}).concat([{uri:'tv:r',no:'900',name:'radioeins',radio:true}]),playing:'tv:1'})}
else if(window.__demo==='tus'){view('keys');state('Bağlı: KDL-50W815B');$('apps').hidden=false}
else if(window.__demo){var ornek=[{port:1,name:'Mi Box'},{port:2,name:'Chromecast'},{port:3},{port:4,hidden:true}];if(window.__demo==='kutu')pick='1';if(window.__kapali)asleep='1';inputs(ornek);nameFields(ornek);$('names').hidden=false;setActive('1');state('Bağlı: KDL-50W815B');show(window.__demo==='setup')}else if(window.__cfg)receive({config:window.__cfg});
})();
</script>
</body>
</html>
`;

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
