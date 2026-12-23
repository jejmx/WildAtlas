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
[assembly: AssemblyVersion("1.0.1.0")]
[assembly: AssemblyFileVersion("1.0.1.0")]
[assembly: AssemblyInformationalVersion("1.0.1")]

// Shared by the desktop app and the detached Windows updater.
internal static class UpdatePackage {
 internal const string Current="v1.0.1";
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
  // A local preview must be able to upgrade to the public beta of the same version.
  bool preview=current.EndsWith("-preview1",StringComparison.Ordinal);
  var best=Number(preview?current.Substring(0,current.Length-9):current);
  if(best==null)throw new InvalidDataException();
  Release result=null;
  foreach(var r in new JavaScriptSerializer().Deserialize<Release[]>(json)){
   var v=Number(r.tag_name);
   if(v==null||v<best||(v==best&&!preview)||r.draft||(!beta&&(r.prerelease||r.tag_name.EndsWith("-beta"))))continue;
   string name="WildAtlas-"+r.tag_name.Split('-')[0]+"-Windows-x64.zip";
   var a=(r.assets??new Asset[0]).SingleOrDefault(x=>x.name==name);
   if(a==null)continue;
   if(a.state!="uploaded"||a.size<1||a.size>Limit||a.browser_download_url!=Releases+r.tag_name+"/"+name||
      !Regex.IsMatch(a.digest??"",@"\Asha256:[0-9a-f]{64}\z"))throw new InvalidDataException();
   result=r;r.Package=a;best=v;preview=false;
  }
  return result;
 }
 static void Fetch(string url,Stream output,long max){
  ServicePointManager.SecurityProtocol|=SecurityProtocolType.Tls12;
  for(int hop=0;hop<5;hop++){
   var uri=new Uri(url);
   if(uri.Scheme!="https"||!uri.IsDefaultPort||!new[]{"github.com","api.github.com","release-assets.githubusercontent.com","objects.githubusercontent.com"}.Contains(uri.Host))
    throw new InvalidDataException();
   var req=(HttpWebRequest)WebRequest.Create(uri);
   req.UserAgent="WildAtlas/"+Current;
   req.AllowAutoRedirect=false;
   req.Timeout=20000;req.ReadWriteTimeout=30000;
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
 internal static Release Check(bool beta,string current){
  using(var data=new MemoryStream()){
   Fetch(Api,data,2*1024*1024);
   return Select(System.Text.Encoding.UTF8.GetString(data.ToArray()),beta,current);
  }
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
 internal static void VerifyInstalled(string root){
  Verify(root,Hash(Path.Combine(root,"manifest.json")),true);
 }
 internal static void Verify(string root,string manifestHash,bool installed=false){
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
