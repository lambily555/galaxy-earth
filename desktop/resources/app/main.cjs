'use strict';
const {app,BrowserWindow,ipcMain,Menu,dialog,net,shell}=require('electron'),fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'../../..');const qa=process.argv.includes('--atlas-qa');const dataRoot=qa?path.join(root,'qa','desktop-session-'+process.pid):root;
fs.mkdirSync(path.join(dataRoot,'profile'),{recursive:true});app.setPath('userData',path.join(dataRoot,'profile'));app.setPath('sessionData',path.join(dataRoot,'profile'));app.setPath('logs',path.join(dataRoot,'profile','logs'));app.setName('Python世界地图');app.setAppUserModelId('local.python.learning.atlas');
const store=require('./store.cjs')(dataRoot);let win,running=null,closing=false;
const dailyLearning=require('./daily-store.cjs')(dataRoot);
const learningStats=require('./learning-stats.cjs')(dataRoot,'python');
const geography=require('./boundaries.cjs')(root);
const checkGuided=require('./guided-check.cjs')(root);
if(!app.requestSingleInstanceLock())app.quit();else{
 app.on('second-instance',()=>{if(win){win.restore();win.show();win.focus();}});
 app.whenReady().then(async()=>{
  Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'编辑',submenu:[{role:'undo',label:'撤销'},{role:'redo',label:'重做'},{type:'separator'},{role:'cut',label:'剪切'},{role:'copy',label:'复制'},{role:'paste',label:'粘贴'},{role:'selectAll',label:'全选'}]},{label:'查看',submenu:[{role:'togglefullscreen',label:'全屏'},{role:'resetZoom',label:'实际字号'},{role:'zoomIn',label:'放大字号'},{role:'zoomOut',label:'缩小字号'}]}]));
  win=new BrowserWindow({width:1480,height:980,minWidth:850,minHeight:650,show:!qa,fullscreen:!qa,frame:false,title:'Python世界地图',backgroundColor:'#03060d',autoHideMenuBar:true,icon:path.join(root,'app-icon.ico'),webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,spellcheck:false,backgroundThrottling:!qa,offscreen:qa}});
  const trusted=event=>{if(event.sender!==win.webContents)throw Error('来源无效');};
  if(!qa)win.webContents.once('did-finish-load',async()=>{
   try{
    const release=await require('./release-update.cjs')(net.fetch,app.getVersion());
    if(!release||win.isDestroyed())return;
    const result=await dialog.showMessageBox(win,{type:'info',message:'发现新版 '+release.tag,detail:'打开 GitHub 发布页查看安装包。',buttons:['打开发布页','稍后'],defaultId:0,cancelId:1});
    if(result.response===0)await shell.openExternal(release.url);
   }catch(error){console.warn('软件更新检查失败',error.message);}
  });
  ipcMain.handle('atlas:learning-stats',(event,p)=>{trusted(event);return p?learningStats.act(p):learningStats.read();});
  ipcMain.handle('atlas:load',event=>{trusted(event);return store.read();});
  ipcMain.handle('atlas:daily-learning',(event,p)=>{trusted(event);return dailyLearning(p);});
  ipcMain.handle('atlas:check-guided',(event,p)=>{trusted(event);return checkGuided(p);});
  ipcMain.handle('atlas:close',event=>{trusted(event);setImmediate(()=>win.close());});
  ipcMain.handle('atlas:minimize',event=>{trusted(event);win.minimize();});
  ipcMain.handle('atlas:open-learning-site',async(event,key)=>{
   trusted(event);const sites={w3intro:'https://www.w3schools.com/python/python_intro.asp',w3start:'https://www.w3schools.com/python/python_getstarted.asp',w3syntax:'https://www.w3schools.com/python/python_syntax.asp',w3print:'https://www.w3schools.com/python/python_output.asp',w3schools:'https://www.w3schools.com/python/',runoob:'https://www.runoob.com/python3/python3-tutorial.html'};
   for(const chapter of require(path.join(root,'beginner-intro.js')))if(chapter.url)sites[chapter.source]=chapter.url;
   if(!Object.hasOwn(sites,key))throw Error('无效学习网站');
   const chrome=[process.env.ProgramW6432,process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA].filter(Boolean).map(p=>path.join(p,'Google','Chrome','Application','chrome.exe')).find(p=>fs.existsSync(p));
   if(!chrome)throw Error('未找到 Google Chrome，请先安装谷歌浏览器。');
   if(qa)return {browser:'chrome',url:sites[key],executable:chrome};
   await new Promise((resolve,reject)=>{const child=spawn(chrome,[sites[key]],{detached:true,stdio:'ignore',windowsHide:true});child.once('error',reject);child.once('spawn',()=>{child.unref();resolve();});});
   return {browser:'chrome',url:sites[key]};
  });
  ipcMain.handle('atlas:boundary-levels',(event,iso)=>{trusted(event);return geography.levels(iso);});
  ipcMain.handle('atlas:boundary-file',(event,p)=>{trusted(event);return geography.boundaryFile(p);});
  ipcMain.handle('atlas:boundaries',(event,p)=>{trusted(event);return geography.boundaries(p);});
  ipcMain.handle('atlas:china-children',(event,p)=>{trusted(event);return geography.chinaChildren(p);});
  ipcMain.handle('atlas:save',(event,payload)=>{trusted(event);return store.save(payload);});
  ipcMain.handle('atlas:backup',event=>{trusted(event);const p=path.join(dataRoot,'backups',`manual-${Date.now()}.json`);fs.writeFileSync(p,JSON.stringify(store.read(),null,2));return p;});
  ipcMain.handle('atlas:export',(event,p)=>{trusted(event);if(!Number.isInteger(p.id)||p.id<1||p.id>42)throw Error('无效课程');const folder=path.join(dataRoot,'workspace','exports');fs.mkdirSync(folder,{recursive:true});const name=path.join(folder,`单元${String(p.id).padStart(2,'0')}-${Date.now()}`);fs.writeFileSync(name+'.py',String(p.code??''));fs.writeFileSync(name+'-答案与笔记.txt',String(p.answer??'')+'\n\n'+String(p.notes??''));return name;});
  ipcMain.handle('atlas:run',async(event,p)=>{
   trusted(event);if(running)throw Error('上一段代码还在运行，请等待。');if(typeof p.code!=='string'||p.code.length>200000)throw Error('代码过长。');
   const python=path.join(root,'runtime','python','python.exe');if(!fs.existsSync(python))throw Error('Python运行环境缺失。');
   const work=path.join(dataRoot,'workspace');fs.mkdirSync(work,{recursive:true});const plot=path.join(work,'plots');fs.mkdirSync(plot,{recursive:true});const stamp=Date.now().toString();
const wrapper=`import sys,os,traceback,json\nos.environ['MPLBACKEND']='Agg'\nsource=sys.stdin.read()\ndef display(value):\n if hasattr(value,'to_frame') and not hasattr(value,'columns'):\n  value=value.to_frame()\n if hasattr(value,'columns') and hasattr(value,'to_json'):\n  table=json.loads(value.head(200).iloc[:,:50].to_json(orient='split',date_format='iso'))\n  table['show_index']=type(value.index).__name__!='RangeIndex' or any(n is not None for n in value.index.names)\n  table['index_names']=[str(n) for n in value.index.names if n is not None]\n  table['total_rows']=len(value)\n  table['total_columns']=len(value.columns)\n  print('ATLAS_TABLE:'+json.dumps(table,ensure_ascii=False))\n else:\n  print(value)\ntry:\n exec(compile(source,'<我的练习>','exec'),{'__name__':'__main__','display':display})\n if 'matplotlib.pyplot' in sys.modules:\n  import matplotlib.pyplot as plt\n  for n in plt.get_fignums()[:4]:\n   plt.figure(n).savefig(${JSON.stringify(plot.replaceAll('\\','/'))}+'/'+${JSON.stringify(stamp)}+'-'+str(n)+'.png',bbox_inches='tight')\nexcept BaseException:\n traceback.print_exc()\n sys.exit(1)\n`;
return await new Promise(resolve=>{let out='',err='',timeout=false,finished=false;const child=spawn(python,['-I','-X','utf8','-u','-c',wrapper],{cwd:work,windowsHide:true,env:{...process.env,PYTHONIOENCODING:'utf-8',MPLCONFIGDIR:path.join(dataRoot,'profile','matplotlib')}});running=child;const timer=setTimeout(()=>{timeout=true;child.kill();},20000);const finish=code=>{if(finished)return;finished=true;clearTimeout(timer);running=null;let images=[];for(let f of fs.readdirSync(plot).filter(f=>f.startsWith(stamp+'-')).slice(0,4)){const bytes=fs.readFileSync(path.join(plot,f));if(bytes.length<4e6)images.push('data:image/png;base64,'+bytes.toString('base64'));}const tables=[];out=out.split('\n').filter(line=>{if(!line.startsWith('ATLAS_TABLE:'))return true;try{const t=JSON.parse(line.slice(12));if(Array.isArray(t.columns)&&Array.isArray(t.data)){tables.push(t);return false;}}catch{}return true;}).join('\n');resolve({stdout:out,stderr:err,code,timeout,images,tables});};child.stdout.on('data',b=>{out+=b.toString('utf8');if(out.length>200000)child.kill();});child.stderr.on('data',b=>{err+=b.toString('utf8');if(err.length>200000)child.kill();});child.on('error',e=>{err=e.message;finish(-1);});child.on('close',finish);child.stdin.end(p.code);}).then(result=>{try{learningStats.captureRun(p.id,p.label,result);}catch(error){result.statsWarning='运行完成，但统计未保存：'+error.message;}return result;});
  });
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());
  win.webContents.on('context-menu',(_e,p)=>{if(p.isEditable)Menu.buildFromTemplate([{role:'undo',label:'撤销'},{role:'redo',label:'重做'},{type:'separator'},{role:'cut',label:'剪切'},{role:'copy',label:'复制'},{role:'paste',label:'粘贴'},{role:'selectAll',label:'全选'}]).popup({window:win});});
  win.on('close',async e=>{if(closing)return;e.preventDefault();try{await win.webContents.executeJavaScript('window.flushAtlas()');if(running)running.kill();closing=true;win.close();}catch(error){dialog.showMessageBox(win,{type:'warning',message:'内容尚未保存，窗口已保留。请先导出草稿。',detail:error.message});}});
  await win.loadFile(path.join(root,'earth.html'));
 });app.on('window-all-closed',()=>app.quit());
}
