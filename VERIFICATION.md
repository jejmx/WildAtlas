# Wild Atlas / 荒野图鉴 0.90 Beta

Public source snapshot for manual review of a Windows x64 companion for theHunter: Call of the Wild. See [build instructions](BUILD.md). The UI is Simplified Chinese.

## Review scope

The four C# files and application manifest in src build the desktop executable. The shipped Python, HTML, JavaScript, CSS embedded in HTML, and setup scripts are provided in their runtime form. The installer is optional. This review snapshot uses a standalone build script and does not require access to the development workspace.

The app reads game saves, tracks population changes and maintains local collections. It writes its own application state under %LOCALAPPDATA%\WildAtlas. The optional installer creates a per-user installation and shortcut. Test with disposable profiles and save copies. Research sample exports can contain linkable public keys and observation data. Do not include private backups in reports.

## Review baseline

Local candidate WildAtlas-v0.90-Windows-x64.zip SHA-256
761a33d7c049b09c253734d443b09668e74e09a02c8ec3d6ab4dd738dfe0d5a3

Desktop executable SHA-256
d853d9c3b74fef11d9e7eb6ef7cf93e7b6d9b24a960fa68f9601d6917a8a5d44

Compare these hashes against the file being reviewed. The server-side file has not been independently verified. A local build matched the shipped scripts and runtime files. The desktop EXE was 75,264 bytes with 48 differing bytes. The build has not been established as byte-reproducible.

## Dependencies and attribution

* Python Software Foundation, CPython 3.13.6 embeddable distribution. Its python313.zip contains the standard library. Runtime license included by the build.
* Microsoft Edge WebView2 SDK 1.0.2903.40. See src/WebView2-LICENSE.txt.
* https://github.com/hakkitoudouble/waypoint — species identifiers, fur and level references. See the NOTICE in src/licenses for data exclusions.
* https://github.com/janstehno/cotw-companion — animal, threshold, distribution and fur references.
* https://github.com/Pure-Winter-hue/apc-pw — save format research.

The reference library, game localization tables, artwork, user data, binaries and release archives are excluded. Third-party rights remain with the respective owners. This snapshot does not grant permission to redistribute game data. OpenAI Codex contributed to implementation, testing and documentation.
