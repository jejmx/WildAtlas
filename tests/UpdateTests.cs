using System;
using System.IO;
using System.Linq;
using System.Web.Script.Serialization;
using System.Threading;
using System.Diagnostics;
using System.IO.Compression;

class UpdateTests {
 static void Assert(bool ok){if(!ok)throw new Exception("Update assertion failed");}
 static string Feed(string tag){
  var name="WildAtlas-"+tag.Split('-')[0]+"-Windows-x64.zip";
  return new JavaScriptSerializer().Serialize(new {tag_name=tag,prerelease=tag.EndsWith("-beta"),
   assets=new[]{new {name=name,state="uploaded",size=900,digest="sha256:"+new string('0',64),
   browser_download_url="https://github.com/jejmx/WildAtlas/releases/download/"+tag+"/"+name}}});
 }
 static void Rejected(Action action){
  try{action();}catch(InvalidDataException){return;}
  throw new Exception("Invalid input accepted");
 }
 static void Main(string[] args){
  if(args.Length==1&&args[0]=="online"){
   var remote=UpdatePackage.Check(true,"v0.90-beta");
   Assert(remote!=null);
   string dir=Path.Combine("build",Guid.NewGuid().ToString("N"));
   Directory.CreateDirectory(dir);
   string path=Path.Combine(dir,"release.zip");
   if(remote.tag_name!="v0.91-beta"){
    UpdatePackage.Download(remote.Package,dir);
    Console.WriteLine("GitHub download verified: "+remote.tag_name);
    return;
   }
   try{UpdatePackage.Download(remote.Package,dir);}
   catch(InvalidDataException){
    // 0.91 predates the update helper and must never pass staging.
    Assert(File.Exists(path)&&remote.Package.digest=="sha256:"+UpdatePackage.Hash(path));
    Assert(File.Exists(Path.Combine(dir,"next","manifest.json")));
    Console.WriteLine("GitHub feed, download and digest verified. Legacy package rejected.");
    return;
   }
   throw new Exception();
  }
  var current=UpdatePackage.Current;
  Assert(current=="v1.0.1");
  Assert(UpdatePackage.Select("["+Feed(current)+"]",false,"v1.0.0").tag_name==current);
  var stable="["+Feed(current)+","+Feed("v0.91-beta")+"]";
  Assert(UpdatePackage.Select(stable,true,current)==null);
  Assert(UpdatePackage.Select(stable,false,"v0.92-beta-preview1").tag_name==current);
  var future="["+Feed("v1.1.0-beta")+","+Feed("v1.0.2")+"]";
  Assert(UpdatePackage.Select(future,false,current).tag_name=="v1.0.2");
  Assert(UpdatePackage.Select(future,true,current).tag_name=="v1.1.0-beta");
  var feed="["+Feed("v0.93-beta")+","+Feed("v0.92")+","+Feed("v0.91-beta")+"]";
  Assert(UpdatePackage.Select("["+Feed("v0.92-beta")+"]",true,"v0.92-beta-preview1")!=null);
  Assert(UpdatePackage.Select(feed,false,"v0.92-beta").tag_name=="v0.92");
  Assert(UpdatePackage.Select(feed,true,"v0.92-beta").tag_name=="v0.93-beta");
  Assert(UpdatePackage.Select(feed,true,"v0.93-beta")==null);
  Rejected(()=>UpdatePackage.Select(feed.Replace("github.com","other.invalid"),true,"v0.92-beta"));
  var zip=Path.GetFullPath(args[0]);
  var a=new UpdatePackage.Asset{name=Path.GetFileName(zip),size=new FileInfo(zip).Length,digest="sha256:"+UpdatePackage.Hash(zip)};
  string sandbox=Path.GetFullPath(Path.Combine("build","update-test-"+Guid.NewGuid().ToString("N")));
  Directory.CreateDirectory(sandbox);
  string target=Path.Combine(sandbox,"图鉴 app");
  var bad=Path.Combine(sandbox,"bad.zip");
  using(var f=File.Create(bad))using(var z=new ZipArchive(f,ZipArchiveMode.Create))z.CreateEntry(Path.GetFileNameWithoutExtension(zip)+"/../unexpected");
  Rejected(()=>UpdatePackage.Extract(bad,new UpdatePackage.Asset{name=a.name,size=new FileInfo(bad).Length,digest=a.digest},target));
  Rejected(()=>UpdatePackage.Extract(bad,new UpdatePackage.Asset{name=a.name,size=new FileInfo(bad).Length,digest="sha256:"+UpdatePackage.Hash(bad)},Path.Combine(sandbox,"invalid")));
  Assert(!File.Exists(Path.Combine(sandbox,"unexpected")));
  UpdatePackage.Extract(zip,a,target);
  File.WriteAllText(Path.Combine(target,".atlas-install"),"WildAtlas");
  string flag=Path.Combine(target,"old.txt");
  File.WriteAllText(flag,"preserve");
  Rejected(()=>UpdatePackage.VerifyInstalled(target));
  File.Move(flag,Path.Combine(sandbox,"kept.txt"));
  File.SetLastWriteTimeUtc(Path.Combine(target,"manifest.json"),new DateTime(2020,1,1));
  flag=Path.Combine(target,"manifest.json");
  foreach(string mode in new[]{"tamper","rollback","success"}){
   string work=Path.Combine(sandbox,mode),stage=Path.Combine(work,"next");
   var hash=UpdatePackage.Extract(zip,a,stage);
   if(mode=="tamper"){
    File.AppendAllText(Path.Combine(stage,"refresh.py"),"changed");
    Rejected(()=>UpdateWorker.Swap(target,work,hash,()=>true));
   }else if(mode=="rollback"){
    try{UpdateWorker.Swap(target,work,hash,()=>false);throw new Exception();}
    catch(IOException){}
   }else{
    UpdateWorker.Swap(target,work,hash,()=>true);
    Assert(File.GetLastWriteTimeUtc(Path.Combine(work,"previous","manifest.json")).Year==2020&&File.Exists(flag));
    Assert(File.Exists(Path.Combine(target,".atlas-install")));
    break;
   }
   Assert(File.GetLastWriteTimeUtc(flag).Year==2020);
  }
  Console.WriteLine("Channels, versions, path and hash checks, swap, rollback and installation marker passed.");
 }
}
