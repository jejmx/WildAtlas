param([ValidateSet('Install','Remove','Verify','Clean','Ask')]$Action='Ask',[switch]$Test)
$ErrorActionPreference='Stop'
$homeDir=Join-Path $env:LOCALAPPDATA 'Programs\WildAtlas'
$legacy=Join-Path $env:LOCALAPPDATA 'Programs\WildAtlasBeta'
# Keep the existing app location when upgrading an installed beta.
if(!$Test -and !(Test-Path -LiteralPath (Join-Path $homeDir 'app\.atlas-install')) -and (Test-Path -LiteralPath (Join-Path $legacy 'app\.atlas-install'))){$homeDir=$legacy}
$menu=[Environment]::GetFolderPath('Programs')
if($Test){$homeDir=Join-Path $PSScriptRoot 'install-test';$menu=$homeDir}
$link=Join-Path $menu '荒野图鉴.lnk'
$oldLink=Join-Path $menu '荒野图鉴 Beta.lnk'
$target=Join-Path $homeDir 'app'
if($Action -eq 'Ask'){
 $choice=Read-Host '1 安装或升级   2 卸载（保留个人数据）   3 校验文件   4 清理旧版程序   其他键退出 / 1 Install/upgrade   2 Uninstall (keep data)   3 Verify   4 Clean old versions   Other keys exit'
 $Action=switch($choice){'1'{'Install'} '2'{'Remove'} '3'{'Verify'} '4'{'Clean'} default{return}}
}
if(!$Action){return}
if($Action -ne 'Verify' -and !$Test -and (Get-Process -Name '荒野图鉴' -ErrorAction SilentlyContinue)){throw '请先退出荒野图鉴 / Exit Wild Atlas first'}
$items=(Get-Content -LiteralPath (Join-Path $PSScriptRoot 'manifest.json') -Encoding UTF8 -Raw|ConvertFrom-Json).PSObject.Properties
foreach($item in $items){
 if($item.Name -match '\.\.|:|^[/\\]'){throw '目录异常 / Invalid directory'}
 if((Get-FileHash -LiteralPath (Join-Path $PSScriptRoot $item.Name) -Algorithm SHA256).Hash -ne $item.Value){throw ('校验失败 / Verification failed '+$item.Name)}
}
if((Test-Path -LiteralPath $homeDir) -and ((Get-Item -LiteralPath $homeDir).Attributes -band [IO.FileAttributes]::ReparsePoint)){throw '安装根目录不能为目录链接 / Installation root cannot be a directory link'}
if($Action -eq 'Verify'){Write-Output '完整性检查通过 / Verification passed';return}
if([IO.Path]::GetFullPath($target) -eq $PSScriptRoot){throw '请从解压的原始安装包运行此工具 / Run from the extracted distribution'}
if(Test-Path -LiteralPath $target){
 if(!(Test-Path -LiteralPath (Join-Path $target '.atlas-install'))){throw '现有目录不是此工具安装的应用 / Existing directory is not a Wild Atlas installation'}
 if((Get-Item -LiteralPath $target).Attributes -band [IO.FileAttributes]::ReparsePoint){throw '请检查安装目录 / Check the installation folder'}
}
function Clear-AtlasPreviousVersions([string]$KeepPath) {
 if(!(Test-Path -LiteralPath $homeDir)){return}
 $installRoot=Get-Item -LiteralPath $homeDir
 if($installRoot.Attributes -band [IO.FileAttributes]::ReparsePoint){return}
 foreach($dir in (Get-ChildItem -LiteralPath $homeDir -Directory -Filter 'previous-*')){
  if($dir.FullName -eq $KeepPath -or $dir.Parent.FullName -ne $installRoot.FullName -or $dir.Name -notmatch '^previous-[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'){continue}
  if($dir.Attributes -band [IO.FileAttributes]::ReparsePoint){continue}
  try{
   $marker=Join-Path $dir.FullName '.atlas-install'
   $manifestPath=Join-Path $dir.FullName 'manifest.json'
   $allFiles=@()
   $dirs=@($dir)
   $safe=$true
   for($j=0;$j -lt $dirs.Count;$j++){
    foreach($entry in (Get-ChildItem -LiteralPath $dirs[$j].FullName -Force)){
     if($entry.Attributes -band [IO.FileAttributes]::ReparsePoint){$safe=$false;break}
     if($entry.PSIsContainer){$dirs+=$entry}else{$allFiles+=$entry}
    }
    if(!$safe){break}
   }
   if(!$safe -or (Get-Content -LiteralPath $marker -Raw -Encoding UTF8).Trim() -ne 'WildAtlas'){continue}
   $fileList=Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8|ConvertFrom-Json
   if(!$fileList.'荒野图鉴.exe' -or !$fileList.'refresh.py'){continue}
   foreach($file in $allFiles){
    if($file.FullName -in @($marker,$manifestPath)){continue}
    $relative=$file.FullName.Substring($dir.FullName.Length+1).Replace('\','/')
    if(!$fileList.$relative -or (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash -ne $fileList.$relative){$safe=$false;break}
   }
   if(!$safe){Write-Output '保留含自定义文件的历史版本。 / Kept older versions with custom files.';continue}
   foreach($file in $allFiles){Remove-Item -LiteralPath $file.FullName}
   for($j=$dirs.Count-1;$j -ge 0;$j--){[IO.Directory]::Delete($dirs[$j].FullName,$false)}
   Write-Output '已清理旧版程序。 / Old version removed.'
  }catch{Write-Warning '无法完全清理旧版程序，已跳过。 / Could not remove all old files. Skipped.'}
 }
}
if($Action -eq 'Clean'){Clear-AtlasPreviousVersions '';return}
if($Action -eq 'Remove'){
 Clear-AtlasPreviousVersions ''
 if(!(Test-Path -LiteralPath $target)){return}
 $manifest=Get-Content -LiteralPath (Join-Path $target 'manifest.json') -Raw -Encoding UTF8|ConvertFrom-Json
 foreach($entry in $manifest.PSObject.Properties){
  if($entry.Name -match '\.\.|:|^[/\\]'){throw '清单异常 / Invalid manifest'}
  $file=Join-Path $target $entry.Name
  if((Test-Path -LiteralPath $file -PathType Leaf) -and (Get-FileHash -LiteralPath $file).Hash -eq $entry.Value){Remove-Item -LiteralPath $file}
 }
 if(Test-Path -LiteralPath $link){Remove-Item -LiteralPath $link}
 Write-Output '已卸载。保留用户数据、清单和用户修改的文件。 / Uninstalled. User data, manifests and modified files were kept.';return
}
$stage=Join-Path $homeDir ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $stage -Force|Out-Null
foreach($name in @($items.Name)+@('manifest.json')){
 $dst=Join-Path $stage $name
 [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($dst))|Out-Null
 Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination $dst
}
Set-Content -LiteralPath (Join-Path $stage '.atlas-install') -Value 'WildAtlas'
$old=Join-Path $homeDir ('previous-'+[guid]::NewGuid().ToString())
if(Test-Path -LiteralPath $target){[IO.Directory]::Move($target,$old)}
try{[IO.Directory]::Move($stage,$target)}catch{if(Test-Path -LiteralPath $old){[IO.Directory]::Move($old,$target)};throw}
if(!$Test){
 $shell=New-Object -ComObject WScript.Shell
 $shortcut=$shell.CreateShortcut($link)
 $shortcut.TargetPath=Join-Path $target '荒野图鉴.exe'
 $shortcut.WorkingDirectory=$target
 $shortcut.Save()
 if((Test-Path -LiteralPath $oldLink) -and $shell.CreateShortcut($oldLink).TargetPath -eq $shortcut.TargetPath){
  Remove-Item -LiteralPath $oldLink
 }
}
Clear-AtlasPreviousVersions $old
Write-Output ('安装完成 / Installed '+$target)
