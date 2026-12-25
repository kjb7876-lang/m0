'use strict';
// StoryWorld PC 실행 파일 껍데기. 게임 코드는 웹판 빌드 그대로이고, 여기서는 창·파일 주소·저장 위치만 맡는다.
const {app,BrowserWindow,Menu,protocol,session,shell}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const {createHandler}=require('./serve.cjs');

// 묶은 실행 파일은 옆의 game 폴더를, 개발 중에는 웹판 빌드 결과를 쓴다.
const GAME=app.isPackaged?path.join(process.resourcesPath,'game'):path.resolve(__dirname,'../r96/hospital-three-pc/site');
// ?cdn=off: 음성·영상을 Cloudflare 에 묻지 않고 함께 담긴 파일만 쓴다(asset-cdn-r615.js).
const ORIGIN='storyworld://game',START=ORIGIN+'/index.html?cdn=off';
// 저장은 주소(ORIGIN)와 이 폴더에 묶인다. 둘 중 하나라도 바꾸면 예전 저장이 안 보인다.
app.setPath('userData',process.env.STORYWORLD_USER_DATA||path.join(app.getPath('appData'),'StoryWorld'));
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
app.commandLine.appendSwitch('force_high_performance_gpu');
protocol.registerSchemesAsPrivileged([{scheme:'storyworld',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true,stream:true,codeCache:true}}]);

let win=null;
function createWindow(){
  win=new BrowserWindow({width:1280,height:720,minWidth:1024,minHeight:576,useContentSize:true,backgroundColor:'#0a0d12',title:'StoryWorld',
    webPreferences:{contextIsolation:true,sandbox:true,nodeIntegration:false,devTools:!app.isPackaged}});
  const wc=win.webContents;
  wc.setWindowOpenHandler(({url})=>{if(url.startsWith('https://'))shell.openExternal(url);return{action:'deny'};});
  wc.on('will-navigate',(e,url)=>{if(!url.startsWith(ORIGIN+'/'))e.preventDefault();});
  wc.on('before-input-event',(e,input)=>{
    if(input.type==='keyDown'&&(input.key==='F11'||(input.alt&&input.key==='Enter'))){win.setFullScreen(!win.isFullScreen());e.preventDefault();}
  });
  win.on('close',()=>session.defaultSession.flushStorageData());
  win.on('closed',()=>{win=null;});
  win.loadURL(START);
}

if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus();}});
  app.on('window-all-closed',()=>app.quit());
  app.whenReady().then(()=>{
    if(!fs.existsSync(path.join(GAME,'index.html')))throw Error('게임 파일이 없습니다: '+GAME);
    Menu.setApplicationMenu(null);
    protocol.handle('storyworld',createHandler(GAME));
    const allow=new Set(['fullscreen','pointerLock','clipboard-sanitized-write']);
    session.defaultSession.setPermissionRequestHandler((_,permission,done)=>done(allow.has(permission)));
    createWindow();
  }).catch(e=>{require('electron').dialog.showErrorBox('StoryWorld',String(e?.message||e));app.exit(1);});
}
