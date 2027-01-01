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
  return new JavaScriptSerializer().Serialize(new {tag_name=tag,body="Test release",prerelease=tag.EndsWith("-beta"),
   assets=new[]{new {name=name,state="uploaded",size=900,digest="sha256:"+new string('0',64),
   browser_download_url="https://github.com/jejmx/WildAtlas/releases/download/"+tag+"/"+name}}});
 }
 static void Rejected(Action action){
  try{action();}catch(InvalidDataException){return;}
  throw new Exception("Invalid input accepted");
 }
 static void CheckSources(){
  long now=1800000000;
  int raw=0,api=0;
  string index=File.ReadAllText("version.json");
  string stable="v1.0.2";
  string future="["+Feed("v1.1.0-beta")+","+Feed(stable)+"]";
  string input=index;
  bool limited=false;
  Func<string,string> read=url=>{
   if(url==UpdatePackage.Raw){
    raw++;
    if(input==null)throw new UpdatePackage.FeedError("timeout");
    return input;
   }
   api++;
   if(limited)throw UpdatePackage.HttpError(403,"0",(now+180).ToString(),null,now);
   return future;
  };
  var folder=Directory.CreateDirectory(Path.Combine("build","feed-"+Guid.NewGuid().ToString("N"))).FullName;
  var client=new UpdatePackage.FeedClient(folder,read,()=>now);
  var found=client.Check(false,"v0.90-beta",true);
  Assert(found.body.Length>10&&raw==1&&api==0);
  Assert(client.Check(false,"v0.90-beta",true).tag_name==found.tag_name&&raw==1);
  input=future;now+=61;
  Assert(client.Check(false,"v1.0.2-preview1",true).tag_name==stable);
  Assert(client.Check(true,"v1.0.2-preview1",true).tag_name=="v1.1.0-beta"&&raw==2&&api==0);
  foreach(string bad in new[]{null,"[]","[null]","{}","<html>",future.Replace("github.com","wrong.invalid"),future.Replace("sha256:","bad:")}){
   now+=61;input=bad;
   int count=api;
   Assert(client.Check(false,"v1.0.1",true).tag_name==stable&&api==count+1);
  }
  now+=61;input=null;limited=true;
  int before=api;
  for(int i=0;i<2;i++){
   try{client.Check(false,"v1.0.1",true);throw new Exception();}
   catch(UpdatePackage.FeedError e){Assert(e.Code=="limited"&&e.Until==now+180);}
   client=new UpdatePackage.FeedClient(folder,read,()=>now);
  }
  Assert(api==before+1);
  input=future;
  Assert(client.Check(false,"v1.0.1",true).tag_name==stable&&api==before+1);
  now+=181;limited=false;input=null;
  Assert(client.Check(false,"v1.0.1",true).tag_name==stable&&api==before+2);
  Assert(UpdatePackage.HttpError(403,"2",null,null,now).Code=="denied");
  Assert(UpdatePackage.HttpError(503,null,null,null,now).Code=="server");
  Assert(UpdatePackage.HttpError(429,null,null,"120",now).Until==now+120);
  input=future;now+=301;
  Assert(client.Check(false,stable,false)==null);
  int reads=raw;
  client=new UpdatePackage.FeedClient(folder,read,()=>now);
  Assert(client.Check(false,stable,false)==null&&raw==reads);
  Assert(client.Check(true,stable,false)!=null&&raw==reads+1);
  now+=301;
  Assert(client.Check(false,stable,false)==null&&raw==reads+2);
  Console.WriteLine("Raw, fallback, channel filters, cache, persistence, rate limit and recovery passed.");
 }

 static void Main(string[] args){
  try{Run(args);}
  catch(UpdatePackage.FeedError e){
   Console.Error.WriteLine("Feed check: "+e.Code+" reset="+e.Until);
   Environment.ExitCode=1;
  }catch(Exception e){
   Console.Error.WriteLine(e.GetType().Name+" "+e.Message+" "+e.StackTrace);
   Environment.ExitCode=1;
  }
 }
 static void Run(string[] args){
  if(args.Length==1&&(args[0]=="online"||args[0]=="local-index")){
   var client=new UpdatePackage.FeedClient(null,url=>{
    if(args[0]=="local-index"){
     Assert(url==UpdatePackage.Raw);
     return File.ReadAllText("version.json");
    }
    try{return UpdatePackage.ReadFeed(url);}
    catch(UpdatePackage.FeedError e){Console.WriteLine(url+" "+e.Code);throw;}
   },UpdatePackage.Now);
   var remote=client.Check(true,"v0.90-beta",true);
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
  CheckSources();
  var current="v1.0.1";
  Assert(UpdatePackage.Current=="v1.2.0");
  if(args.Length==0)return;
  Assert(UpdatePackage.Select("["+Feed(current)+"]",false,"v1.0.0").tag_name==current);
  var stable="["+Feed(current)+","+Feed("v0.91-beta")+"]";
  Assert(UpdatePackage.Select(stable,true,current)==null);
  Assert(UpdatePackage.Select(stable,false,"v0.92-beta-preview1").tag_name==current);
  var future="["+Feed("v1.1.0-beta")+","+Feed("v1.0.2")+"]";
  Assert(UpdatePackage.Select(future,false,current).tag_name=="v1.0.2");
  Assert(UpdatePackage.Select("["+Feed("v1.2.0")+"]",false,"v1.1.0").tag_name=="v1.2.0");
  Assert(UpdatePackage.Select(future,false,UpdatePackage.Current)==null);
  Assert(UpdatePackage.Select(future,true,UpdatePackage.Current)==null);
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
    string saved=Path.Combine(work,"previous");
    File.Copy(Path.Combine(saved,UpdatePackage.Helper),Path.Combine(work,UpdatePackage.Helper));
    UpdatePackage.CleanUpdate(target,work);
    Assert(Directory.Exists(saved)); // Wrong directory name.
    string temp=Path.Combine(sandbox,".wildatlas-update-"+Guid.NewGuid().ToString("N"));
    Directory.Move(work,temp);
    saved=Path.Combine(temp,"previous");
    string extra=Path.Combine(saved,"personal.txt");
    File.WriteAllText(extra,"preserve");
    Rejected(()=>UpdatePackage.CleanUpdate(target,temp));
    Assert(File.ReadAllText(extra)=="preserve");
    File.Move(extra,Path.Combine(sandbox,"personal.txt"));
    File.WriteAllText(Path.Combine(saved,".atlas-install"),"WildAtlas\r\n");
    File.WriteAllText(Path.Combine(temp,"keep.txt"),"unrelated");
    UpdatePackage.CleanUpdate(target,temp);
    Assert(Directory.Exists(saved));
    File.Move(Path.Combine(temp,"keep.txt"),Path.Combine(sandbox,"keep.txt"));
    UpdatePackage.CleanUpdate(target,temp);
    Assert(!Directory.Exists(temp)&&File.Exists(flag));
    UpdatePackage.VerifyInstalled(target);
    using(var parent=UpdatePackage.UpdateParent())Assert(parent!=null&&parent.Id>0);
    Console.WriteLine("Parent lookup, cleanup and unrelated file protection passed.");
    break;
   }
   Assert(File.GetLastWriteTimeUtc(flag).Year==2020);
  }
  Console.WriteLine("Channels, versions, path and hash checks, swap, rollback and installation marker passed.");
 }
}
