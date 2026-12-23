# Wild Atlas / 荒野图鉴 1.0.1

Public source snapshot for manual review of a Windows x64 companion for theHunter: Call of the Wild. See [build instructions](BUILD.md). The UI supports Simplified Chinese and English.

## Review scope

The C# files and application manifest in src build the desktop application and a separate updater. In-app updates contact GitHub on demand or at startup if enabled. Installation requires confirmation. See [update behavior](UPDATES.md). The shipped Python, HTML, JavaScript, CSS embedded in HTML, and setup scripts are provided in their runtime form. The installer is optional. This review snapshot uses a standalone build script and does not require access to the development workspace.

The app reads game saves, tracks population changes and maintains local collections. It writes its own application state under %LOCALAPPDATA%\WildAtlas. The optional installer creates a per-user installation and shortcut. Test with disposable profiles and save copies. Research sample exports can contain linkable public keys and observation data. Do not include private backups in reports.

## Review baseline

Windows x64 release archive `WildAtlas-v1.0.1-Windows-x64.zip` SHA-256

`309ef0640fcb825b9a1ce360c56ae46587049e2012d89da046a9bd66c23e333e`

Desktop executable `荒野图鉴.exe` SHA-256

`95a8da928017567e3c1fd539791611885e7cdcb02b233fc30a876fbd42318c3c`

Updater WildAtlas.Update.exe SHA-256

2e21ec0c35e9dbc728033036446dc10287b3079402a937c1f5cd25048652fddd

In PowerShell, run `Get-FileHash .\WildAtlas-v1.0.1-Windows-x64.zip -Algorithm SHA256` before extracting. Compare the result with the archive hash above. In the extracted folder, run `.\Setup.ps1 -Test -Action Verify` to check files against the included manifest. Independent builds may produce a different executable hash.

## Dependencies and attribution

* Python Software Foundation, CPython 3.13.6 embeddable distribution. Its python313.zip contains the standard library. Runtime license included by the build.
* Microsoft Edge WebView2 SDK 1.0.2903.40. See src/WebView2-LICENSE.txt.
* https://github.com/hakkitoudouble/waypoint — species identifiers, fur and level references. See the NOTICE in src/licenses for data exclusions.
* https://github.com/janstehno/cotw-companion — animal, threshold, distribution and fur references.
* https://github.com/Pure-Winter-hue/apc-pw — save format research.

The reference library, game localization tables, artwork, user data, binaries and release archives are excluded. Third-party rights remain with the respective owners. This snapshot does not grant permission to redistribute game data. OpenAI Codex contributed to implementation, testing and documentation.
