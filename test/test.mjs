// Uctan uca: gercek betik + sahte Scriptable + gercek tarayici + sahte TV
import http from 'http'; import fs from 'fs'; import {createRequire} from 'module';
const require=createRequire(import.meta.url);
const pw=require('playwright');
const FS={};const FileManager={local:()=>({joinPath:(a,b)=>a+'/'+b,libraryDirectory:()=>'/lib',isFileStoredIniCloud:()=>false,fileExists:p=>p in FS,readString:p=>FS[p],writeString:(p,v)=>{FS[p]=v}})};
let CH=Array.from({length:123},(_,i)=>({uri:'tv:dvbc?trip=1.'+i,title:i===0?'Das Erste HD':i===1?'ZDF HD':i===2?'İstanbul Işık':i===50?'':'Kanal <b>'+(i+1),index:i,dispNum:String(i+1).padStart(3,'0'),programMediaType:i>=120?'radio':'tv'}));
// Alti parca: 1 tuslar ve ekranlar, 2 acilma ve kapanma, 3 kutu ekrani, 6 kapali TV, 4 ekran kilidi, 5 kablo kanal sirasi
const PART=process.argv[2];
const KARISIK=['RTL','Sky One','ZDF HD','RTL HD','arte HD','VOX','Das Erste HD','SAT.1','HOME & GARDEN TV','WDR HD Köln','kabel eins','Yeni <b>Kanal','MDR Sachsen HD','3sat HD','ProSieben','QVC HD','ntv','INFO HD','KiKA HD','DMAX','phoenix HD','TELE 5','ANIXE+','euronews','DF1 HD','SPORT1','WELT','TLC','sixx'];
if(PART==='5')CH=[...KARISIK.map(t=>[t,'tv']),['Das Erste HD Radyo','radio']].map(([title,programMediaType],i)=>({uri:'tv:dvbc?trip=9.'+i,title,index:i,dispNum:String(i+1).padStart(3,'0'),programMediaType}));
if(!PART){ // en cok 4 parca ayni anda, daha fazlasi zamana duyarli testleri sasirtiyor
  const {spawn}=await import('child_process'),sira=['1','2','3','4','6','5'];let hata=false;
  const calistir=n=>new Promise(d=>{let o='';const c=spawn(process.execPath,['test/test.mjs',n]),dur=setTimeout(()=>c.kill('SIGKILL'),80000);c.stdout.on('data',x=>o+=x);c.stderr.on('data',x=>o+=x);c.on('close',k=>{clearTimeout(dur);console.log(o);if(k!==0)hata=true;if(!/kontrol, \d+ hata/.test(o))console.log('HATA  parca '+n+' yarida kaldi');d()})});
  await Promise.all([1,2,3,4].map(async()=>{while(sira.length)await calistir(sira.shift())}));process.exit(hata?1:0)}
const PSK='4711',tv={uri:'extInput:hdmi?port=4',tvKey:true,lists:0,sorgu:0,infos:0,sen:true,empty:false,on:true,log:[],mode:'ok',authFail:0,delay:0};
const srv=http.createServer((q,s)=>{let b='';q.on('data',d=>b+=d).on('end',async()=>{
  if(tv.mode==='dead'){return}
  if(tv.delay)await new Promise(r=>setTimeout(r,tv.delay));
  const auth=q.headers['x-auth-psk']===PSK;
  if(q.url==='/sony/IRCC'){ if(!auth){s.writeHead(403);return s.end()}
    if(q.headers.soapaction!=='"urn:schemas-sony-com:service:IRCC:1#X_SendIRCC"'||!/<IRCCCode>.+<\/IRCCCode>/.test(b)){s.writeHead(500);return s.end()}
    const c=/<IRCCCode>(.+?)</.exec(b)[1];tv.log.push(c);if(c==='POWEROFF')tv.on=false;if(c==='AAAAAQAAAAEAAAAkAw=='&&tv.tvKey)tv.uri=CH[0].uri;s.writeHead(200);return s.end('<ok/>')}
  if(!q.url.startsWith('/sony/')||q.url==='/sony/ircc'){s.writeHead(404);return s.end('Not Found')}
  const m=JSON.parse(b);const ok=r=>s.end(JSON.stringify({result:r,id:1}));
  const priv=['getSystemInformation','setPowerStatus','getCurrentExternalInputsStatus','getContentList','getPlayingContentInfo','setPlayContent'];
  if(priv.includes(m.method)&&!auth){tv.authFail++;return s.end('{"error":[403,"Forbidden"],"id":1}')}
  const A=m.params&&m.params[0];
  if(m.method==='getSourceList')return ok([[{source:'tv:dvbt'},{source:'tv:dvbc'}]]);
  if(m.method==='getContentList'){tv.lists++;if(tv.empty||A.source!=='tv:dvbc')return s.end('{"error":[7,"Illegal State"],"id":1}');return ok([CH.slice(A.stIdx,A.stIdx+A.cnt)])}
  if(m.method==='getPlayingContentInfo')return tv.uri?ok([{uri:tv.uri}]):s.end('{"error":[7,"x"]}');
  if(m.method==='setPlayContent'){if(A.uri==='tv:'||/^extInput:/.test(A.uri)||CH.some(c=>c.uri===A.uri)){tv.uri=A.uri;return ok([])}return s.end('{"error":[3,"Illegal Argument"]}')}
  if(m.method==='getInterfaceInformation')return ok([{productName:'BRAVIA',modelName:'KDL-50W815B'}]);
  if(m.method==='getSystemInformation')return ok([{model:'KDL-50W815B'}]);
  if(m.method==='getPowerStatus'&&++tv.sorgu)return ok([{status:tv.on?'active':'standby'}]);
  if(m.method==='setPowerStatus'){tv.on=true;return ok([])}
  if(m.method==='getRemoteControllerInfo'&&++tv.infos)return ok([{bundled:true},[{name:'PowerOff',value:'POWEROFF'},{name:'VolumeUp',value:'VOLUP'},{name:'Return',value:'RET'},{name:'Pause',value:'PAUSETV'},...(tv.sen?[{name:'SEN',value:'SENTV'}]:[])]]);
  if(m.method==='getCurrentExternalInputsStatus')return ok([[...[1,2,3,4].map(n=>({uri:'extInput:hdmi?port='+n,title:'HDMI '+n,label:n===1?'Mi Box S':''})),{uri:'extInput:cec?type=player&port=2&logicalAddr=4',title:'Chromecast',label:''},{uri:'extInput:cec?type=player&port=1&logicalAddr=4',title:'Oynatıcı 2',label:''}]]);
  s.end('{"error":[12,"No Such Method"]}')})}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));const port=srv.address().port,TVIP='192.168.2.40';
