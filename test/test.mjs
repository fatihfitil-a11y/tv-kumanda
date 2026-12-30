// Uctan uca: gercek betik + sahte Scriptable + gercek tarayici + sahte TV
import http from 'http'; import fs from 'fs'; import {createRequire} from 'module';
const require=createRequire(import.meta.url);
const pw=require('playwright');
const FS={};const FileManager={local:()=>({joinPath:(a,b)=>a+'/'+b,libraryDirectory:()=>'/lib',isFileStoredIniCloud:()=>false,fileExists:p=>p in FS,readString:p=>FS[p],writeString:(p,v)=>{FS[p]=v}})};
const CH=Array.from({length:123},(_,i)=>({uri:'tv:dvbc?trip=1.'+i,title:i===0?'Das Erste HD':i===1?'ZDF HD':i===2?'İstanbul Işık':i===50?'':'Kanal <b>'+(i+1),index:i,dispNum:String(i+1).padStart(3,'0'),programMediaType:i>=120?'radio':'tv'}));
const PSK='4711',tv={uri:'extInput:hdmi?port=1',tvKey:true,lists:0,empty:false,on:true,log:[],mode:'ok',authFail:0,delay:0};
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
  if(m.method==='setPlayContent'){if(A.uri==='tv:'||CH.some(c=>c.uri===A.uri)){tv.uri=A.uri;return ok([])}return s.end('{"error":[3,"Illegal Argument"]}')}
  if(m.method==='getInterfaceInformation')return ok([{productName:'BRAVIA',modelName:'KDL-50W815B'}]);
  if(m.method==='getSystemInformation')return ok([{model:'KDL-50W815B'}]);
  if(m.method==='getPowerStatus')return ok([{status:tv.on?'active':'standby'}]);
  if(m.method==='setPowerStatus'){tv.on=true;return ok([])}
  if(m.method==='getRemoteControllerInfo')return ok([{bundled:true},[{name:'PowerOff',value:'POWEROFF'},{name:'VolumeUp',value:'VOLUP'},{name:'Return',value:'RET'}]]);
  if(m.method==='getCurrentExternalInputsStatus')return ok([[1,2,3,4].map(n=>({uri:'extInput:hdmi?port='+n,label:n===1?'Mi Box S':''}))]);
  s.end('{"error":[12,"No Such Method"]}')})}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));const port=srv.address().port,TVIP='192.168.2.40';
const br=await pw.chromium.launch();
const kc=new Map(),gh={down:false,code:''},SELF='/docs/TV Kumanda.js',SRC=fs.readFileSync('TV-Kumanda.js','utf8');FS[SELF]=SRC;const VER=+/^const VERSION = (\d+);$/m.exec(SRC)[1];let page,closeView,errors=[],mode='',gone=false,hang=false,evals=0;const Timer={schedule:(ms,r,f)=>setTimeout(f,ms)};
const Keychain={contains:k=>kc.has(k),get:k=>kc.get(k),set:(k,v)=>kc.set(k,v)};
class Req{constructor(u){this.url=u}async loadString(){const u=new URL(this.url);if(/github/.test(u.hostname)){if(gh.down||(gh.api===false&&u.hostname==='api.github.com')){this.response={statusCode:404};return 'x'}this.response={statusCode:200};return gh.code}
  if(u.hostname!==TVIP){await new Promise(r=>setTimeout(r,5));throw Error('timeout')}
  const r=await fetch('http://127.0.0.1:'+port+u.pathname,{method:this.method,headers:this.headers,body:this.body,signal:AbortSignal.timeout(this.timeoutInterval*1000)});
  this.response={statusCode:r.status};return r.text()}}
class WV{async loadHTML(h){page=await br.newPage({viewport:{width:390,height:760},hasTouch:true,isMobile:true});page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(4000);await page.setContent(h)}
  present(){if(mode==='erken')return Promise.resolve();if(mode==='habersiz')return new Promise(()=>{});return new Promise(r=>closeView=()=>{gone=true;r()})}
  async evaluateJavaScript(js,cb){evals++;if(mode==='kopuk'||(gone&&hang))return new Promise(()=>{});const v=await page.evaluate(js=>(0,eval)(js),js);if(v===undefined)throw Error('unsupported type');return v}}
