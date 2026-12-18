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
