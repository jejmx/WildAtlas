using System;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using System.Text;
using System.Security.Cryptography;
using System.Threading.Tasks;

partial class Atlas {
 string Profile(){
  using(var hash=SHA256.Create())return BitConverter.ToString(hash.ComputeHash(Encoding.UTF8.GetBytes(new DirectoryInfo(root).Name))).Replace("-","").Substring(0,12).ToLowerInvariant();
 }
 string Backups(){return Path.Combine(store,"backups",Profile());}
 string[] HistoryFiles(){string id=Profile();return new[]{"history-"+id+".json","learning-"+id+".json","species-"+id+".json","coat-"+id+".sqlite3"};}
 string Digest(string file){
  using(var sha=SHA256.Create())using(var stream=File.OpenRead(file))return Convert.ToBase64String(sha.ComputeHash(stream));
 }
 string Snapshot(string json,bool daily){
  var dirName=Backups();
  Directory.CreateDirectory(dirName);
  string prefix=daily?"daily-":"manual-";
  var dest=Path.Combine(dirName,prefix+DateTime.Now.ToString("yyyyMMdd-HHmmss-fff"));
  Directory.CreateDirectory(dest);
  foreach(string file in HistoryFiles())File.Copy(Path.Combine(store,file),Path.Combine(dest,file));
  File.WriteAllText(Path.Combine(dest,"collection.json"),json,new UTF8Encoding(false));
  var files=HistoryFiles().Concat(new[]{"collection.json"});
  File.WriteAllLines(Path.Combine(dest,"complete.txt"),files.Select(f=>Digest(Path.Combine(dest,f))));
  if(daily){
   foreach(var old in Directory.GetDirectories(dirName,"daily-*").Where(p=>File.Exists(Path.Combine(p,"complete.txt"))).OrderByDescending(p=>p).Skip(7)){
    if((File.GetAttributes(old)&FileAttributes.ReparsePoint)!=0)continue;
    foreach(string file in files.Concat(new[]{"complete.txt"}))File.Delete(Path.Combine(old,file));
    if(!Directory.EnumerateFileSystemEntries(old).Any())Directory.Delete(old);
   }
  }
  return dest;
 }
 string PickRoot(bool account){
  if(account)return Choose(new string[0]);
  using(var dlg=new FolderBrowserDialog{Description=Atlas.L("选择游戏账号存档目录（只读）","Select the account save folder (read-only)"),ShowNewFolderButton=false}){
   if(dlg.ShowDialog(this)==DialogResult.OK){
    if(Valid(dlg.SelectedPath))return dlg.SelectedPath;
    MessageBox.Show(Atlas.L("找不到 trophy_lodges_adf，已保留当前目录。","Missing trophy_lodges_adf. The current folder has been kept."));
   }
  }
  return null;
 }
 string restoreJson;
 async Task DataCommand(string m){
  if(m=="info"){
   Send("root|"+root);
   if(restoreJson!=null){Send("merge|"+restoreJson);restoreJson=null;}
   return;
  }
  if(m.StartsWith("interval|")){
   int seconds;if(Int32.TryParse(m.Substring(9),out seconds)&&new[]{3,10,30,60}.Contains(seconds))timer.Interval=seconds*1000;
   return;
  }
  if(busy||!ready||rollbackDir!=null)return;
  if(m.StartsWith("save|")&&!m.StartsWith("save|daily|")&&!m.StartsWith("save|manualBackup|")&&!m.StartsWith("save|restore|"))return;
  try{
   if(m=="folder"){Directory.CreateDirectory(Backups());System.Diagnostics.Process.Start("explorer.exe",Backups());return;}
   if(m=="pick"||m=="account"){
    string next=PickRoot(m=="account");
    if(next==null)return;
    string prev=root;root=next;
    await RefreshData();
    if(ready)root=prev;
    else File.WriteAllText(Path.Combine(store,"selected.txt"),next);
    return;
   }
   if(m=="daily"||m=="manualBackup"||m=="restore"){
    if(m=="daily"&&Directory.Exists(Backups())&&Directory.GetDirectories(Backups(),"daily-"+DateTime.Now.ToString("yyyyMMdd")+"-*").Any(p=>File.Exists(Path.Combine(p,"complete.txt"))))return;
    if(m=="restore"){
     using(var pick=new FolderBrowserDialog{Description=Atlas.L("选择包含 complete.txt 的同账号备份目录","Select a backup folder for this account containing complete.txt"),ShowNewFolderButton=false,SelectedPath=Backups()}){
      if(pick.ShowDialog(this)!=DialogResult.OK)return;
      string src=pick.SelectedPath;
      var files=HistoryFiles().Concat(new[]{"collection.json"});
      if(!File.ReadAllLines(Path.Combine(src,"complete.txt")).SequenceEqual(files.Select(f=>Digest(Path.Combine(src,f)))))throw new IOException();
      string summary;
      busy=true;
      try{summary=await InspectBackup(src);}finally{busy=false;}
      if(MessageBox.Show(summary+Atlas.L("恢复将替换本账号的图鉴历史，并合并收藏。先自动保存当前完整备份。仅使用自己创建的备份。","This replaces the account history and merges collections. A full backup will be created first. Use only your own backups."),Atlas.L("确认恢复","Confirm restore"),MessageBoxButtons.OKCancel)!=DialogResult.OK)return;
      pendingRestore=src;
     }
    }
    Send("snapshot|"+m);
   }else if(m.StartsWith("save|")){
    var parts=m.Split(new[]{'|'},3);
    if(parts.Length!=3)return;
    busy=true;
    var json=parts[2];
    if(!json.Contains("\"profile\":\""+Profile()+"\"")){busy=false;throw new IOException();}
    string backup;
    try{backup=await Task.Run(()=>Snapshot(json,parts[1]=="daily"));}finally{busy=false;}
    if(parts[1]=="restore"&&pendingRestore!=null){
     var source=pendingRestore;pendingRestore=null;
     try{
      rollbackDir=backup;restoreJson=File.ReadAllText(Path.Combine(source,"collection.json"));
      foreach(var f in HistoryFiles())File.Copy(Path.Combine(source,f),Path.Combine(store,f),true);
      await RefreshData();
      if(ready)throw new IOException();
     }catch{
      rollbackDir=null;restoreJson=null;
      foreach(var f in HistoryFiles())File.Copy(Path.Combine(backup,f),Path.Combine(store,f),true);
      throw;
     }
    }else Send("saved|"+Path.GetFileName(backup));
   }
  }catch(Exception){Send("dataError");}
 }
 string pendingRestore;
}
