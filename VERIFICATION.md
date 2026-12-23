# Wild Atlas / 荒野图鉴 1.0.0

Public source snapshot for manual review of a Windows x64 companion for theHunter: Call of the Wild. See [build instructions](BUILD.md). The UI supports Simplified Chinese and English.

## Review scope

The C# files and application manifest in src build the desktop application and a separate updater. In-app updates contact GitHub on demand or at startup if enabled. Installation requires confirmation. See [update behavior](UPDATES.md). The shipped Python, HTML, JavaScript, CSS embedded in HTML, and setup scripts are provided in their runtime form. The installer is optional. This review snapshot uses a standalone build script and does not require access to the development workspace.

The app reads game saves, tracks population changes and maintains local collections. It writes its own application state under %LOCALAPPDATA%\WildAtlas. The optional installer creates a per-user installation and shortcut. Test with disposable profiles and save copies. Research sample exports can contain linkable public keys and observation data. Do not include private backups in reports.

## Review baseline

Windows x64 release archive `WildAtlas-v1.0.0-Windows-x64.zip` SHA-256

`e6f08679a0035caebf0ec72ffd103a587669fed572c042d9819791300c9cc955`

Desktop executable `荒野图鉴.exe` SHA-256

`c06fdfba46f0d204db22917ea5aa2bf636c73a2a79821bb7f211665e6ad31123`

Updater WildAtlas.Update.exe SHA-256

e7fc4cad830e508552db529e5eb942f1f98677b3a8bc6e602de6d8c79efc50b8

In PowerShell, run `Get-FileHash .\WildAtlas-v1.0.0-Windows-x64.zip -Algorithm SHA256` before extracting. Compare the result with the archive hash above. In the extracted folder, run `.\Setup.ps1 -Test -Action Verify` to check files against the included manifest. Independent builds may produce a different executable hash.

## Dependencies and attribution

* Python Software Foundation, CPython 3.13.6 embeddable distribution. Its python313.zip contains the standard library. Runtime license included by the build.
* Microsoft Edge WebView2 SDK 1.0.2903.40. See src/WebView2-LICENSE.txt.
* https://github.com/hakkitoudouble/waypoint — species identifiers, fur and level references. See the NOTICE in src/licenses for data exclusions.
* https://github.com/janstehno/cotw-companion — animal, threshold, distribution and fur references.
* https://github.com/Pure-Winter-hue/apc-pw — save format research.

The reference library, game localization tables, artwork, user data, binaries and release archives are excluded. Third-party rights remain with the respective owners. This snapshot does not grant permission to redistribute game data. OpenAI Codex contributed to implementation, testing and documentation.
