using System;
using System.Diagnostics;
using System.IO;
using System.Threading;
using System.Windows.Forms;

internal static class UpdateWorker {
 internal static void Swap(string target,string work,string digest,Func<bool> launch){
  string stage=Path.Combine(work,"next"),old=Path.Combine(work,"previous");
  if((File.GetAttributes(target)&FileAttributes.ReparsePoint)!=0||!File.Exists(Path.Combine(target,UpdatePackage.Exe))||
    !File.Exists(Path.Combine(target,"manifest.json")))throw new IOException();
  UpdatePackage.VerifyInstalled(target);
  UpdatePackage.Verify(stage,digest);
  if(File.Exists(Path.Combine(target,".atlas-install")))File.WriteAllText(Path.Combine(stage,".atlas-install"),"WildAtlas");
  Directory.Move(target,old);
  try{
   Directory.Move(stage,target);
   if(!launch())throw new IOException();
  }catch{
   if(Directory.Exists(target))Directory.Move(target,Path.Combine(work,"failed"));
   Directory.Move(old,target);
   throw;
  }
 }
 static Process Start(string dir,string signal){
  var info=new ProcessStartInfo(Path.Combine(dir,UpdatePackage.Exe)){WorkingDirectory=dir,UseShellExecute=false};
  if(signal!=null)info.EnvironmentVariables["WILD_ATLAS_UPDATED"]=signal;
  return Process.Start(info);
 }
 static bool Launch(string dir){
  string name="Local\\WildAtlasReady-"+Guid.NewGuid().ToString("N");
  using(var ready=new EventWaitHandle(false,EventResetMode.ManualReset,name))
  using(var child=Start(dir,name)){
   // A slow save or an account picker can legitimately keep startup pending.
   while(!ready.WaitOne(500))if(child.HasExited)return false;
   return true;
  }
 }
 [STAThread] static int Main(string[] args){
  if(args.Length!=3)return 2;
  var work=new DirectoryInfo(AppDomain.CurrentDomain.BaseDirectory);
  if(!work.Name.StartsWith(".wildatlas-update-")||args[0]!=Path.GetFileName(args[0])||args[0]==".."||args[0]==".")return 2;
  var target=Path.Combine(work.Parent.FullName,args[0]);
  if(UpdatePackage.Hash(Path.Combine(target,UpdatePackage.Helper))!=UpdatePackage.Hash(Application.ExecutablePath))return 2;
  try{
   using(var parent=Process.GetProcessById(int.Parse(args[1]))){
    if(!String.Equals(parent.MainModule.FileName,Path.Combine(target,UpdatePackage.Exe),StringComparison.OrdinalIgnoreCase))return 2;
    Console.WriteLine("ready");
    if(Console.ReadLine()!="install")return 2;
    if(!parent.WaitForExit(60000))return 2;
   }
   Swap(target,work.FullName,args[2],()=>Launch(target));
   return 0;
  }catch{
   MessageBox.Show("更新未完成，请检查原目录及以下备份目录。\nUpdate failed. Check the original folder and the backup below.\n"+Path.Combine(work.FullName,"previous"),"Wild Atlas");
   if(Directory.Exists(target)&&!Directory.Exists(Path.Combine(work.FullName,"previous")))Start(target,null);
   return 1;
  }
 }
}
