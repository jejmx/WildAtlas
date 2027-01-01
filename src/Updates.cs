using System;
using System.IO;
using System.Drawing;
using System.Diagnostics;
using System.Threading.Tasks;
using System.Windows.Forms;

partial class Atlas {
 bool checking,startedCheck;
 UpdatePackage.FeedClient updateFeed;
 TaskCompletionSource<string> updateBackup;
 void SignalUpdate(){
  var name=Environment.GetEnvironmentVariable("WILD_ATLAS_UPDATED");
  Environment.SetEnvironmentVariable("WILD_ATLAS_UPDATED",null);
  if(name!=null&&name.StartsWith("Local\\WildAtlasReady-")){
   try{
    using(var readyEvent=System.Threading.EventWaitHandle.OpenExisting(name)){
     Process worker=null;
     try{
      worker=UpdatePackage.UpdateParent();
      if(worker!=null){
       // Cache the executable path while the updater is still waiting.
       string helper=worker.MainModule.FileName;
       if(worker.Handle==IntPtr.Zero)throw new InvalidOperationException();
       // Finish cleanup even if the user closes the main window immediately.
       new System.Threading.Thread(()=>UpdatePackage.FinishUpdate(dir,worker,helper)).Start();
      }
     }catch(Exception){if(worker!=null)worker.Dispose();}
     finally{readyEvent.Set();}
    }
   }
   catch(System.Threading.WaitHandleCannotBeOpenedException){}
  }
 }
 DialogResult Offer(UpdatePackage.Release release){
  using(var dialog=new Form{Text=L("发现新版本","Update available")+" · "+release.tag_name,
   ClientSize=new Size(620,440),StartPosition=FormStartPosition.CenterParent,MinimizeBox=false,MaximizeBox=false,FormBorderStyle=FormBorderStyle.FixedDialog}){
   var later=new Button{Text=L("稍后提醒","Later"),DialogResult=DialogResult.Cancel,Bounds=new Rectangle(326,386,124,36)};
   dialog.Controls.AddRange(new Control[]{
    new Label{Text="Wild Atlas  "+UpdatePackage.Current+"  →  "+release.tag_name+"   ·   "+(release.Package.size/1048576.0).ToString("F1")+" MB",Bounds=new Rectangle(18,16,580,25)},
    new TextBox{ReadOnly=true,Multiline=true,ScrollBars=ScrollBars.Vertical,Bounds=new Rectangle(18,45,584,270),
     Text=(release.body??"").Replace("\r","").Replace("\n",Environment.NewLine)},
    new Label{Text=L("下载并校验后，将备份当前账号、保留旧版程序并自动重启。请先保存编辑。","Save edits first. After verification, the app backs up this profile, keeps the old program and restarts."),Bounds=new Rectangle(18,330,580,48)},
    new Button{Text=L("跳过此版本","Skip this version"),DialogResult=DialogResult.Ignore,Bounds=new Rectangle(18,386,184,36)},
    later,new Button{Text=L("立即更新","Update now"),DialogResult=DialogResult.OK,Bounds=new Rectangle(462,386,140,36)}
   });
   dialog.CancelButton=later;
   return dialog.ShowDialog(this);
  }
 }
 async Task CheckUpdate(bool manual,bool beta){
  if(test||IsDisposed)return;
  if(checking||!ready||busy||rollbackDir!=null||pendingRestore!=null){
   if(manual)Send("update|busy");
   return;
  }
  if(!manual&&startedCheck)return;
  startedCheck=checking=true;
  string skip=Path.Combine(store,"skip-version.txt");
  bool installing=false,handedOff=false;
  string step="offline",work=null;
  try{
   Send("update|checking");
   if(updateFeed==null)updateFeed=new UpdatePackage.FeedClient(store,UpdatePackage.ReadFeed,UpdatePackage.Now);
   var release=await Task.Run(()=>updateFeed.Check(beta,UpdatePackage.Current,manual));
   if(IsDisposed||Disposing)return;
   if(release==null){Send("update|current");return;}
   if(!manual&&File.Exists(skip)&&File.ReadAllText(skip)==release.tag_name){Send("update|skipped");return;}
   if(busy||!ready||rollbackDir!=null||pendingRestore!=null||!Visible){
    if(ready)Send("update|busy");
    return;
   }
   busy=installing=true;
   step="folder";
   var choice=Offer(release);
   if(choice==DialogResult.Ignore){File.WriteAllText(skip,release.tag_name);Send("update|skipped");return;}
   if(choice!=DialogResult.OK){Send("update|later");return;}
   var target=new DirectoryInfo(dir.TrimEnd('\\'));
   if(target.Parent==null||!File.Exists(Path.Combine(dir,"manifest.json"))||
      (target.Attributes&FileAttributes.ReparsePoint)!=0||
      Path.GetFullPath(store).StartsWith(dir,StringComparison.OrdinalIgnoreCase)||
      Path.GetFullPath(root).StartsWith(dir,StringComparison.OrdinalIgnoreCase))throw new IOException();
   view.Enabled=false;
   Text=L("正在校验程序目录…","Verifying the application folder…");
   await Task.Run(()=>UpdatePackage.VerifyInstalled(target.FullName));
   string staging=Path.Combine(target.Parent.FullName,".wildatlas-update-"+Guid.NewGuid().ToString("N"));
   if(Directory.Exists(staging))throw new IOException();
   work=Directory.CreateDirectory(staging).FullName;
   var helper=Path.Combine(work,UpdatePackage.Helper);
   File.Copy(Path.Combine(dir,UpdatePackage.Helper),helper);
   step="download";
   Text=L("正在下载并校验更新包…","Downloading and verifying the update…");
   Send("update|download");
   var digest=await Task.Run(()=>UpdatePackage.Download(release.Package,work));
   step="backup";
   Text=L("正在创建完整备份…","Creating a full backup…");
   Send("update|backup");
   updateBackup=new TaskCompletionSource<string>();
   Send("updateSnapshot");
   var data=updateBackup.Task;
   if(await Task.WhenAny(data,Task.Delay(120000))!=data||String.IsNullOrEmpty(data.Result)||
      !data.Result.Contains("\"profile\":\""+Profile()+"\""))throw new IOException();
   string backup=await Task.Run(()=>Snapshot(data.Result,false));
   if(!File.Exists(Path.Combine(backup,"complete.txt")))throw new IOException();
   step="folder";
   var info=new ProcessStartInfo(helper,"\""+target.Name+"\" "+Process.GetCurrentProcess().Id+" "+digest){
    UseShellExecute=false,CreateNoWindow=true,RedirectStandardInput=true,RedirectStandardOutput=true,WorkingDirectory=work};
   using(var worker=Process.Start(info)){
    var line=worker.StandardOutput.ReadLineAsync();
    if(await Task.WhenAny(line,Task.Delay(15000))!=line||line.Result!="ready")throw new IOException();
    worker.StandardInput.WriteLine("install");
   }
   handedOff=true;
   busy=false;
   Close();
  }catch(UpdatePackage.FeedError error){
   if(!IsDisposed&&!Disposing)Send("update|"+error.Code+"|"+error.Until);
  }catch{
   if(!IsDisposed&&!Disposing){
    Send("update|"+(step=="download"||step=="backup"?step+"Error":step));
    if(installing)MessageBox.Show(this,L("更新未完成，当前版本未替换。请检查网络、可用空间和目录权限，确保程序目录只含原始文件。","Update stopped before replacement. Check connectivity, disk space and permissions. The app folder must contain only original files."),"Wild Atlas");
   }
  }finally{
   checking=false;
   updateBackup=null;
   if(installing&&!handedOff){
    busy=false;view.Enabled=true;
    Text=L("荒野图鉴   ·   Wild Atlas","Wild Atlas")+"   "+UpdatePackage.Current;
    // Only the fresh, private staging directory can be discarded here.
    if(work!=null)try{Directory.Delete(work,true);}catch(IOException){}catch(UnauthorizedAccessException){}
   }
  }
 }
}