const br=await pw.chromium.launch();
const kc=new Map(),gh={down:false,code:''},SELF='/docs/TV Kumanda.js',SRC=fs.readFileSync('TV-Kumanda.js','utf8');FS[SELF]=SRC;const VER=+/^const VERSION = (\d+);$/m.exec(SRC)[1];let page,closeView,errors=[],mode='',gone=false,hang=false,evals=0;const Timer={schedule:(ms,r,f)=>{const t=setTimeout(f,ms);return{invalidate:()=>clearTimeout(t)}}};
const Keychain={contains:k=>kc.has(k),get:k=>kc.get(k),set:(k,v)=>kc.set(k,v)};
// 44: Mi Box (Chromecast'i de var, model baska), 55: eski Chromecast
const cast={acik:'YouTube',log:[],inat:false,yok:false};
const castYanit=(u,m)=>{cast.log.push(m+' '+u.hostname.split('.').pop()+u.pathname);if(u.hostname.endsWith('.44'))return u.pathname==='/ssdp/device-desc.xml'?[200,'<modelName>MIBOX4</modelName>']:[404,''];
  if(u.pathname==='/ssdp/device-desc.xml')return[200,'<modelName>Chromecast</modelName>'];const a=/^\/apps\/(YouTube|Netflix)(\/run)?$/.exec(u.pathname);if(!a)return[404,''];
  if(m==='DELETE'){if(!cast.inat&&(a[2]||cast.kisa))cast.acik='';return[cast.inat?403:200,'']}const r=cast.acik===a[1];return[200,'<service><name>'+a[1]+'</name><state>'+(r?'running':'stopped')+'</state>'+(r?'<link rel="run" href="run"/>':'')+'</service>']};
class Req{constructor(u){this.url=u}async loadString(){const u=new URL(this.url);if(u.port==='8008'){if(this.headers||this.body)throw Error('Chromecast e fazla bilgi');if(!cast.yok&&/^192\.168\.2\.(44|55)$/.test(u.hostname)){const[k,y]=castYanit(u,this.method);this.response={statusCode:k};if(!y)throw Error('bos yanit');return y}}
  if(/github/.test(u.hostname)){if(gh.down||(gh.api===false&&u.hostname==='api.github.com')){this.response={statusCode:404};return 'x'}this.response={statusCode:200};return gh.code}
  if(u.hostname!==TVIP){await new Promise(r=>setTimeout(r,5));throw Error('timeout')}
  const r=await fetch('http://127.0.0.1:'+port+u.pathname,{method:this.method,headers:this.headers,body:this.body,signal:AbortSignal.timeout(this.timeoutInterval*1000)});
  this.response={statusCode:r.status};return r.text()}}
class WV{async loadHTML(h){page=await br.newPage({viewport:{width:390,height:760},hasTouch:true,isMobile:true});page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(4000);await page.setContent(h)}
  present(){if(mode==='erken')return Promise.resolve();if(mode==='habersiz')return new Promise(()=>{});const t0=Date.now();return new Promise(r=>closeView=()=>{ // betik ilk bir saniyedeki kapanmayi yanlis alarm sayar, yavas bilgisayarda pencere gec acilir
    const son=()=>{gone=true;r()},kalan=1050-(Date.now()-t0);if(kalan>0)setTimeout(son,kalan);else son()})}
  async evaluateJavaScript(js,cb){evals++;if(mode==='kayip'){mode='';return new Promise(()=>{})}if(mode==='kopuk'||(gone&&hang))return new Promise(()=>{});const v=await page.evaluate(js=>(0,eval)(js),js);if(v===undefined)throw Error('unsupported type');return v}}
