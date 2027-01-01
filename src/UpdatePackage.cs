using System;
using System.IO;
using System.Linq;
using System.Text.RegularExpressions;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Web.Script.Serialization;
using System.IO.Compression;
using System.Net;
using System.Reflection;

[assembly: AssemblyProduct("Wild Atlas")]
[assembly: AssemblyVersion("1.2.0.0")]
[assembly: AssemblyFileVersion("1.2.0.0")]
[assembly: AssemblyInformationalVersion("1.2.0")]

// Shared by the desktop app and the detached Windows updater.
internal static class UpdatePackage {
 internal const string Current="v1.2.0";
 internal const string Exe="荒野图鉴.exe";
 internal const string Helper="WildAtlas.Update.exe";
 const string Api="https://api.github.com/repos/jejmx/WildAtlas/releases?per_page=100";
 const string Releases="https://github.com/jejmx/WildAtlas/releases/download/";
 const int Limit=128*1024*1024;
 internal sealed class Asset {
  public string name {get;set;}
  public string digest {get;set;}
  public string browser_download_url {get;set;}
  public string state {get;set;}
  public long size {get;set;}
 }
 internal sealed class Release {
  public string tag_name {get;set;}
  public string body {get;set;}
  public bool draft {get;set;}
  public bool prerelease {get;set;}
  public Asset[] assets {get;set;}
  public Asset Package;
 }
 static Version Number(string tag){
  if(!Regex.IsMatch(tag??"",@"\Av[0-9]{1,4}\.[0-9]{1,4}(\.[0-9]{1,4})?(-beta)?\z"))return null;
  string[] n=tag.Substring(1).Split('-')[0].Split('.');
  return new Version(int.Parse(n[0]),int.Parse(n[1]),n.Length>2?int.Parse(n[2]):0,tag.EndsWith("-beta")?0:1);
 }
 internal static Release Select(string json,bool beta,string current){
  return Choose(new JavaScriptSerializer().Deserialize<Release[]>(json),beta,current);
 }
 static Asset AssetFor(Release r){
   string name="WildAtlas-"+r.tag_name.Split('-')[0]+"-Windows-x64.zip";
   var a=(r.assets??new Asset[0]).SingleOrDefault(x=>x!=null&&x.name==name);
   if(a==null)return null;
   if(a.state!="uploaded"||a.size<1||a.size>Limit||a.browser_download_url!=Releases+r.tag_name+"/"+name||
      !Regex.IsMatch(a.digest??"",@"\Asha256:[0-9a-f]{64}\z"))throw new InvalidDataException();
   return a;
 }
 static Release Choose(Release[] entries,bool beta,string current){
  // A local preview must be able to upgrade to the public beta of the same version.
  bool preview=current.EndsWith("-preview1",StringComparison.Ordinal);
  var best=Number(preview?current.Substring(0,current.Length-9):current);
  if(best==null)throw new InvalidDataException();
  Release result=null;
  foreach(var r in entries){
   var v=Number(r.tag_name);
   if(v==null||v<best||(v==best&&!preview)||r.draft||(!beta&&(r.prerelease||r.tag_name.EndsWith("-beta"))))continue;
   var a=AssetFor(r);
   if(a==null)continue;
   result=r;r.Package=a;best=v;preview=false;
  }
  return result;
 }
 static void Fetch(string url,Stream output,long max,int timeout=20000){
  ServicePointManager.SecurityProtocol|=SecurityProtocolType.Tls12;
  for(int hop=0;hop<5;hop++){
   var uri=new Uri(url);
   bool allowed=url==Raw||new[]{"github.com","api.github.com","release-assets.githubusercontent.com","objects.githubusercontent.com"}.Contains(uri.Host);
   if(uri.Scheme!="https"||!uri.IsDefaultPort||!allowed)
    throw new InvalidDataException();
   var req=(HttpWebRequest)WebRequest.Create(uri);
   req.UserAgent="WildAtlas/"+Current;
   req.AllowAutoRedirect=false;
   req.Timeout=timeout;req.ReadWriteTimeout=timeout==20000?30000:timeout;
   using(var response=(HttpWebResponse)req.GetResponse()){
    if((int)response.StatusCode>=300&&(int)response.StatusCode<400){
     url=new Uri(uri,response.Headers["Location"]).AbsoluteUri;continue;
    }
    if(response.StatusCode!=HttpStatusCode.OK||response.ContentLength>max)throw new InvalidDataException();
    using(var source=response.GetResponseStream()){
     var buffer=new byte[65536];int n;
     while((n=source.Read(buffer,0,buffer.Length))>0){
      max-=n;if(max<0)throw new InvalidDataException();
      output.Write(buffer,0,n);
     }
    }
    return;
   }
  }
  throw new IOException();
 }
 internal const string Raw="https://raw.githubusercontent.com/jejmx/WildAtlas/main/version.json";
 internal static long Now(){
  return (DateTime.UtcNow.Ticks-621355968000000000L)/TimeSpan.TicksPerSecond;
 }
 internal sealed class FeedError : Exception {
  internal readonly string Code;
  internal readonly long Until;
  internal FeedError(string code,long until=0):base(code){Code=code;Until=until;}
 }
 internal static FeedError HttpError(int status,string remaining,string reset,string retry,long now){
  if(status==429||status==403&&(remaining=="0"||!String.IsNullOrEmpty(retry))){
   long until,delay;
   if(!long.TryParse(reset,out until)||until<=now)until=now+60;
   if(long.TryParse(retry,out delay)&&delay>0&&delay<=86400)
    until=remaining=="0"?Math.Max(until,now+delay):now+delay;
   return new FeedError("limited",Math.Min(until,now+86400));
  }
  return new FeedError(status>=500?"server":status==403?"denied":"invalid");
 }
 internal static string ReadFeed(string url){
  try{
   using(var data=new MemoryStream()){
    Fetch(url,data,2*1024*1024,url==Raw?7000:12000);
    return new System.Text.UTF8Encoding(false,true).GetString(data.ToArray()).TrimStart('\uFEFF');
   }
  }catch(WebException e){
   using(var response=e.Response as HttpWebResponse){
    if(response==null)throw new FeedError(e.Status==WebExceptionStatus.Timeout?"timeout":"offline");
    var h=response.Headers;
    throw HttpError((int)response.StatusCode,h["X-RateLimit-Remaining"],h["X-RateLimit-Reset"],h["Retry-After"],Now());
   }
  }catch(InvalidDataException){throw new FeedError("invalid");}
  catch(System.Text.DecoderFallbackException){throw new FeedError("invalid");}
  catch(IOException){throw new FeedError("offline");}
 }
 internal sealed class FeedClient {
  readonly Func<string,string> read;
  readonly Func<long> clock;
  readonly string cooldown,lastCheck;
  long apiReset,checkedAt;
  string cached;
  internal FeedClient(string store,Func<string,string> reader,Func<long> time){
   read=reader;clock=time;
   if(store==null)return;
   lastCheck=Path.Combine(store,"update-current.txt");
   cooldown=Path.Combine(store,"github-api-reset.txt");
   try{
    long t;
    if(File.Exists(cooldown)&&long.TryParse(File.ReadAllText(cooldown),out t)&&t<=clock()+86400)apiReset=t;
   }catch(IOException){}catch(UnauthorizedAccessException){}
  }
  static Release Parse(string json,bool raw,bool beta,string current){
   try{
    if(String.IsNullOrWhiteSpace(json)||!json.TrimStart().StartsWith("["))throw new FeedError("invalid");
    var entries=new JavaScriptSerializer().Deserialize<Release[]>(json);
    if(entries==null||entries.Length==0||entries.Any(r=>r==null)||!entries.Any(r=>Number(r.tag_name)!=null))throw new FeedError("invalid");
    if(raw){
     // The raw index must contain a complete stable release even for beta clients.
     if(!entries.Any(r=>!r.draft&&!r.prerelease&&Number(r.tag_name)!=null&&!r.tag_name.EndsWith("-beta")))
      throw new FeedError("invalid");
     foreach(var r in entries){
      if(r.draft||Number(r.tag_name)==null||String.IsNullOrWhiteSpace(r.body)||
         r.prerelease!=r.tag_name.EndsWith("-beta")||AssetFor(r)==null)throw new FeedError("invalid");
     }
    }
    return Choose(entries,beta,current);
   }catch(ArgumentException){throw new FeedError("invalid");}
   catch(InvalidOperationException){throw new FeedError("invalid");}
   catch(InvalidDataException){throw new FeedError("invalid");}
   catch(MissingMethodException){throw new FeedError("invalid");}
   catch(FormatException){throw new FeedError("invalid");}
   catch(OverflowException){throw new FeedError("invalid");}
  }
  internal Release Check(bool beta,string current,bool manual){
   // Across restarts cache only a negative result, never an installable URL or digest.
   string key=current+(beta?" beta":" stable");
   if(!manual&&lastCheck!=null)try{
    if(File.Exists(lastCheck)){
     var fields=File.ReadAllLines(lastCheck);
     long when;
     if(fields.Length==2&&fields[0]==key&&long.TryParse(fields[1],out when)&&clock()>=when&&clock()-when<300)return null;
    }
   }catch(IOException){}catch(UnauthorizedAccessException){}
   long age=clock()-checkedAt;
   if(cached!=null&&age>=0&&age<(manual?60:300))return Parse(cached,false,beta,current);
   foreach(var source in new[]{Raw,Api}){
    bool raw=source==Raw;
    if(!raw&&apiReset>clock())throw new FeedError("limited",apiReset);
    try{
     string json=read(source);
     Release selected=Parse(json,raw,beta,current);
     // Keep only public metadata in memory. Always reapply the selected channel.
     cached=json;checkedAt=clock();
     if(lastCheck!=null)try{
      File.WriteAllLines(lastCheck,selected==null?new[]{key,checkedAt.ToString()}:new string[0]);
     }catch(IOException){}catch(UnauthorizedAccessException){}
     return selected;
    }catch(FeedError e){
     if(raw)continue;
     if(e.Code=="limited"){
      apiReset=e.Until;
      if(cooldown!=null)try{File.WriteAllText(cooldown,apiReset.ToString());}
      catch(IOException){}catch(UnauthorizedAccessException){}
     }
     throw;
    }
   }
   throw new FeedError("offline");
  }
 }
 internal static Release Check(bool beta,string current){
  return new FeedClient(null,ReadFeed,Now).Check(beta,current,true);
 }