const AF=Object.getPrototypeOf(async()=>{}).constructor;
const run=()=>(gone=false,0)||new AF('WebView','Request','Keychain','Script','Timer','FileManager','module',fs.readFileSync('TV-Kumanda.js','utf8'))(WV,Req,Keychain,{complete(){}},Timer,FileManager,{filename:SELF});
const wait=ms=>new Promise(r=>setTimeout(r,ms));let n=0,bad=0;
const ok=(t,c,x='')=>{n++;if(!c)bad++;console.log(c?'TAMAM':'HATA ',t,c?'':x)};
const st=()=>page.textContent('#state');
let p=run();await wait(700);
ok('ilk acilista kurulum ekrani',await page.isVisible('#setup')&&!await page.isVisible('#remote'));
await page.fill('#ip','8.8.8.8');await page.click('#save');ok('ev agi disi adres ve bos kod reddedilir',await page.isVisible('#ip-err')&&await page.isVisible('#psk-err'));
await page.fill('#ip','');await page.click('#find');await page.waitForFunction(()=>document.getElementById('ip').value);ok('TV aranip bulunur',await page.inputValue('#ip')===TVIP);
await page.fill('#psk','0000');await page.click('#save');await wait(400);ok('yanlis kod anlasilir',/kabul etmedi/.test(await page.textContent('#psk-err'))&&!kc.size,await page.textContent('#psk-err'));
await page.fill('#psk',PSK);await page.click('#save');await wait(700);ok('dogru kodla kumanda acilir',await page.isVisible('#remote')&&await st()==='Bağlı: KDL-50W815B',await st());
ok('giris adi TV den gelir',/Mi Box S/.test(await page.textContent('#inputs')));
const press=async(sel,code)=>{tv.log=[];await page.tap(sel);await wait(300);ok('tus '+sel,tv.log.length===1&&tv.log[0]===code,JSON.stringify(tv.log))};
const C=Object.entries({Up:'AAAAAQAAAAEAAAB0Aw==',Down:'AAAAAQAAAAEAAAB1Aw==',Left:'AAAAAQAAAAEAAAA0Aw==',Right:'AAAAAQAAAAEAAAAzAw==',Confirm:'AAAAAQAAAAEAAABlAw==',Return:'RET',Home:'AAAAAQAAAAEAAABgAw==',VolumeUp:'VOLUP',VolumeDown:'AAAAAQAAAAEAAAATAw==',Mute:'AAAAAQAAAAEAAAAUAw==',ChannelUp:'AAAAAQAAAAEAAAAQAw==',ChannelDown:'AAAAAQAAAAEAAAARAw==',Hdmi1:'AAAAAgAAABoAAABaAw==',Hdmi2:'AAAAAgAAABoAAABbAw==',Hdmi3:'AAAAAgAAABoAAABcAw==',Hdmi4:'AAAAAgAAABoAAABdAw=='});
for(const [k,c] of C)await press(`[data-key=${k}]`,c);
await page.tap('[data-cmd=tv]');await wait(1700);ok('TV dugmesi yayina gecer',tv.uri===CH[0].uri&&await st()==='TV yayını açık',await st());
tv.uri='extInput:hdmi?port=2';tv.tvKey=false;await page.tap('[data-cmd=tv]');await wait(1700);ok('TV tusu ise yaramazsa yedek yol',tv.uri==='tv:');tv.tvKey=true;tv.uri=CH[0].uri;
await page.tap('[data-open]');await wait(500);const rows=()=>page.locator('.ch').count();
ok('kanal listesi sayfa sayfa okunur (119 TV)',await rows()===119,await rows());ok('acik kanal isaretli',/Das Erste/.test(await page.textContent('[aria-current=true]')));
ok('kanal adi HTML olarak islenmez',/Kanal <b>4/.test(await page.textContent('.ch:nth-child(4)')));
await page.fill('#q','isik');ok('Turkce harfle arama',await rows()===1);await page.fill('#q','2');ok('numarayla arama',/ZDF/.test(await page.textContent('.ch')));
await page.fill('#q','zdf');await page.tap('.ch');await wait(300);ok('dokununca kanal acilir',tv.uri===CH[1].uri&&await page.textContent('#ch-state')==='Açık: ZDF HD');
await page.fill('#q','yokboyle');ok('sonuc yoksa soyler',/uyan kanal yok/.test(await page.textContent('#list')));await page.fill('#q','');await page.tap('[data-kind=radio]');ok('radyo ayri',await rows()===3);await page.tap('[data-kind=tv]');
const before=tv.lists;await page.tap('#ch-back');await page.tap('[data-open]');await wait(300);ok('ikinci acilis kayitli listeden',tv.lists===before&&await rows()===119);
await page.tap('#ch-load');await wait(500);ok('yenile TV den okur',tv.lists>before&&await rows()===119);
tv.empty=true;await page.tap('#ch-load');await wait(400);ok('kanal yoksa aciklar',/kayıtlı kanal yok/.test(await page.textContent('#list')));tv.empty=false;
await page.tap('#ch-back');
tv.log=[];tv.delay=60;for(let i=0;i<6;i++)await page.tap('[data-key=VolumeUp]');await wait(900);ok('hizli 6 dokunus = 6 komut',tv.log.length===6,tv.log.length);
tv.log=[];const bx=await page.locator('[data-key=VolumeUp]').boundingBox();await page.mouse.move(bx.x+20,bx.y+20);await page.mouse.down();await wait(1500);await page.mouse.up();await wait(200);const h=tv.log.length;await wait(500);ok('basili tutunca tekrar, birakinca durur ('+h+')',h>=4&&h<=8&&tv.log.length===h);
tv.log=[];await page.focus('[data-key=VolumeUp]');await page.keyboard.press('Enter');await wait(200);ok('VoiceOver/klavye ile de calisir',tv.log.length===1,tv.log.length);tv.delay=0;
await page.tap('[data-cmd=power]');await wait(250);ok('guc: kapatir',!tv.on);
await page.tap('[data-cmd=power]');await wait(250);ok('guc: beklemeden acar',tv.on&&await st()==='TV açılıyor');
tv.mode='dead';await page.tap('[data-key=Mute]');await wait(4400);ok('TV cevap vermezse soyler',/cevap vermiyor/.test(await st()));await page.screenshot({path:'onizleme/hata.png'});
tv.mode='ok';await page.tap('[data-key=Mute]');await wait(200);ok('TV donunce toparlar',await st()==='Bağlı: KDL-50W815B');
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
hang=true;p=run();await wait(1300);closeView();ok('sayfa cevap vermeden kapansa da biter',await Promise.race([p.then(()=>1),wait(300)])===1);hang=false;
p=run();await wait(1300);await page.tap('[data-open]');await page.tap('#ch-load');closeView();ok('islem surerken kapansa da biter',await Promise.race([p.then(()=>1),wait(300)])===1);await wait(300);
p=run();await wait(700);ok('ikinci acilis dogrudan kumanda',await page.isVisible('#remote')&&await st()==='Bağlı: KDL-50W815B');
await page.screenshot({path:'onizleme/calisan.png'});const o=await page.evaluate(()=>document.documentElement.scrollHeight);ok('760 px ekrana sigar ('+o+')',o<=760);
await wait(600);closeView();await p;
mode='habersiz';p=run();await wait(1300);await page.evaluate(()=>{window.requestAnimationFrame=()=>0});ok('kapanma haberi gelmese de biter',await Promise.race([p.then(()=>1),wait(15000)])===1);await page.tap('[data-key=Home]');await wait(3200);ok('duran betik sessiz kalmaz',/Kumanda durdu/.test(await st()));mode='';
mode='erken';p=run();await wait(700);await press('[data-key=Home]','AAAAAQAAAAEAAABgAw==');ok('present erken bitse de calisir',await st()==='Bağlı: KDL-50W815B');await wait(2500);ok('ekran acikken durmaz',await Promise.race([p.then(()=>1),wait(50)])!==1);await page.evaluate(()=>{window.requestAnimationFrame=()=>0});ok('erken donuste de kapaninca biter',await Promise.race([p.then(()=>1),wait(4500)])===1);
mode='kopuk';run();await wait(5400);ok('kopru yoksa siyah kalmaz, soyler',/B1/.test(await st())&&await page.isVisible('#remote'));
ok('betik hatasi yok',!errors.length,errors.join());console.log(n+' kontrol, '+bad+' hata');
await br.close();srv.closeAllConnections();srv.close();process.exit(bad?1:0);
