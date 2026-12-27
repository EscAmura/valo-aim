// 발로 에임 연습장: 창, 오프라인 글꼴, 자동 업데이트
const {app,BrowserWindow,protocol,session,Menu,net,ipcMain}=require('electron');
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const SOURCE='https://raw.githubusercontent.com/EscAmura/valo-aim/main/update.json';
const BUNDLED=app.getVersion(),MAX=5e6,test=process.env.AIM_TEST;
// uncapped frames and lower input delay; the page limits itself to the chosen frame rate
for(const s of['disable-frame-rate-limit','disable-gpu-vsync','force_high_performance_gpu','ignore-gpu-blocklist'])app.commandLine.appendSwitch(s);
protocol.registerSchemesAsPrivileged([{scheme:'aim',privileges:{standard:true,secure:true}}]);
if(!app.requestSingleInstanceLock())app.quit();
let win,cur,fresh=null,busy=false;
const store=()=>path.join(app.getPath('userData'),'current.json'),prev=()=>path.join(app.getPath('userData'),'previous.json'),badf=()=>path.join(app.getPath('userData'),'bad.json');
const drop=()=>process.env.AIM_DROP||path.join(app.getPath('documents'),'ValoAim Updates');
const read=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))}catch{return null}};
const newer=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false};
const valid=u=>!!u&&typeof u.html==='string'&&u.html.length<MAX&&/^\d+\.\d+\.\d+$/.test(u.version)&&crypto.createHash('sha256').update(u.html).digest('hex')===u.sha256;
const bundled=()=>({version:BUNDLED,html:fs.readFileSync(path.join(__dirname,'src/index.html'),'utf8')});
function pick(){const s=read(store());cur=valid(s)&&newer(s.version,BUNDLED)?s:bundled()}
// true when a newer, intact update was saved
function take(u){
  if(!valid(u)||!newer(u.version,cur.version)||(read(badf())||[]).includes(u.sha256))return false;
  if(cur.sha256)fs.writeFileSync(prev(),JSON.stringify(cur));else fs.rmSync(prev(),{force:true});
  fs.writeFileSync(store()+'.tmp',JSON.stringify(u));fs.renameSync(store()+'.tmp',store());cur=u;fresh=u;return true;
}
const fromFolder=()=>take(read(path.join(drop(),'update.json')));
async function fromWeb(){
  let url='';try{url=fs.readFileSync(path.join(drop(),'update-source.txt'),'utf8').replace(/^\uFEFF/,'').split(/\r?\n/).map(s=>s.trim()).find(s=>s&&!s.startsWith('#'))||''}catch{}
  if(!url)url=SOURCE;
  if(!url.startsWith('https://'))return false;
  try{const r=await net.fetch(url,{cache:'no-store',signal:AbortSignal.timeout(8000)});if(!r.ok)return false;const t=await r.text();return t.length<MAX*1.5&&take(JSON.parse(t))}catch{return false}
}
const winf=()=>path.join(app.getPath('userData'),'window.json');
ipcMain.on('full?',e=>{e.returnValue=!!win?.isFullScreen()||((read(winf())||{full:true}).full&&!win?.isVisible())});
const setFull=b=>{win.setFullScreen(b);win.webContents.send('full',b);try{fs.writeFileSync(winf(),JSON.stringify({full:b}))}catch{}};
ipcMain.on('full',(e,b)=>setFull(!!b));
const js=c=>win.webContents.executeJavaScript(c);
async function show(){ // load, check that the page really started, otherwise roll back
  busy=true;
  try{
    await win.loadURL('aim://game/');win.setTitle('발로 에임 연습장 '+cur.version);
    const ok=await js("document.querySelectorAll('#modes input').length>0&&!!document.getElementById('edpi').textContent").catch(()=>false);
    if(!ok&&cur.sha256){fs.writeFileSync(badf(),JSON.stringify([...(read(badf())||[]),cur.sha256].slice(-20)));const o=read(prev());if(valid(o)&&o.sha256!==cur.sha256&&newer(o.version,BUNDLED)){fs.writeFileSync(store(),JSON.stringify(o));cur=o}else{fs.rmSync(store(),{force:true});cur=bundled()}fresh=null;await win.loadURL('aim://game/');win.setTitle('발로 에임 연습장 '+cur.version);toast('새 버전에 문제가 있어 이전 버전으로 되돌렸습니다.')}
    else if(fresh){toast(fresh.version+' 버전으로 업데이트했습니다. '+String(fresh.notes||'').slice(0,200));fresh=null}
  }finally{busy=false}
}
const toast=m=>js(`{const d=document.createElement('div');d.id='uptoast';d.textContent=${JSON.stringify(m)};d.style.cssText='position:fixed;right:16px;bottom:16px;z-index:99;max-width:420px;background:#eef1ec;color:#131e27;padding:14px 18px;font-size:15px;border-left:6px solid #d8323f';document.body.append(d);setTimeout(()=>d.remove(),9000)}0`).catch(()=>{});
// apply while running, but never in the middle of a round
async function apply(){if(!fresh||busy||!win)return;const idle=await js("!document.getElementById('menu').hidden").catch(()=>false);if(idle&&fresh)show()}
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.on('window-all-closed',()=>app.quit());
app.whenReady().then(async()=>{
  Menu.setApplicationMenu(null);
  try{fs.mkdirSync(drop(),{recursive:true});const f=path.join(drop(),'update-source.txt');if(!fs.existsSync(f))fs.writeFileSync(f,'\uFEFF# 비워 두면 기본 주소에서 업데이트를 받습니다. 다른 주소를 쓰려면 아래 줄에 https 주소를 적으세요.\r\n')}catch{}
  pick();fromFolder();
  const type={'.css':'text/css','.woff2':'font/woff2'};
  protocol.handle('aim',q=>{
    const p=decodeURIComponent(new URL(q.url).pathname);
    if(p==='/')return new Response(cur.html.replace(/https:\/\/fonts\.googleapis\.com\/css2[^"]*/,'/fonts/fonts.css'),{headers:{'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src data: blob:"}});
    const m=/^\/fonts\/([\w.-]+)$/.exec(p),f=m&&path.join(__dirname,'fonts',m[1]);
    return f&&fs.existsSync(f)?new Response(fs.readFileSync(f),{headers:{'content-type':type[path.extname(f)]||'application/octet-stream'}}):new Response('',{status:404});
  });
  const okp=new Set(['pointerLock','fullscreen','keyboardLock']);session.defaultSession.setPermissionRequestHandler((w,p,cb)=>cb(okp.has(p)));session.defaultSession.setPermissionCheckHandler((w,p)=>okp.has(p));
  win=new BrowserWindow({width:1280,height:800,minWidth:800,minHeight:600,show:false,backgroundColor:'#131e27',icon:path.join(__dirname,'build/icon.png'),webPreferences:{preload:path.join(__dirname,'preload.js'),sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
  win.on('page-title-updated',e=>e.preventDefault());
  win.webContents.on('will-navigate',e=>e.preventDefault());win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){setFull(!win.isFullScreen());e.preventDefault()}});
  win.once('ready-to-show',()=>{win.maximize();win.show();if((read(winf())||{full:true}).full)win.setFullScreen(true)});
  for(const n of['enter-full-screen','leave-full-screen'])win.on(n,()=>win.webContents.send('full',n[0]=='e'));
  await show();
  if(test)console.log('READY',cur.version);
  fromWeb().then(apply);
  let n=0;setInterval(async()=>{fromFolder();if(++n%(test?2:600)===0)await fromWeb();await apply()},3000);
});
