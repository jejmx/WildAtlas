using System;
using System.IO;
using System.Windows.Forms;
using System.Diagnostics;
using System.Threading.Tasks;
partial class Atlas {
 bool ConfigureLibrary(){
  using(var pick=new FolderBrowserDialog{Description="选择本机参考库-v2 文件夹。图鉴会校验资料并仅记住路径。",ShowNewFolderButton=false}){
   while(pick.ShowDialog(this)==DialogResult.OK){
    var path=pick.SelectedPath;
    if(File.Exists(Path.Combine(path,"sources.json"))){
     File.WriteAllText(Path.Combine(store,"library-path.txt"),path,new System.Text.UTF8Encoding(false));
     return true;
    }
    MessageBox.Show("该文件夹缺少 sources.json，请选择参考库目录。");
   }
   return false;
  }
 }
 NotifyIcon tray;
 bool toTray;
 void ShowAtlas(){Show();WindowState=FormWindowState.Normal;Activate();}
 void InitTray(){
  if(test)return;
  tray=new NotifyIcon{Icon=Icon,Text="荒野图鉴 · 只读存档",Visible=true};
  var menu=new ContextMenuStrip();
  menu.Items.Add("显示图鉴",null,(s,e)=>ShowAtlas());
  menu.Items.Add("刷新存档",null,(s,e)=>{if(ready&&!busy)Send("check");});
  menu.Items.Add("退出",null,(s,e)=>Close());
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
