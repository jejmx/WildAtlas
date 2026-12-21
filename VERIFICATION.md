# Wild Atlas / 荒野图鉴 0.91 Beta

Public source snapshot for manual review of a Windows x64 companion for theHunter: Call of the Wild. See [build instructions](BUILD.md). The UI supports Simplified Chinese and English.

## Review scope

The four C# files and application manifest in src build the desktop executable. The shipped Python, HTML, JavaScript, CSS embedded in HTML, and setup scripts are provided in their runtime form. The installer is optional. This review snapshot uses a standalone build script and does not require access to the development workspace.

The app reads game saves, tracks population changes and maintains local collections. It writes its own application state under %LOCALAPPDATA%\WildAtlas. The optional installer creates a per-user installation and shortcut. Test with disposable profiles and save copies. Research sample exports can contain linkable public keys and observation data. Do not include private backups in reports.

## Review baseline

Windows x64 release archive `WildAtlas-v0.91-Windows-x64.zip` SHA-256

`b603071fa2caaf73376644eaec9a889696618077d4625c12591d4503f0429042`

Desktop executable `荒野图鉴.exe` SHA-256

`00e3032ec4c6e9e3c03e3a644ea0f8259f1736509aac8dbead1ec49f5033a48d`

In PowerShell, run `Get-FileHash .\WildAtlas-v0.91-Windows-x64.zip -Algorithm SHA256` before extracting. Compare the result with the archive hash above. In the extracted folder, run `.\Setup.ps1 -Test -Action Verify` to check files against the included manifest. Independent builds may produce a different executable hash.

## Dependencies and attribution

* Python Software Foundation, CPython 3.13.6 embeddable distribution. Its python313.zip contains the standard library. Runtime license included by the build.
* Microsoft Edge WebView2 SDK 1.0.2903.40. See src/WebView2-LICENSE.txt.
* https://github.com/hakkitoudouble/waypoint — species identifiers, fur and level references. See the NOTICE in src/licenses for data exclusions.
* https://github.com/janstehno/cotw-companion — animal, threshold, distribution and fur references.
* https://github.com/Pure-Winter-hue/apc-pw — save format research.

The reference library, game localization tables, artwork, user data, binaries and release archives are excluded. Third-party rights remain with the respective owners. This snapshot does not grant permission to redistribute game data. OpenAI Codex contributed to implementation, testing and documentation.
