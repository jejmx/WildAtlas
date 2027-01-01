# Wild Atlas for Windows

Wild Atlas reads local saves from *theHunter: Call of the Wild*. You can compare animal populations over time, plan hunts, track individual animals and keep a collection with photos. Game saves are read-only. Wild Atlas updates its own local history when you refresh.

**[Download Wild Atlas v1.2.0 for Windows x64](https://github.com/jejmx/WildAtlas/releases/download/v1.2.0/WildAtlas-v1.2.0-Windows-x64.zip)** · [Release notes](https://github.com/jejmx/WildAtlas/releases/tag/v1.2.0) · [简体中文](README.md)

On Windows 10 or 11 x64, extract the entire archive to a writable folder outside the game directory. Keep all subfolders together. Run **荒野图鉴.exe** and select **English** from the welcome screen or top menu. The app requires [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/). Python is included.

In **Settings & data**, check the selected account. If needed, select the numeric folder containing `trophy_lodges_adf` under `Documents\Avalanche Studios\COTW\Saves`. Refresh after the game finishes saving. Some advanced messages and reference material remain in Chinese. Names derived from reference IDs may differ from the game.

## Upgrade from 0.90 or 0.91

1. In the previous version, open **设置与数据 → 备份与迁移 → 立即完整备份**. Select **打开备份目录** and copy the entire timestamped backup folder somewhere safe.
2. Exit Wild Atlas from the system tray. Keep the old folder until you have checked the new version.
3. Extract the complete Windows ZIP into a new writable folder outside the game directory. Start **荒野图鉴.exe** directly, or run **安装或卸载.cmd** and enter **1** to update an existing Start menu installation. The source ZIP on GitHub does not include the runtime and reference files needed to run Wild Atlas.
4. Choose **English** in the top menu or welcome dialog. **System** follows the Windows display language. The menu also appears in **Settings & data**.
5. Select the same game account. Check a photo, a harvest and a previous snapshot. On the same Windows account, the app normally reuses the existing data in `%LOCALAPPDATA%\WildAtlas`.

If the collection looks empty, confirm the selected game account before restoring anything. A full restore replaces the account's Wild Atlas history and merges collection entries and photos. Back up the current state first and restore only backups you created. Game saves are outside the scope of this backup.

## In-app updates from 1.0.0

Select **Settings & data → App updates → Check for updates**. After installation, expand **Release notes** in the same section. New installations check stable releases only. Startup checks and beta releases are opt-in. Manual checks include skipped versions.

Checking for updates contacts GitHub without uploading your saves or collection. After confirmation, the updater downloads and verifies the package, backs up the active profile, keeps the old program and restarts. Keep the application in a dedicated writable folder. See [update and recovery instructions](UPDATES.md).

## First hunt

Open **Missions** to filter main and side missions by reserve and status. Search by title, objective or ID. Mission details use your local Steam installation and save. Some objectives link to the corresponding population. Check time and equipment requirements separately. Special states may reflect story choices.

**Steam Achievements** reads unlocks and timestamps from the local Steam cache for the save owner. Filter locked achievements, reveal hidden descriptions or check supported objective counters. If the cache is missing, sign in to the matching Steam account, open the game's achievements, wait for Steam to sync and refresh Wild Atlas. No API key is required.

After refreshing, click **Drink zone** in population details to see discovered drinking, feeding and resting zones on the animal’s group route. Copy the map coordinates (X, Z) or use **Discovered drink zones only**. Markers indicate zones, not live animal locations. Each type is checked independently. Undiscovered means no matching record was found. Unverified indicates missing or conflicting data. Some species have no drinking schedule.

Sort all filtered animals by ascending medal, score, weight or level. Under **Difficulty samples** in the harvest log, enter the level observed in game or leave it blank. Full backups include these entries. They do not affect level estimates or medals.

- Open **Population**, pick a reserve and species, then filter by sex, level or medal. Use **Ctrl + K** to search in English or Chinese.
- Refresh before hunting and again after the game has finished saving. **Population trends** and **Tracking** need snapshots at different times for the same reserve and build.
- A disappearance alone does not confirm a harvest or a respawn. Some fur types and levels are estimates. A Diamond score may result in a lower in-game medal.
- In **Harvests**, open a record and select the missing fur or medal goals. Entries linked to the same harvest share photos and details. **Delete by date** affects matching harvest records across all pages. Use **Deleted** to restore them.
- In **Collection**, open a species and choose a fur or medal. You can add a photo, edit notes and export a card. The same animal can count toward more than one goal.

## Manage population alerts

Choose which events to monitor in **Settings & data → In-app alerts**. The first refresh establishes a baseline. Later refreshes compare consecutive snapshots from the same game build. **Alerts** keeps up to 200 entries.

- **Mark all as read** resets the unread count and keeps the entries.
- Select **Delete** on a row and confirm the time, reserve and species. **Clear all alerts** permanently removes all entries, including unread ones.
- Removing alerts preserves population history, your watchlist and game saves. New qualifying animals can still trigger alerts.

## Backups and privacy

Use **Settings & data → Backup and migration → Back up now** for a full backup. A collection JSON export covers only part of your data. Daily backups keep the seven most recent automatic copies. Manual backups are separate.

Keep your profile, photos and backups private. Review exports before sharing. Signed samples can be linked through their public key. A signature cannot verify the authenticity of a game save.

This is an unofficial community tool. Third-party rights remain with their owners. See [notices](VERIFICATION.md) and [report issues](https://github.com/jejmx/WildAtlas/issues).