const AF=Object.getPrototypeOf(async()=>{}).constructor;
let opened=[],scheme='scriptable:///run/Tv%20Kumanda';const Safari={open:u=>opened.push(u)},URLScheme={forRunningScript:()=>{if(!scheme)throw Error('yok');return scheme}};
const run=(quiet,q={direkt:'1'})=>(gone=false,0)||new AF('WebView','Request','Keychain','Script','Timer','FileManager','module','args','Safari','URLScheme',fs.readFileSync('TV-Kumanda.js','utf8').replace('const QUIET = 40000, OPEN = 900000;',m=>quiet?`const QUIET = ${quiet}, OPEN = ${quiet};`:m))(WV,Req,Keychain,{complete(){}},Timer,FileManager,{filename:SELF},{queryParameters:q},Safari,URLScheme);
const wait=ms=>new Promise(r=>setTimeout(r,ms));let n=0,bad=0;
const ok=(t,c,x='')=>{n++;if(!c)bad++;console.log(c?'TAMAM':'HATA ',t,c?'':x)};
const st=()=>page.textContent('#state');
const press=async(sel,code)=>{tv.log=[];await page.tap(sel);await wait(300);ok('tus '+sel,tv.log.length===1&&tv.log[0]===code,JSON.stringify(tv.log))};
let p;
if(PART==='1'){
p=run();await wait(700);
ok('ilk acilista kurulum ekrani',await page.isVisible('#setup')&&!await page.isVisible('#remote'));
await page.fill('#ip','8.8.8.8');await page.click('#save');ok('ev agi disi adres ve bos kod reddedilir',await page.isVisible('#ip-err')&&await page.isVisible('#psk-err'));
await page.fill('#ip','');await page.click('#find');await page.waitForFunction(()=>document.getElementById('ip').value);ok('TV aranip bulunur',await page.inputValue('#ip')===TVIP);
await page.fill('#psk','0000');await page.click('#save');await wait(400);ok('yanlis kod anlasilir',/kabul etmedi/.test(await page.textContent('#psk-err'))&&!kc.has('tv-kumanda'),await page.textContent('#psk-err'));
await page.fill('#psk',PSK);await page.click('#save');await wait(700);ok('dogru kodla kumanda acilir',await page.isVisible('#remote')&&await st()==='Bağlı: KDL-50W815B',await st());
const kart=async n=>(await page.textContent(`[data-src="${n}"]`)).replace(/, açık$/,"");ok('giris adi TV den gelir',await kart(1)==='Mi Box SHDMI 1',await kart(1));ok('HDMI cihazi kendini tanitirsa adi gelir',await kart(2)==='ChromecastHDMI 2',await kart(2));ok('adsiz giris',await kart(3)==='HDMI 3Giriş',await kart(3));
await page.tap('#open');await page.fill('#name3','PS <b>5');await page.fill('#name1','Salon');await page.tap('#names [type=submit]');await wait(300);ok('cihaz adi kaydedilir',await page.textContent('#name-state')==='Kaydedildi'&&await kart(3)==='PS <b>5HDMI 3'&&await kart(1)==='SalonHDMI 1');
await page.tap('#save');await wait(700);ok('yeniden baglaninca adlar kalir',await page.isVisible('#remote')&&await kart(3)==='PS <b>5HDMI 3'&&JSON.parse(kc.get('tv-kumanda')).psk===PSK);
await page.tap('#open');await page.fill('#name1','');await page.tap('#names [type=submit]');await wait(300);ok('silinen ad geri gelmez',await kart(1)==='HDMI 1Giriş'&&await page.inputValue('#name1')==='',await kart(1));await page.fill('#name1','Mi Box S');await page.tap('#names [type=submit]');await wait(300);ok('TV adi yeniden yazilabilir',await kart(1)==='Mi Box SHDMI 1'&&!('1' in JSON.parse(kc.get('tv-kumanda')).names));await page.tap('#cancel');
const C=Object.entries({Up:'AAAAAQAAAAEAAAB0Aw==',Down:'AAAAAQAAAAEAAAB1Aw==',Left:'AAAAAQAAAAEAAAA0Aw==',Right:'AAAAAQAAAAEAAAAzAw==',Confirm:'AAAAAQAAAAEAAABlAw==',Return:'RET',EPG:'AAAAAgAAAKQAAABbAw==',Options:'AAAAAgAAAJcAAAA2Aw==',Home:'AAAAAQAAAAEAAABgAw==',VolumeUp:'VOLUP',VolumeDown:'AAAAAQAAAAEAAAATAw==',Mute:'AAAAAQAAAAEAAAAUAw==',ChannelUp:'AAAAAQAAAAEAAAAQAw==',ChannelDown:'AAAAAQAAAAEAAAARAw==',Hdmi1:'AAAAAgAAABoAAABaAw==',Hdmi2:'AAAAAgAAABoAAABbAw==',Hdmi3:'AAAAAgAAABoAAABcAw==',Hdmi4:'AAAAAgAAABoAAABdAw=='});
for(const [k,c] of C){await press(`[data-key=${k}]`,c);ok('  '+k+' kumandayi degistirmez',await page.isVisible('#remote'))}
{const on=()=>page.evaluate(()=>[...document.querySelectorAll('.src[aria-pressed=true]')].map(b=>b.dataset.src).join());ok('acik giris isaretli',await on()==='4'&&/, açık$/.test(await page.textContent("[data-src=\"4\"]")),await on());await page.tap('[data-key=Hdmi1]');await wait(300);ok('isaret tasinir',await on()==='1',await on())}
await page.tap('[data-open=keys]');ok('Tuslar ekrani acilir',await page.isVisible('#keys')&&!await page.isVisible('#remote')&&await page.textContent('#key-state')==='Bağlı: KDL-50W815B');
const K=Object.entries({Rewind:'AAAAAgAAAJcAAAAbAw==',Play:'AAAAAgAAAJcAAAAaAw==',Pause:'PAUSETV',Stop:'AAAAAgAAAJcAAAAYAw==',Forward:'AAAAAgAAAJcAAAAcAw==',Display:'AAAAAQAAAAEAAAA6Aw==',SubTitle:'AAAAAgAAAJcAAAAoAw==',Audio:'AAAAAQAAAAEAAAAXAw==',Exit:'AAAAAQAAAAEAAABjAw==',FootballMode:'AAAAAgAAABoAAAB2Aw==',Red:'AAAAAgAAAJcAAAAlAw==',Green:'AAAAAgAAAJcAAAAmAw==',Yellow:'AAAAAgAAAJcAAAAnAw==',Blue:'AAAAAgAAAJcAAAAkAw==',Num1:'AAAAAQAAAAEAAAAAAw==',Num2:'AAAAAQAAAAEAAAABAw==',Num3:'AAAAAQAAAAEAAAACAw==',Num4:'AAAAAQAAAAEAAAADAw==',Num5:'AAAAAQAAAAEAAAAEAw==',Num6:'AAAAAQAAAAEAAAAFAw==',Num7:'AAAAAQAAAAEAAAAGAw==',Num8:'AAAAAQAAAAEAAAAHAw==',Num9:'AAAAAQAAAAEAAAAIAw==',Num0:'AAAAAQAAAAEAAAAJAw==',Tv_Radio:'AAAAAgAAABoAAABXAw==',Teletext:'AAAAAQAAAAEAAAA/Aw=='});
for(const [k,c] of K)await press(`#keys [data-key=${k}]`,c);
ok('bu tuslar ekranda kalir',await page.isVisible('#keys'));
tv.log=[];tv.delay=60;for(const k of ['Num1','Num1','Num0'])await page.tap(`[data-key=${k}]`);await wait(500);tv.delay=0;ok('rakamlar sirayla gider (110)',tv.log.join()===['Num1','Num1','Num0'].map(k=>Object.fromEntries(K)[k]).join(),tv.log.join());
await page.tap('#key-back');ok('Kumanda dugmesi geri doner',await page.isVisible('#remote'));
const M=Object.entries({SyncMenu:'AAAAAgAAABoAAABYAw==',Input:'AAAAAQAAAAEAAAAlAw==',Mode3D:'AAAAAgAAAHcAAABNAw==',iManual:'AAAAAgAAABoAAAB7Aw==',SEN:'SENTV'});
for(const [k,c] of M){await page.tap('[data-open=keys]');await press(`#keys [data-key=${k}]`,c);ok('  '+k+' sonrasi yon tuslari',await page.isVisible('#remote')&&!await page.isVisible('#keys'))}
ok('ekrandaki her tus denendi',await page.evaluate(n=>document.querySelectorAll('#keys [data-key]').length===n,K.length+M.length));
await page.tap('[data-cmd=tv]');await wait(1700);ok('TV dugmesi yayina gecer',tv.uri===CH[0].uri&&await st()==='TV yayını açık',await st());
tv.uri='extInput:hdmi?port=2';tv.tvKey=false;await page.tap('[data-cmd=tv]');await wait(1700);ok('TV tusu ise yaramazsa yedek yol',tv.uri==='tv:');tv.tvKey=true;tv.uri=CH[0].uri;
await page.tap('[data-open=channels]');await wait(500);const rows=()=>page.locator('.ch').count();
ok('kanal listesi sayfa sayfa okunur (119 TV)',await rows()===119,await rows());ok('acik kanal isaretli',/Das Erste/.test(await page.textContent('[aria-current=true]')));
ok('kanal adi HTML olarak islenmez',/Kanal <b>4/.test(await page.textContent('.ch:nth-child(4)')));
await page.fill('#q','isik');ok('Turkce harfle arama',await rows()===1);await page.fill('#q','2');ok('numarayla arama',/ZDF/.test(await page.textContent('.ch')));
await page.fill('#q','zdf');await page.tap('.ch');await wait(300);ok('dokununca kanal acilir',tv.uri===CH[1].uri&&await page.textContent('#ch-state')==='Açık: ZDF HD');
await page.fill('#q','yokboyle');ok('sonuc yoksa soyler',/uyan kanal yok/.test(await page.textContent('#list')));await page.fill('#q','');await page.tap('[data-kind=radio]');ok('radyo ayri',await rows()===3);await page.tap('[data-kind=tv]');
const before=tv.lists;await page.tap('#ch-back');await page.tap('[data-open=channels]');await wait(300);ok('ikinci acilis kayitli listeden',tv.lists===before&&await rows()===119);
await page.tap('#ch-load');await wait(500);ok('yenile TV den okur',tv.lists>before&&await rows()===119);
tv.empty=true;await page.tap('#ch-load');await wait(400);ok('kanal yoksa aciklar',/kayıtlı kanal yok/.test(await page.textContent('#list')));tv.empty=false;
await page.tap('#ch-back');
tv.log=[];tv.delay=60;for(let i=0;i<6;i++)await page.tap('[data-key=VolumeUp]');await wait(900);ok('hizli 6 dokunus = 6 komut',tv.log.length===6,tv.log.length);
tv.log=[];const bx=await page.locator('#remote [data-key=VolumeUp]').boundingBox();await page.mouse.move(bx.x+20,bx.y+20);await page.mouse.down();await wait(1500);await page.mouse.up();await wait(200);const h=tv.log.length;await wait(500);ok('basili tutunca tekrar, birakinca durur ('+h+')',h>=4&&h<=8&&tv.log.length===h);
tv.log=[];await page.focus('[data-key=VolumeUp]');await page.keyboard.press('Enter');await wait(200);ok('VoiceOver/klavye ile de calisir',tv.log.length===1,tv.log.length);tv.delay=0;
await page.tap('[data-cmd=power]');await wait(250);ok('guc: kapatir',!tv.on);
await page.tap('[data-cmd=power]');await wait(250);ok('guc: beklemeden acar',tv.on&&await st()==='TV açılıyor');
await page.tap('#open');const up=()=>page.textContent('#up-state');const tapUp=async s=>{await page.tap(s);await wait(400)};
ok('kurulu surum yazar',await up()===`Sürüm ${VER} kurulu.`&&!await page.isVisible('#revert'),await up());
gh.code=SRC;await tapUp('#update');ok('ayni surum: degisiklik yok',/en yenisi/.test(await up())&&FS[SELF]===SRC,await up());
gh.down=true;await tapUp('#update');ok('internet yoksa soyler',/ulaşılamadı/.test(await up())&&FS[SELF]===SRC);gh.down=false;
const V6=SRC.replace(`const VERSION = ${VER};`,`const VERSION = ${VER+1};`);
gh.code=V6.slice(0,9000);await tapUp('#update');ok('yarim dosya kurulmaz',/bozuk/.test(await up())&&FS[SELF]===SRC);
gh.code=V6.replace('const HDMI = [','const HDMI = [[');await tapUp('#update');ok('sozdizimi bozuk dosya kurulmaz',/bozuk/.test(await up())&&FS[SELF]===SRC);
gh.code=V6;gh.api=false;await tapUp('#update');ok('yeni surum kurulur (yedek adresten)',(await up()).includes(`Sürüm ${VER+1} kuruldu`)&&FS[SELF]===V6&&await page.isVisible('#revert'),await up());
await tapUp('#revert');ok('onceki surume doner',(await up()).includes(`Sürüm ${VER} kuruldu`)&&FS[SELF]===SRC,await up());
await page.tap('#save');await wait(600);ok('ayarda bos kod kayitli kodu korur',await page.isVisible('#remote'));
closeView();ok('kapaninca betik hemen biter',await Promise.race([p.then(()=>1),wait(300)])===1);await wait(200);let ev=evals;await wait(600);ok('kapaninca arka planda yoklama kalmaz',evals===ev,evals-ev);
{const old=JSON.parse(kc.get('tv-kumanda'));delete old.keys;old.codes={Return:'RET'};kc.set('tv-kumanda',JSON.stringify(old));const i=tv.infos;p=run();await wait(1300);const c=JSON.parse(kc.get('tv-kumanda'));ok('eski kayitta tus kodlari bir kez tazelenir',tv.infos===i+1&&c.codes.Pause==='PAUSETV'&&c.psk===PSK&&c.codes.SEN==='SENTV',JSON.stringify(c));
await page.tap('[data-open=keys]');ok('Uygulamalar tazelemeden sonra gorunur',await page.isVisible('[data-key=SEN]'));const kh=await page.evaluate(()=>document.documentElement.scrollHeight);ok('tuslar 760 px ekrana sigar ('+kh+')',kh<=760);closeView();await p;
p=run();await wait(1300);ok('ikinci acilista tekrar sorulmaz',tv.infos===i+1);closeView();await p;
delete c.keys;delete c.codes.SEN;kc.set('tv-kumanda',JSON.stringify(c));tv.sen=false;p=run();await wait(1300);await page.tap('[data-open=keys]');ok('TV vermiyorsa Uygulamalar gizli',!await page.isVisible('[data-key=SEN]'));tv.sen=true;closeView();await p}
hang=true;p=run();await wait(1300);closeView();ok('sayfa cevap vermeden kapansa da biter',await Promise.race([p.then(()=>1),wait(300)])===1);hang=false;
p=run();await wait(1300);await page.tap('[data-open=channels]');await page.tap('#ch-load');closeView();ok('islem surerken kapansa da biter',await Promise.race([p.then(()=>1),wait(300)])===1);await wait(300);
p=run();await wait(700);ok('ikinci acilis dogrudan kumanda',await page.isVisible('#remote')&&await st()==='Bağlı: KDL-50W815B');
await page.screenshot({path:'onizleme/calisan.png'});const o=await page.evaluate(()=>document.documentElement.scrollHeight);ok('760 px ekrana sigar ('+o+')',o<=760);
await wait(600);closeView();await p;
}else if(PART==='5'){
kc.set('tv-kumanda',JSON.stringify({ip:TVIP,psk:PSK,model:'KDL-50W815B'}));p=run();await wait(1300);await page.tap('[data-open=channels]');await wait(500);
const gor=()=>page.evaluate(()=>[...document.querySelectorAll('#list > *')].map(e=>e.matches('.ch')?e.children[1].textContent:'#'+(e.matches('.more')?e.children[1].textContent:e.textContent)));
const HD=['Das Erste HD','ZDF HD','INFO HD','MDR Sachsen HD','WDR HD Köln','arte HD','phoenix HD','3sat HD','KiKA HD','DF1 HD','QVC HD'],SD=['RTL','ProSieben','VOX','SAT.1','kabel eins','ntv','DMAX','TLC','WELT','sixx','TELE 5','SPORT1','HOME & GARDEN TV','ANIXE+','euronews'],DIGER=['Sky One','RTL HD','Yeni <b>Kanal'],B='#Açılmayanlar ve diğerleri';
const esit=(a,b)=>JSON.stringify(a)===JSON.stringify(b);let g=await gor();
ok('once HD, sonra SD, digerleri kapali',esit(g,['#HD',...HD,'#SD',...SD,B]),g.join('|'));
ok('hicbir kanal kaybolmaz',HD.length+SD.length+DIGER.length===KARISIK.length&&await page.textContent('.more .tag')==='3',await page.textContent('.more .tag'));
ok('TV numarasi degismeden yazar',await page.textContent('.ch .meta')==='7',await page.textContent('.ch .meta'));
await page.tap('.more');g=await gor();ok('dokununca digerleri acilir',esit(g,['#HD',...HD,'#SD',...SD,B,...DIGER])&&await page.getAttribute('.more','aria-expanded')==='true',g.join('|'));
await page.tap('.more');ok('yine dokununca kapanir',esit(await gor(),['#HD',...HD,'#SD',...SD,B])&&await page.getAttribute('.more','aria-expanded')==='false'&&await page.evaluate(()=>document.activeElement.className==='more'));
await page.fill('#q','rtl');g=await gor();ok('arama kapali olanlari da bulur',esit(g,['#SD','RTL',B,'RTL HD']),g.join('|'));
await page.fill('#q','sky');await page.tap('.ch');await wait(300);ok('digerlerinden kanal acilir',tv.uri===CH[1].uri&&await page.textContent('#ch-state')==='Açık: Sky One');await page.fill('#q','');
await page.tap('.ch');await wait(300);ok('siralı listeden dogru kanal acilir',tv.uri===CH[6].uri&&/Das Erste HD/.test(await page.textContent('[aria-current=true]')),tv.uri);
await page.tap('[data-kind=radio]');ok('radyo kendi sirasinda',esit(await gor(),['Das Erste HD Radyo']));closeView();await p;
}else if(PART==='2'){
kc.set('tv-kumanda',JSON.stringify({ip:TVIP,psk:PSK,model:'KDL-50W815B'}));
{const A='tv-kumanda-acilis',end=x=>Promise.race([x.then(()=>1),wait(400)]);const normal=async t=>{page=null;const x=run(0,{});await wait(1300);ok(t,!!page&&await page.isVisible('#remote')&&!opened.length);closeView();await x};
page=null;ok('kisayoldan acilinca hemen biter',await end(run(0,{}))===1&&!page);ok('kendini adresiyle acar',opened.join()==='scriptable:///run/Tv%20Kumanda?direkt=1',opened.join());opened=[];
p=run();await wait(1300);ok('adresle acilinca kumanda gelir',await page.isVisible('#remote')&&!opened.length&&kc.get(A)==='oldu');closeView();await p;
ok('sonraki kisayol yine adresle',await end(run(0,{}))===1&&opened.length===1);opened=[];
await normal('hemen ikinci acilis dogrudan acilir');ok('hemen ikinci acilis vazgecirmez',/^denendi/.test(kc.get(A)));
kc.set(A,'denendi:'+(Date.now()-60000));await normal('adres ise yaramadiysa eskisi gibi acilir');ok('bu surumde bir daha denemez',kc.get(A)==='olmuyor:'+VER);await normal('sonra da eskisi gibi acilir');
kc.set(A,'olmuyor:'+(VER-1));ok('yeni surum yeniden dener',await end(run(0,{}))===1&&opened.length===1);opened=[];
kc.delete(A);scheme='';await normal('adres alinamazsa da acilir');scheme='scriptable:///run?scriptName=Tv%20Kumanda';await end(run(0,{}));ok('eski adres bicimi',opened.join().endsWith('Kumanda&direkt=1'),opened.join());opened=[]}
mode='habersiz';p=run(4000);await wait(1300);await page.evaluate(()=>{window.requestAnimationFrame=()=>0});ok('kapanma haberi gelmese de biter',await Promise.race([p.then(()=>1),wait(15000)])===1);await page.tap('[data-key=Home]');await wait(2900);ok('once yeniden baglaniyor der',await st()==='Yeniden bağlanıyor',await st());await wait(8500);ok('duran betik nedenini yazar',/^Kumanda durdu.*Kod: \d+\/\d+\/\d+\/\d+\)$/.test(await st()));mode='';
mode='erken';p=run(1500);await wait(700);await press('[data-key=Home]','AAAAAQAAAAEAAABgAw==');ok('present erken bitse de calisir',await st()==='Bağlı: KDL-50W815B');await wait(2500);ok('ekran acikken durmaz',await Promise.race([p.then(()=>1),wait(50)])!==1);await page.evaluate(()=>{window.requestAnimationFrame=()=>0});ok('erken donuste de kapaninca biter',await Promise.race([p.then(()=>1),wait(4500)])===1);
mode='kopuk';run();await wait(5400);ok('kopru yoksa siyah kalmaz, soyler',/B1/.test(await st())&&await page.isVisible('#remote'));
}else if(PART==='6'){
kc.set('tv-kumanda',JSON.stringify({ip:TVIP,psk:PSK,model:'KDL-50W815B'}));
p=run();await wait(1300);
tv.mode='dead';await page.tap('[data-key=Mute]');await wait(4400);ok('TV cevap vermezse soyler',/^TV uykuda olabilir/.test(await st()));await page.screenshot({path:'onizleme/hata.png'});
await wait(6000);ok('beklerken yazi durur',/^TV uykuda olabilir/.test(await st()),await st());tv.log=[];tv.mode='ok';await wait(6000);ok('TV donunce dokunmadan toparlar',await st()==='Bağlı: KDL-50W815B'&&!tv.log.length,await st());await press('[data-key=Mute]','AAAAAQAAAAEAAAAUAw==');
tv.on=false;await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await wait(400);ok('kapali TV soylenir',/^TV kapalı/.test(await st()),await st());tv.on=true;await wait(4500);ok('orijinal kumandayla acilinca anlar',await st()==='Bağlı: KDL-50W815B',await st());{const n=tv.sorgu;await wait(5000);ok('bagliyken bosuna sormaz',tv.sorgu===n,tv.sorgu-n)}
closeView();await p;
}else if(PART==='3'){
kc.set('tv-kumanda',JSON.stringify({ip:TVIP,psk:PSK,model:'KDL-50W815B'}));
const box=()=>page.isVisible('#box'),kum=()=>page.isVisible('#remote'),don=()=>page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange'))),KUTU='extInput:cec?type=player&port=1&logicalAddr=4';
const sec=()=>page.evaluate(()=>[...document.querySelectorAll('main:not([hidden]) .seg .btn')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')).join()),kayit=()=>JSON.parse(kc.get('tv-kumanda')),guc=()=>page.getAttribute('#box [data-cmd=boxpower]','aria-label'),yazi=()=>page.textContent('#box-state');
const AD={AAAAAgAAABoAAABYAw:'Sync',AAAAAQAAAAEAAAB1Aw:'Asagi',AAAAAQAAAAEAAABlAw:'OK'},iz=()=>tv.log.map(c=>AD[c.replace(/=+$/,'')]||c).join();
tv.uri=KUTU;p=run();await wait(1300);ok('kaynak kutu olsa da kumanda kendiliginden degismez',await kum()&&await sec()==='TV*,Mi Box S,Chromecast',await sec());
tv.uri=CH[0].uri;tv.log=[];await page.tap('#remote [data-go="1"]');await wait(300);ok('ustten secim yalnizca kumandayi degistirir',await box()&&await sec()==='TV,Mi Box S*,Chromecast'&&!tv.log.length&&tv.uri===CH[0].uri,iz()+tv.uri);
ok('secim kaydedilir',kayit().screen==='1');await don();await wait(400);ok('kaynak baska olsa da kutu kumandasi kalir',await box());
tv.log=[];await page.tap('#box [data-cmd=boxpower]');await wait(400);ok('baska kaynak aciksa menu acilmaz, soyler',!tv.log.length&&await box()&&/^Önce TV/.test(await yazi()),await yazi());
await page.tap('#box [data-go=tv]');await press('#remote [data-src="1"]','AAAAAgAAABoAAABaAw==');ok('HDMI karti yalnizca kaynagi degistirir',await kum());tv.uri=KUTU;
closeView();await p;await page.close();kc.set('tv-kumanda',JSON.stringify({...kayit(),screen:'1'}));p=run();await wait(1300);ok('son secilen kumandayla acilir',await box()&&await page.textContent('#box-name')==='Mi Box S'&&await yazi()==='Bağlı: KDL-50W815B',await yazi());
{const B=Object.entries({Up:'AAAAAQAAAAEAAAB0Aw==',Down:'AAAAAQAAAAEAAAB1Aw==',Left:'AAAAAQAAAAEAAAA0Aw==',Right:'AAAAAQAAAAEAAAAzAw==',Confirm:'AAAAAQAAAAEAAABlAw==',Return:'RET',VolumeUp:'VOLUP',VolumeDown:'AAAAAQAAAAEAAAATAw==',Mute:'AAAAAQAAAAEAAAAUAw==',Rewind:'AAAAAgAAAJcAAAAbAw==',Play:'AAAAAgAAAJcAAAAaAw==',Pause:'PAUSETV',Stop:'AAAAAgAAAJcAAAAYAw==',Forward:'AAAAAgAAAJcAAAAcAw=='});
for(const [k,c] of B)await press(`#box [data-key=${k}]`,c);ok('kutu ekranindaki her tus denendi',await page.evaluate(n=>document.querySelectorAll('#box [data-key]').length===n,B.length))}
{const h=await page.evaluate(()=>[document.documentElement.scrollHeight,document.documentElement.scrollWidth]);ok('kutu ekrani 390x760 sigar ('+h+')',h[0]<=760&&h[1]<=390)}
tv.log=[];await page.tap('#box [data-cmd=boxpower]');await wait(300);ok('kapatirken soyler',await yazi()==='Cihaz kapatılıyor');await page.tap('#box [data-key=Up]');await wait(5200);
ok('kutu tek tusla kapanir, arada basilan tus karismaz',iz()==='Sync,Asagi,OK,Asagi,Asagi,Asagi,Asagi,OK'&&tv.on,iz());
const soluk=()=>page.evaluate(()=>!document.querySelector('#box [data-cmd=boxpower]').classList.contains('power'));
ok('kapaninca nasil acilacagini soyler',/kendi kumandası/.test(await yazi())&&await soluk()&&await guc()==='Cihaz kapalı'&&kayit().asleep==='1',await yazi());
tv.log=[];await page.tap('#box [data-cmd=boxpower]');await wait(2200);ok('kapaliyken guc tusu menuyu acmaz',!tv.log.length&&/^Cihaz kapalı/.test(await yazi()),iz());
await page.tap('#box [data-key=VolumeUp]');await wait(200);ok('ses tusu acik saymaz',await soluk());await page.tap('#box [data-key=Down]');await wait(300);ok('gezinince acik sayilir',!await soluk()&&await guc()==='Cihazı kapat'&&!kayit().asleep);
tv.log=[];await page.tap('#box [data-cmd=boxhome]');await wait(3700);ok('kutunun ana ekrani',iz()==='Sync,Asagi,OK,OK',iz());
tv.uri='extInput:hdmi?port=2';await page.tap('#box [data-go="2"]');tv.log=[];ok('Chromecast guc tusu ana ekran icin',await guc()==='Ana ekrana dön'&&await page.textContent('#box-name')==='Chromecast',await guc());await page.tap('#box [data-cmd=boxpower]');await wait(2600);
ok('Chromecast ana ekrana doner, TV menusu acilmaz',cast.acik===''&&!tv.log.length&&await yazi()==='Chromecast ana ekrana döndü'&&!await soluk()&&!kayit().asleep,await yazi()+iz());ok('Chromecast bulunur, Mi Box a dokunulmaz',kayit().cast==='192.168.2.55'&&!cast.log.some(x=>/ 44\/apps/.test(x)),cast.log.join());
cast.log=[];cast.acik='YouTube';await page.tap('#box [data-cmd=boxhome]');await wait(1700);ok('Home da ayni isi yapar, yeniden aramaz',cast.acik===''&&!cast.log.some(x=>/ 44/.test(x)),cast.log.join());
await page.tap('#box [data-cmd=boxpower]');await wait(500);ok('acik uygulama yoksa soyler',/görünmüyor \(Kod: 200\/200\)/.test(await yazi()),await yazi());
cast.acik='YouTube';cast.inat=true;await page.tap('#box [data-cmd=boxpower]');await wait(2800);ok('kapatmazsa kodunu yazar',/kapatmadı \(Kod: 200\/403\/403\)/.test(await yazi()),await yazi());cast.inat=false;
cast.yok=true;await page.tap('#box [data-cmd=boxpower]');await wait(900);ok('agda yoksa soyler',/bulunamadı/.test(await yazi()),await yazi());cast.yok=false;tv.uri=KUTU;await page.tap('#box [data-go="1"]');ok('Mi Box guc tusu yine kapatir',await guc()==='Cihazı kapat');
await page.tap('#box-open');ok('kutu ekranindan ayarlar',await page.isVisible('#setup')&&await page.inputValue('#name2')==='Chromecast');await page.uncheck('[data-show="2"]');await page.tap('#names [type=submit]');await wait(300);ok('gizlenen girisin adi silinir',await page.inputValue('#name2')==='');await page.tap('#cancel');ok('ayarlardan kutuya doner, gizli giris yok',await box()&&await sec()==='TV,Mi Box S*',await sec());
await page.tap('#box-open');await page.check('[data-show="2"]');await page.fill('#name2','Xbox');await page.tap('#names [type=submit]');await wait(300);await page.tap('#cancel');ok('yeniden gosterilir, konsol kumanda secimine girmez',await page.locator('[data-src="2"]').count()===1&&await sec()==='TV,Mi Box S*',await sec());
tv.on=false;await don();await wait(400);ok('TV kapaliyken dogru yonlendirir',await box()&&/TV kumandasını seçip aç/.test(await yazi()),await yazi());tv.on=true;await wait(4500);await page.tap('#box [data-go=tv]');
await page.tap('#remote [data-cmd=power]');await wait(300);ok('TV kumandasinin guc tusu TV yi kapatir',!tv.on);tv.on=true;closeView();await p;
}else{
kc.set('tv-kumanda',JSON.stringify({ip:TVIP,psk:PSK,model:'KDL-50W815B'}));
mode='';p=run();await wait(1300);
const sleep=()=>page.evaluate(()=>{window.__raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>{window.__held=f;return 0}});const wake=()=>page.evaluate(()=>{window.requestAnimationFrame=window.__raf;if(window.__held)requestAnimationFrame(window.__held);document.dispatchEvent(new Event('visibilitychange'))});
await sleep();await wait(14000);await wake();await wait(700);await press('[data-key=Home]','AAAAAQAAAAEAAABgAw==');ok('ekran kilidinden sonra calisir',await st()==='Bağlı: KDL-50W815B',await st());
await sleep();await wait(1000);mode='kayip';while(mode)await wait(5);await wake();const gor=[];for(let i=0;i<60;i++){gor.push(await st());await wait(100)}ok('uykuda kaybolan cagri yanlis alarm vermez',!gor.some(x=>/durdu/.test(x))&&gor.at(-1)==='Bağlı: KDL-50W815B',[...new Set(gor)].join(' | '));
mode='kopuk';await wait(500);await page.tap('[data-key=VolumeUp]');tv.log=[];await wait(4500);mode='';await wait(2500);ok('gecikmis tus sonradan gitmez',!tv.log.length&&await st()==='Bağlı: KDL-50W815B',await st()+tv.log);await press('[data-key=Home]','AAAAAQAAAAEAAABgAw==');ok('kopan yoklama kendini toparlar',await Promise.race([p.then(()=>1),wait(50)])!==1);
{const eski=page;await page.goto('about:blank');for(let i=0;i<60&&page===eski;i++)await wait(100);await wait(900);ok('iOS sayfayi silerse yeniden kurulur',page!==eski&&await page.isVisible('#remote'));if(page!==eski)await press('[data-key=Home]','AAAAAQAAAAEAAABgAw==')}
closeView();ok('sonra kapaninca yine hemen biter',await Promise.race([p.then(()=>1),wait(300)])===1);
}
ok('betik hatasi yok',!errors.length,errors.join());console.log(n+' kontrol, '+bad+' hata');
await br.close();srv.closeAllConnections();srv.close();process.exit(bad?1:0);
