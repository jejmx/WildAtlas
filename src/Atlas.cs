using System;
using System.IO;
using System.Drawing;
using System.Linq;
using System.Diagnostics;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

partial class Atlas : Form {
 static readonly string LanguagePath=Path.Combine(
  Environment.GetEnvironmentVariable("ATLAS_TEST")=="1"?Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"test-profile"):
  Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"WildAtlas"),"language.txt");
 static readonly string SystemLanguage=System.Globalization.CultureInfo.CurrentUICulture.TwoLetterISOLanguageName=="zh"?"zh-CN":"en-US";
 static string Language=ReadLanguage();
 static string ReadLanguage(){
  try{
   string value=File.ReadAllText(LanguagePath).Trim();
   return value=="zh-CN"||value=="en-US"?value:"auto";
  }catch(IOException){return "auto";}catch(UnauthorizedAccessException){return "auto";}
 }
 internal static string L(string zh,string en){
  bool chinese=(Language=="auto"?SystemLanguage:Language)=="zh-CN";
  return chinese?zh:en;
 }
 void ChangeLanguage(string choice){
  if(choice!="zh-CN"&&choice!="en-US"&&choice!="auto")return;
  if(Language==choice)return;
  Language=choice;
  try{File.WriteAllText(LanguagePath,choice);}catch(IOException){}catch(UnauthorizedAccessException){}
  Text=L("荒野图鉴   ·   Wild Atlas","Wild Atlas")+"   "+UpdatePackage.Current;
  if(tray==null)return;
  tray.Text=L("荒野图鉴 · 只读存档","Wild Atlas · Read-only");
  var items=tray.ContextMenuStrip.Items;
  items[0].Text=L("显示图鉴","Show Wild Atlas");
  items[1].Text=L("刷新存档","Refresh save");
  items[2].Text=L("退出","Exit");
 }
 const string Home="https://wildatlas.invalid/index.html";
 readonly string dir=AppDomain.CurrentDomain.BaseDirectory;
 string store=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"WildAtlas");
 string root,baseline,last;
 bool busy,autoRead,ready,first=true;
 int stable,stage;
 readonly bool test=Environment.GetEnvironmentVariable("ATLAS_TEST")=="1";
 WebView2 view=new WebView2{Dock=DockStyle.Fill};
 Splash status=new Splash();
 Timer timer=new Timer{Interval=3000};
 [STAThread] static void Main(string[] args){
  Application.EnableVisualStyles();
  bool fresh;
  using(var gate=new System.Threading.Mutex(true,"Local\\WildAtlasDesktop07",out fresh)){
   if(!fresh){MessageBox.Show(Atlas.L("图鉴已在运行，请切换到原窗口。","Wild Atlas is already running. Switch to the open window."),Atlas.L("荒野图鉴","Wild Atlas"));return;}
   Application.Run(new Atlas(args));
  }
 }
 Atlas(string[] args){
  Text=L("荒野图鉴   ·   Wild Atlas","Wild Atlas")+"   "+UpdatePackage.Current;Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
  AutoScaleMode=AutoScaleMode.Dpi;AutoScaleDimensions=new SizeF(96,96);
  StartPosition=FormStartPosition.CenterScreen;Size=new Size(1440,940);MinimumSize=new Size(760,520);
  BackColor=Color.FromArgb(13,43,44);view.DefaultBackgroundColor=BackColor;
  Controls.Add(view);Controls.Add(status);status.BringToFront();
  if(test){ShowInTaskbar=false;Opacity=0;}
  FormClosing+=(s,e)=>{if((busy||rollbackDir!=null)&&!test)e.Cancel=true;};
  Shown+=async(s,e)=>{
   try{
    var bounds=Screen.FromControl(this).WorkingArea;
    if(Width>bounds.Width||Height>bounds.Height)WindowState=FormWindowState.Maximized;
    status.Set(0);
    if(test)store=Path.Combine(dir,"test-profile");
    string selected=Path.Combine(store,"selected.txt");
    if(!test&&args.Length==0&&File.Exists(selected)&&Valid(File.ReadAllText(selected)))args=new[]{File.ReadAllText(selected)};
    InitTray();root=Choose(args);if(root==null){Close();return;}
    Directory.CreateDirectory(store);
    var site=Path.Combine(store,"site");Directory.CreateDirectory(site);
    status.Set(1);
    var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(store,"browser"));
    await view.EnsureCoreWebView2Async(env);
    view.ZoomFactor=1.0;
    var w=view.CoreWebView2;
    // WebView2's preferred browser language may differ from Windows.
    await w.AddScriptToExecuteOnDocumentCreatedAsync("window.atlasSystemLanguage='"+SystemLanguage+"';");
    EventHandler memory=(sender,ev)=>{
     try{w.MemoryUsageTargetLevel=(!Visible||WindowState==FormWindowState.Minimized)?CoreWebView2MemoryUsageTargetLevel.Low:CoreWebView2MemoryUsageTargetLevel.Normal;}
     catch(NotImplementedException){}catch(System.Runtime.InteropServices.COMException){}catch(InvalidOperationException){}
    };
    Resize+=memory;VisibleChanged+=memory;
    w.SetVirtualHostNameToFolderMapping("wildatlas.invalid",site,CoreWebView2HostResourceAccessKind.Deny);
    w.Settings.AreDevToolsEnabled=false;
    w.NewWindowRequested+=(a,b)=>{b.Handled=true;External(b.Uri);};
    w.NavigationStarting+=(a,b)=>{if(b.Uri!=Home){b.Cancel=true;if(b.IsUserInitiated)External(b.Uri);}};
    w.WebMessageReceived+=async(a,b)=>{
     if(b.Source!=Home)return;
     string m=b.TryGetWebMessageAsString();
     if(m.StartsWith("updateData|")){
      if(updateBackup!=null)updateBackup.TrySetResult(m.Substring(11));
      return;
     }
     if(m.StartsWith("updateCheck|")){
      var request=m.Split('|');
      if(request.Length==3)await CheckUpdate(request[1]=="manual",request[2]=="beta");
      return;
     }
     if(m.StartsWith("language|")){ChangeLanguage(m.Substring(9));return;}
     if(m=="trayOn"||m=="trayOff"){toTray=m=="trayOn";return;}
     if(m.StartsWith("notice|")&&tray!=null){tray.ShowBalloonTip(5000,Atlas.L("荒野图鉴 · 新增目标","Wild Atlas · New targets"),m.Substring(7),ToolTipIcon.Info);return;}
     if(m=="merged"||m=="rollback"){await FinishRestore(m=="merged");return;}
     if(m=="ready"){
      ready=true;SignalUpdate();status.Hide();view.Focus();
      if(test)await Check();
     }else if(m=="auto"||m=="manual")autoRead=m=="auto";
     else if(m=="refresh"&&ready&&rollbackDir==null)await RefreshData();
     else await DataCommand(m);
    };
    timer.Tick+=(a,b)=>{
     if(!busy&&autoRead&&ready&&rollbackDir==null&&(toTray||WindowState!=FormWindowState.Minimized)){
      try{
       string snap=Stamp();
       if(snap==baseline){stable=0;return;}
       stable=snap==last?stable+1:0;last=snap;
       if(stable>=2){stable=0;Send("check");}
      }catch(IOException){}catch(UnauthorizedAccessException){}
     }
    };
    timer.Start();await RefreshData();
   }catch(Exception ex){Fail(ex.Message);}
  };
 }
 void External(string url){
  if(url.StartsWith("https://github.com/")||url==new Uri(new Uri(Home),"游戏译名核对.html").AbsoluteUri){
   try{Process.Start(new ProcessStartInfo(url.StartsWith("https://github.com/")?url:Path.Combine(dir,"游戏译名核对.html")){UseShellExecute=true});}catch{}
  }
 }
 bool Valid(string p){return Directory.Exists(p)&&File.Exists(Path.Combine(p,"trophy_lodges_adf"));}
 string Choose(string[] args){
  if(args.Length>0&&Valid(args[0]))return Path.GetFullPath(args[0]);
  string saves=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),"Avalanche Studios","COTW","Saves");
  var ids=Directory.Exists(saves)?Directory.GetDirectories(saves).Where(p=>Path.GetFileName(p).All(Char.IsDigit)&&Valid(p)).ToArray():new string[0];
  if(ids.Length==1||test&&ids.Length>0)return ids[0];
  if(test)throw new Exception("no profile");
  if(ids.Length>1){
   using(var f=new Form{Text=Atlas.L("选择游戏账号","Select game account"),Size=new Size(410,170),StartPosition=FormStartPosition.CenterParent}){
    var list=new ComboBox{Left=25,Top=20,Width=340,DropDownStyle=ComboBoxStyle.DropDownList};
    foreach(var p in ids)list.Items.Add(Path.GetFileName(p));list.SelectedIndex=0;
    f.Controls.Add(list);f.Controls.Add(new Button{Left=245,Top=70,Width=120,Text=Atlas.L("打开图鉴","Open"),DialogResult=DialogResult.OK});
    return f.ShowDialog(this)==DialogResult.OK?ids[list.SelectedIndex]:null;
   }
  }
  using(var pick=new FolderBrowserDialog{Description=Atlas.L("选择包含 trophy_lodges_adf 的游戏账号存档文件夹","Select the account save folder containing trophy_lodges_adf"),ShowNewFolderButton=false}){
   while(pick.ShowDialog(this)==DialogResult.OK){if(Valid(pick.SelectedPath))return pick.SelectedPath;MessageBox.Show(Atlas.L("未找到标本文件，请选择数字账号目录。","Trophy file missing. Select the numbered account folder."));}
  }
  return null;
 }
 string Stamp(){
  return String.Join("|",new DirectoryInfo(root).GetFiles().Where(f=>f.Name.StartsWith("animal_population_")||f.Name=="trophy_lodges_adf"||f.Name=="hunting_log_adf"||f.Name=="found_need_zones_adf"||f.Name=="missions_missiondata_adf"||f.Name=="achievements_progress_missiondata_adf").OrderBy(f=>f.Name).Select(f=>f.Name+":"+f.Length+":"+f.LastWriteTimeUtc.Ticks));
 }
 void Send(string s){view.CoreWebView2.PostWebMessageAsString(s);}
 async Task RefreshData(){
  if(busy)return;busy=true;
  try{
   if(!first)Send("busy");else status.Set(2);
   if(test&&first)using(var image=new Bitmap(status.Width,status.Height)){status.DrawToBitmap(image,status.ClientRectangle);image.Save(Path.Combine(dir,"splash.png"),System.Drawing.Imaging.ImageFormat.Png);}
   string before=Stamp();
   var psi=new ProcessStartInfo(Path.Combine(dir,"runtime","python.exe"),"-B -X utf8 refresh.py \""+root+"\""){
    WorkingDirectory=dir,CreateNoWindow=true,UseShellExecute=false,StandardErrorEncoding=System.Text.Encoding.UTF8,RedirectStandardError=true,RedirectStandardOutput=true};
   psi.EnvironmentVariables["WILD_ATLAS_DESKTOP"]=store;
   using(var p=Process.Start(psi)){
    p.BeginOutputReadLine();var err=p.StandardError.ReadToEndAsync();
    if(!await Task.Run(()=>p.WaitForExit(120000))){p.Kill();throw new Exception(Atlas.L("读取超时","Read timed out"));}
    var error=await err;
    if(p.ExitCode!=0){
     if(p.ExitCode==42&&!test&&rollbackDir==null){
      busy=false;
      if(ConfigureLibrary()){BeginInvoke(new Action(async()=>await RefreshData()));return;}
      if(first){Close();return;}
     }
     throw new Exception(error);
    }
   }
   baseline=before;ready=false;
   if(first){status.Set(3);first=false;view.Source=new Uri(Home);}
   else Send("reload");
  }catch(Exception ex){
   busy=false;
   if(test){Fail(ex.Message);return;}
   if(first){
    var detail=ex.Message;
    if(detail.Contains("游戏正在保存"))detail=L(detail,"The game is saving. Wait until it finishes.");
    else if(detail.Contains("已有刷新任务"))detail=L(detail,"Another refresh is still running.");
    else if(detail.Contains("资料库"))detail=L(detail,"The reference library is missing or invalid.");
    if(MessageBox.Show(Atlas.L("存档读取失败，请等待游戏完成保存后重试。\n","Could not read the save. Wait for the game to finish saving and try again.\n")+detail,Atlas.L("荒野图鉴","Wild Atlas"),MessageBoxButtons.RetryCancel)==DialogResult.Retry)BeginInvoke(new Action(async()=>await RefreshData()));
    else Close();
   }else{
    Send("issue90|"+(ex.Message.Contains("游戏正在保存")?"saving":ex.Message.Contains("已有刷新任务")?"busy":ex.Message.Contains("资料库")?"library":"read"));
    Send("failed");
   }
  }finally{busy=false;}
 }
 async Task Check(){
  try{
   using(var file=File.Create(Path.Combine(dir,"preview"+stage+".png")))await view.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);
   var result=await view.ExecuteScriptAsync("JSON.stringify([document.querySelector('aside').scrollWidth,document.querySelector('aside').clientWidth,devicePixelRatio,innerWidth,document.body.scrollWidth,A.length,B.length,H.length,hunts.length,document.querySelectorAll('#nav button').length,tab,document.querySelectorAll('#report article').length,!!document.getElementById('autoRead')])");
   File.AppendAllText(Path.Combine(dir,"test.log"),result+Environment.NewLine);
   if(stage==0){
    await view.ExecuteScriptAsync("if(document.getElementById('welcome80')?.open)finishWelcome(7)");
    string checks=await view.ExecuteScriptAsync("JSON.stringify([0,1,2,3,4,5,6,7,8,9,10,11,12].map(i=>{visit(i);return [i,document.getElementById('report').childElementCount,document.body.scrollWidth]}))");
    File.AppendAllText(Path.Combine(dir,"test.log"),checks+Environment.NewLine);
    File.AppendAllText(Path.Combine(dir,"test.log"),await view.ExecuteScriptAsync("(()=>{try{ dn='GRAY_WOLF';deskMode=2;visit(11); let txt=()=>$('report').innerText,base=txt().includes('2 / 18'),h=dhunts().find(x=>x.seed); if(!h)return JSON.stringify({emptyPairs:fieldRows().rows.length===0,coverage:!!txt()}); let before=dd.targets[dkey(h)];dd.targets[dkey(h)]=true;dnatural=true;show();let excluded=txt().includes('27');if(!before)delete dd.targets[dkey(h)];dnatural=false; let x={n:dn,k:'score',v:'31,35,38',date:'test',status:'实测支持',src:'test'}; let valid=dindex([x]).size===1&&dindex([x,{...x,v:null}]).size===0&&!dvalid({...x,v:'32,30,45'})&&!dvalid({...x,k:'zh',v:'<img>'}); let grade=[31.99,32,36,39].map(t=>dgrade(t,[32,36,39])); dedit('score');let dialog=$('dval').value;$('dval').closest('dialog').close(); dnote(hunts.indexOf(h));$('dw').closest('dialog').close(); let cnt=0;for(let n of speciesIds){dn=n;drefs();dcheck();dcoverage();cnt++} dn='GRAY_WOLF';return JSON.stringify({base,excluded,valid,grade,dialog,cnt})}catch(e){return e.stack}})()")+Environment.NewLine);
    File.AppendAllText(Path.Combine(dir,"test.log"),await view.ExecuteScriptAsync("(()=>{try{ if(!research.samples.length)return JSON.stringify({emptyTasks:!!fieldTasks(),emptyRules:!!fieldTest()}); const a=research.samples[0],p=tracking[a.map].periods.find(p=>p.start===a.before&&p.end===a.after),x=p.events.find(y=>y[8]===a.seed&&y[10]===-1),t={row:x.slice(0,10),pred:a.actual,start:p.start,created:fieldClock(),revision:research.revision}; const resolve=(u,logs=hunts,ss=research.samples)=>fieldResolve(u,tracking,liveIndex,logs,ss).code; const statuses=[resolve(t),resolve({...t,pred:'OTHER'}),resolve(t,[],[]),resolve(t,[],[a]),resolve({...t,revision:'old'}),resolve({...t,cancel:true})]; fieldMode=2;visit(12); const trial={name:a.name,gender:a.sex,date:'2000-01-01 00:00:00',prior:[a.seed],rule:fieldChoices[1].rule,revision:research.revision}; const count=fieldForward(trial,fieldRows().rows).length; const length=fieldDB.tasks.length,prior=fieldDB.trials.length; fieldMerge({tasks:[t,t],trials:[trial,trial]});fieldAlert(); const results=[fieldDB.tasks.length-length,fieldDB.trials.length-prior,!!$('fieldAlert'),fieldTasks().includes('验证成功'),fieldTest().includes('冻结时间')]; fieldDB.tasks.length=length;fieldDB.trials.length=prior;$('fieldAlert')?.remove(); let all=0;for(const n of speciesIds){fieldSpecies=n;fieldTest();all++}fieldSpecies='GRAY_WOLF'; return JSON.stringify({statuses,count,results,all})}catch(e){return e.message+e.stack}})()")+Environment.NewLine);
    await view.ExecuteScriptAsync("(async()=>{const saved=state;let frame;try{ state={...state,fields:{},done:{}}; const i=hunts.findIndex(h=>huntGoals(h).length===2),h=hunts[i],ids=huntGoals(h); huntDialog(i);await saveHunt(i); const single=pbKeys().length===1&&pbRows().filter(x=>x.id===h.id).length===1; frame=ids[0]+'@'+Date.now();await photo('put',frame,'test'); const shared=(await pbFrames(ids[1])).includes(frame); viewHuntGoal(i,1);const linked=$('record').textContent.includes('共享资料');$('record').close(); const j=hunts.findIndex((x,j)=>j!==i&&huntGoals(x).includes(ids[0])); huntDialog(j);await saveHunt(j);$('huntDialog').close(); const second=pbKeys().length===2&&entryIds(ids[0]).length===2; const a={id:'test',n:'GRAY_WOLF',date:'2025-01-01',s:20,w:33},b={...a,date:'2026-01-01',s:32,w:40}; const baseline=pbChanges(null,[a]),updated=pbChanges(baseline,[a,b]); window.pbTest=[single,shared,linked,second,baseline.news.length,updated.news.length,pbChanges(updated,[a,b]).news.length]; }catch(e){window.pbTest=e.message+e.stack}finally{if(frame)await photo('delete',frame);state=saved;keep()}})()");
    await Task.Delay(850);
    File.AppendAllText(Path.Combine(dir,"test.log"),await view.ExecuteScriptAsync("window.pbTest")+Environment.NewLine);
    File.AppendAllText(Path.Combine(dir,"test.log"),await view.ExecuteScriptAsync("(()=>{try{let count=0;for(const m of research.currentMaps){for(const mode of [0,1,2,3]){ecoMode=mode;visit(2,m);count++}}\nconst match=x=>x[0]===6&&x[1]==='Grey Wolf',t=tracking[6],rows=A.filter(match),p=t.periods;\nif(!p.length)return JSON.stringify({count,oneSnapshot:ecoRebuild(rows,t,p,match).points.length===1}); const series=ecoRebuild(rows,t,p,match),stop=ecoRebuild(rows,t,[{...p.at(-1),excluded:1}],match);\nreturn JSON.stringify([count,series.points.map(x=>[x.count,x.avg,x.top,x.diamond]),stop.points.length,ecoGroups(p.at(-2),match).map(x=>[x.lost.length,x.added.length])])}catch(e){return e.message+e.stack}})()")+Environment.NewLine);
    File.AppendAllText(Path.Combine(dir,"test.log"),await view.ExecuteScriptAsync("(()=>{const h=hunts.find(x=>x.valid),logs=[4,3,5,4].map((rank,i)=>({...h,id:'eco'+i,time:'2026-12-15 0'+i+':15:00',rank,conflict:false}));let html=ecoHunts([{start:'2026-12-15 00:00:00',end:'2026-12-15 04:00:00',events:[]}],()=>true,logs);return [html.includes('3 小时 0 分'),html.includes('日志专属毛色'),html.includes('3 小时 0 分</td><td>2</td>')]})()")+Environment.NewLine);
    File.AppendAllText(Path.Combine(dir,"test.log"),await view.ExecuteScriptAsync("(()=>{try{visit(0,6,'Grey Wolf');g=1;show();visit(7);uiBack();const back=tab===0&&S.value==='Grey Wolf'&&g===1;uiBack(true);const fwd=tab===7;uiNav(0);const remembered=S.value==='Grey Wolf';uiSearch();$('uiInput').value='灰狼';uiResult();const found=$('uiResults').childElementCount;$('uiQuick').close();const th=document.querySelector('th.order89');th.click();const asc=th.getAttribute('aria-sort');th.click();const desc=th.getAttribute('aria-sort');th.click();document.querySelector('.uiTable button').click();const full=!!uiExpanded;uiClose();return JSON.stringify({back,fwd,remembered,found,asc,desc,full,fold:!!document.querySelector('.uiMore')})}catch(e){return e.stack}})()")+Environment.NewLine);
    foreach(int mode in new int[]{8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26}){
     await view.ExecuteScriptAsync("fieldMode=Math.min(2,Math.max(0,"+mode+"-15));deskMode=Math.min(2,Math.max(0,"+mode+"-12));visit("+mode+">=15?12:"+mode+"===11?3:Math.min(11,"+mode+"));if("+mode+"===11){labMode=2;show()}");
     if(mode>=19&&mode<=21)await view.ExecuteScriptAsync("ecoMode="+mode+"-18;ecoPair=1;visit(2,6,'Grey Wolf')");
     if(mode>=22)await view.ExecuteScriptAsync("visit(0,6,'Grey Wolf');if("+mode+"===23)uiSearch();else if("+mode+"===24){$('uiQuick').close();visit(7)}else if("+mode+"===25){visit(6)}");
     if(mode==18)await view.ExecuteScriptAsync("visit(1);openShelf(3)");
     if(mode==26){
      Width=990;await Task.Delay(200);
      await view.ExecuteScriptAsync("visit(6);uiSwitch('dense');document.querySelector('.uiTable button').click()");
      await Task.Delay(150);
      File.AppendAllText(Path.Combine(dir,"test.log"),await view.ExecuteScriptAsync("JSON.stringify([innerWidth,document.body.scrollWidth,document.querySelector('.full89')?.clientWidth])")+Environment.NewLine);
     }
     await Task.Delay(280);
     using(var shot=File.Create(Path.Combine(dir,"release"+mode+".png")))await view.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,shot);
    }
   }
   if(stage==0)await view.ExecuteScriptAsync("uiClose();uiSwitch('dense')");
   if(stage++==0)await view.ExecuteScriptAsync("document.querySelector('#nav [data-tab=\"6\"]').click();document.getElementById('refreshSave').click()");
   else if(stage==2){baseline="simulate";timer.Interval=300;}
   else Close();
  }catch(Exception e){Fail(e.Message);}
 }
 void Fail(string msg){
  if(test)File.AppendAllText(Path.Combine(dir,"test.log"),msg);
  else MessageBox.Show(Atlas.L("启动失败，请检查 Microsoft Edge WebView2 运行时。\n","Startup failed. Check the Microsoft Edge WebView2 Runtime.\n")+msg,Atlas.L("荒野图鉴","Wild Atlas"));
  busy=false;Close();
 }
}
