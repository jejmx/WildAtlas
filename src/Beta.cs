using System;
using System.IO;
using System.Windows.Forms;
using System.Diagnostics;
using System.Threading.Tasks;
partial class Atlas {
 bool ConfigureLibrary(){
  using(var pick=new FolderBrowserDialog{Description=Atlas.L("选择本机参考库-v2 文件夹。图鉴会校验资料并仅记住路径。","Select the reference library folder. Wild Atlas verifies its contents and remembers only the path."),ShowNewFolderButton=false}){
   while(pick.ShowDialog(this)==DialogResult.OK){
    var path=pick.SelectedPath;
    if(File.Exists(Path.Combine(path,"sources.json"))){
     File.WriteAllText(Path.Combine(store,"library-path.txt"),path,new System.Text.UTF8Encoding(false));
     return true;
    }
    MessageBox.Show(Atlas.L("该文件夹缺少 sources.json，请选择参考库目录。","Missing sources.json. Choose the reference library folder."));
   }
   return false;
  }
 }
 NotifyIcon tray;
 bool toTray;
 void ShowAtlas(){Show();WindowState=FormWindowState.Normal;Activate();}
 void InitTray(){
  if(test)return;
  tray=new NotifyIcon{Icon=Icon,Text=Atlas.L("荒野图鉴 · 只读存档","Wild Atlas · Read-only"),Visible=true};
  var menu=new ContextMenuStrip();
  menu.Items.Add(Atlas.L("显示图鉴","Show Wild Atlas"),null,(s,e)=>ShowAtlas());
  menu.Items.Add(Atlas.L("刷新存档","Refresh save"),null,(s,e)=>{if(ready&&!busy)Send("check");});
  menu.Items.Add(Atlas.L("退出","Exit"),null,(s,e)=>Close());
  tray.ContextMenuStrip=menu;
  tray.DoubleClick+=(s,e)=>ShowAtlas();
  tray.BalloonTipClicked+=(s,e)=>{ShowAtlas();Send("notices");};
  Resize+=(s,e)=>{if(toTray&&WindowState==FormWindowState.Minimized)Hide();};
  FormClosed+=(s,e)=>{tray.Visible=false;tray.Dispose();};
 }
 async Task<string> InspectBackup(string source){
  var info=new ProcessStartInfo(Path.Combine(dir,"runtime","python.exe"),"-B -X utf8 inspect_backup.py"){
   WorkingDirectory=dir,CreateNoWindow=true,UseShellExecute=false,StandardOutputEncoding=System.Text.Encoding.UTF8,RedirectStandardOutput=true};
  info.EnvironmentVariables["ATLAS_BACKUP"]=source;
  info.EnvironmentVariables["ATLAS_PROFILE"]=Profile();
  info.EnvironmentVariables["ATLAS_UI_LANGUAGE"]=L("zh-CN","en-US");
  using(var proc=Process.Start(info)){
   string result=await proc.StandardOutput.ReadToEndAsync();
   proc.WaitForExit();
   if(proc.ExitCode!=0)throw new IOException();
   return result;
  }
 }
 string rollbackDir;
 async Task FinishRestore(bool ok){
  if(rollbackDir==null)return;
  var backup=rollbackDir;
  if(!ok){
   foreach(var f in HistoryFiles())File.Copy(Path.Combine(backup,f),Path.Combine(store,f),true);
  }
  rollbackDir=null;
  if(!ok){Send("restoreFailed");await RefreshData();}
  else Send("restoreDone");
 }
}
