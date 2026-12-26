# Build and verification on Windows x64

1. Use a fresh checkout, Windows with .NET Framework 4.8 and its x64 csc.exe, Python 3.13 with pip, and the Microsoft Edge WebView2 Runtime for launching. Use PowerShell in the repository root.
2. Download official dependencies. The build checks both SHA-256 values before extraction. Retain the original archives unchanged.

~~~powershell
New-Item -ItemType Directory deps
Invoke-WebRequest https://www.python.org/ftp/python/3.13.6/python-3.13.6-embed-amd64.zip -OutFile deps/python-embed.zip
Invoke-WebRequest https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg -OutFile deps/webview2.zip
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install Pillow==12.3.0
.\.venv\Scripts\python.exe -B -X utf8 build.py
~~~

3. Inspect build/app/荒野图鉴.exe. The script builds the icon, stages the Python runtime and WebView2 assemblies, and invokes the .NET compiler. For another build use a fresh checkout. No game, save data or network connection is required during compilation once dependencies are available.
4. For an optional launch test, copy only ridge.jpg and the reference directory from the reviewed archive beside the rebuilt EXE. Use the folder containing manifest.json as the source. The artwork and data are required for normal startup. The executable can be compiled without them. Keep the original reviewed archive intact.
5. Use a disposable Windows account. Launch the rebuilt app directly. The optional installer expects a release manifest and is not needed to review the build. For release integrity verification use the original extracted folder and run .\Setup.ps1 -Test -Action Verify there. Do not use the original manifest to validate a newly built EXE.

## Update testing for 1.0.1

The build also creates WildAtlas.Update.exe. Keep it next to the desktop executable.
Use a full Windows package containing both executables, reference files and a fresh manifest.
In PowerShell from the repository root, replace the ZIP path with the package being tested.

~~~powershell
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:exe /platform:x64 /codepage:65001 /main:UpdateTests /out:build\UpdateTests.exe /r:System.Web.Extensions.dll /r:System.IO.Compression.dll tests\UpdateTests.cs src\UpdatePackage.cs src\UpdateWorker.cs
& .\build\UpdateTests.exe .\build\WildAtlas-v1.0.1-Windows-x64.zip
~~~

Tests use disposable copies under build. Before publishing, set UpdatePackage.Current to the actual release tag. Keep the release tag format v1.0.1 or v1.1.0-beta, the asset name WildAtlas-v1.0.1-Windows-x64.zip and a matching top-level directory without the .zip suffix. Include only regular files under that directory. Use a SHA-256 manifest with Windows relative paths for every file except manifest.json itself. The updater checks the GitHub asset digest over HTTPS and the extracted files. It does not provide independent publisher signature verification.

## Maintaining the update index

The updater reads version.json on main before querying the Releases API. Keep the last published stable entry until the replacement ZIP is public. The file is a JSON array containing release metadata, the bilingual notes and the exact Windows asset URL, size and SHA-256. The updater accepts only assets from jejmx/WildAtlas. Data in the index has the same trust boundary as the repository.

After verifying a public ZIP, regenerate the index from that exact file. Pass --beta with a second ZIP when a newer beta should stay available. Omit --beta when no active beta is needed. Never put an unpublished build in this index. Check the public asset digest against the generated digest before pushing version.json. Regenerate it after any same-version package replacement.

~~~powershell
python make_version.py .\build\WildAtlas-v1.0.1-Windows-x64.zip
~~~

Run the compiled UpdateTests executable without arguments for offline feed checks. The optional local-index mode reads version.json from disk and downloads its public asset for verification. The online mode checks live sources. Neither test installs the package.