 internal static string Hash(string path){
  using(var s=File.OpenRead(path))using(var sha=SHA256.Create())
   return BitConverter.ToString(sha.ComputeHash(s)).Replace("-","").ToLowerInvariant();
 }
 static string Relative(string name){
  if(name.Length>220||name.Split('/').Any(p=>p==""||p=="."||p.EndsWith(".")||p.EndsWith(" ")||
     p.IndexOfAny(Path.GetInvalidFileNameChars())>=0||Regex.IsMatch(p,@"^(con|prn|aux|nul|com\d|lpt\d)(\.|$)",RegexOptions.IgnoreCase)))
    throw new InvalidDataException();
  return name.Replace('/','\\');
 }
 // Only the worker that launched the ready application may authorize cleanup.
 // Query its PID before signaling readiness, including for older updaters.
 [System.Runtime.InteropServices.DllImport("ntdll.dll")]
 static extern int NtQueryInformationProcess(IntPtr process,int infoClass,
   [System.Runtime.InteropServices.Out] IntPtr[] info,int size,out int returned);
 internal static System.Diagnostics.Process UpdateParent(){
  var basic=new IntPtr[6]; // PROCESS_BASIC_INFORMATION ends with InheritedFromUniqueProcessId.
  int size=basic.Length*IntPtr.Size,returned;
  using(var self=System.Diagnostics.Process.GetCurrentProcess()){
   if(NtQueryInformationProcess(self.Handle,0,basic,size,out returned)!=0||returned!=size)return null;
   return System.Diagnostics.Process.GetProcessById(basic[5].ToInt32());
  }
 }
 internal static void FinishUpdate(string target,System.Diagnostics.Process worker,string helper){
  using(worker){
   try{
    if(!String.Equals(Path.GetFileName(helper),Helper,StringComparison.OrdinalIgnoreCase)||
       !worker.WaitForExit(60000)||worker.ExitCode!=0)return;
    string work=Path.GetDirectoryName(helper);
    for(int attempt=0;attempt<5;attempt++){
     try{CleanUpdate(target,work);return;}
     catch(IOException){System.Threading.Thread.Sleep(500);}
     catch(UnauthorizedAccessException){System.Threading.Thread.Sleep(500);}
    }
   }catch(Exception){/* Never interrupt startup for optional cleanup. */}
  }
 }
 internal static void CleanUpdate(string target,string work){
  var app=new DirectoryInfo(target.TrimEnd('\\'));
  var staging=new DirectoryInfo(work);
  if(app.Parent==null||staging.Parent==null||
     !String.Equals(app.Parent.FullName,staging.Parent.FullName,StringComparison.OrdinalIgnoreCase)||
     !Regex.IsMatch(staging.Name,@"\A\.wildatlas-update-[0-9a-f]{32}\z")||
     (staging.Attributes&FileAttributes.ReparsePoint)!=0||
     (app.Attributes&FileAttributes.ReparsePoint)!=0)return;
  string old=Path.Combine(work,"previous"),helper=Path.Combine(work,Helper);
  if(staging.GetFileSystemInfos().Length!=2||!Directory.Exists(old)||!File.Exists(helper)||
     ((File.GetAttributes(old)|File.GetAttributes(helper))&FileAttributes.ReparsePoint)!=0)return;
  VerifyInstalled(app.FullName);
  var expected=Verify(old,Hash(Path.Combine(old,"manifest.json")),true);
  string marker=Path.Combine(old,".atlas-install");
  if(File.Exists(marker)&&File.ReadAllText(marker).TrimEnd('\r','\n')!="WildAtlas")return;
  if(Hash(helper)!=Hash(Path.Combine(old,Helper)))return;
  // Never recursively remove the staging root or any newly added files.
  var files=expected.Select(k=>Path.Combine(old,k)).Where(File.Exists).ToArray();
  var folders=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
  foreach(string f in files)
   for(string d=Path.GetDirectoryName(f);d!=old;d=Path.GetDirectoryName(d))folders.Add(d);
  if(files.Any(f=>(File.GetAttributes(f)&FileAttributes.ReadOnly)!=0))return;
  foreach(string path in files)File.Delete(path);
  foreach(string path in folders.OrderByDescending(p=>p.Length))Directory.Delete(path);
  Directory.Delete(old);
  File.Delete(helper);
  Directory.Delete(work);
 }
 internal static void VerifyInstalled(string root){
  Verify(root,Hash(Path.Combine(root,"manifest.json")),true);
 }
 internal static HashSet<string> Verify(string root,string manifestHash,bool installed=false){
  var file=Path.Combine(root,"manifest.json");
  if(Hash(file)!=manifestHash||new FileInfo(file).Length>1024*1024)throw new InvalidDataException();
  var files=new JavaScriptSerializer().Deserialize<Dictionary<string,string>>(File.ReadAllText(file));
  foreach(string key in new[]{Exe,Helper,@"runtime\python.exe","refresh.py",@"data\button.js",@"reference\sources.json","ridge.jpg"})
   if(!files.ContainsKey(key))throw new InvalidDataException();
  var expected=new HashSet<string>(StringComparer.OrdinalIgnoreCase){"manifest.json"};
  if(installed)expected.Add(".atlas-install");
  foreach(var item in files){
   string key=Relative(item.Key.Replace('\\','/'));
   if(!expected.Add(key)||Hash(Path.Combine(root,key))!=item.Value)throw new InvalidDataException();
  }
  CheckTree(root,root,expected);
  return expected;
 }
 static void CheckTree(string root,string folder,HashSet<string> expected){
  if((File.GetAttributes(folder)&FileAttributes.ReparsePoint)!=0)throw new IOException();
  foreach(var p in Directory.EnumerateFileSystemEntries(folder)){
   var flags=File.GetAttributes(p);
   if((flags&FileAttributes.ReparsePoint)!=0)throw new IOException();
   if((flags&FileAttributes.Directory)!=0){
    string prefix=p.Substring(root.Length+1)+"\\";
    if(!expected.Any(k=>k.StartsWith(prefix,StringComparison.OrdinalIgnoreCase)))throw new IOException();
    CheckTree(root,p,expected);
   }
   else if(!expected.Contains(p.Substring(root.Length+1)))throw new InvalidDataException();
  }
 }
 internal static string Extract(string zip,Asset a,string stage){
  if(new FileInfo(zip).Length!=a.size||"sha256:"+Hash(zip)!=a.digest||Directory.Exists(stage))throw new InvalidDataException();
  Directory.CreateDirectory(stage);
  string prefix=Path.GetFileNameWithoutExtension(a.name)+"/";
  long remaining=2L*Limit;
  using(var input=File.OpenRead(zip))using(var archive=new ZipArchive(input,ZipArchiveMode.Read)){
   if(archive.Entries.Count>2048)throw new InvalidDataException();
   foreach(var e in archive.Entries){
    if(!e.FullName.StartsWith(prefix,StringComparison.Ordinal)||e.FullName.Contains("\\")||(remaining-=e.Length)<0)throw new InvalidDataException();
    var dest=Path.Combine(stage,Relative(e.FullName.Substring(prefix.Length)));
    Directory.CreateDirectory(Path.GetDirectoryName(dest));
    using(var s=e.Open())using(var f=new FileStream(dest,FileMode.CreateNew,FileAccess.Write)){
     var buffer=new byte[65536];int n;
     while((n=s.Read(buffer,0,buffer.Length))>0){
      if(f.Length+n>e.Length)throw new InvalidDataException();
      f.Write(buffer,0,n);
     }
     if(f.Length!=e.Length)throw new InvalidDataException();
    }
   }
  }
  var digest=Hash(Path.Combine(stage,"manifest.json"));
  Verify(stage,digest);
  return digest;
 }
 internal static string Download(Asset a,string work){
  string zip=Path.Combine(work,"release.zip");
  using(var stream=new FileStream(zip,FileMode.CreateNew,FileAccess.Write))Fetch(a.browser_download_url,stream,a.size);
  string digest=Extract(zip,a,Path.Combine(work,"next"));
  File.Delete(zip);
  return digest;
 }
}
