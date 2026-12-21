# Wild Atlas for Windows

Wild Atlas reads local saves from *theHunter: Call of the Wild*. You can compare animal populations over time, plan hunts, track individual animals and keep a collection with photos. Game saves are read-only. Wild Atlas updates its own local history when you refresh.

**English is available in the 0.91 preview.** The public 0.90 build has a Chinese interface. Some advanced messages and reference material remain in Chinese. Names derived from reference IDs may differ from the English text in the game.

## Upgrade from 0.90

1. In 0.90, open **设置与数据 → 备份与迁移 → 立即完整备份**. Select **打开备份目录** and copy the entire timestamped backup folder somewhere safe.
2. Exit Wild Atlas from the system tray. Keep the old folder until you have checked the new version.
3. Extract the complete preview ZIP into a new writable folder outside the game directory. Start **荒野图鉴.exe**. The source ZIP on GitHub does not include the runtime and reference files needed to run Wild Atlas.
4. Choose **English** in the top menu or welcome dialog. **System** follows the Windows display language. The menu also appears in **Settings & data**.
5. Select the same game account. Check a photo, a harvest and a previous snapshot. On the same Windows account, the app normally reuses the existing data in `%LOCALAPPDATA%\WildAtlas`.

If the collection looks empty, confirm the selected game account before restoring anything. A full restore replaces the account's Wild Atlas history and merges collection entries and photos. Back up the current state first and restore only backups you created. Game saves are outside the scope of this backup.

## First hunt

- Open **Population**, pick a reserve and species, then filter by sex, level or medal. Use **Ctrl + K** to search in English or Chinese.
- Refresh before hunting and again after the game has finished saving. **Population trends** and **Tracking** need snapshots at different times for the same reserve and build.
- A disappearance alone does not confirm a harvest or a respawn. Some fur types and levels are estimates. A Diamond score may result in a lower in-game medal.
- In **Harvests**, open a record and select the missing fur or medal goals. Entries linked to the same harvest share photos and details. **Delete by date** affects matching harvest records across all pages. Use **Deleted** to restore them.
- In **Collection**, open a species and choose a fur or medal. You can add a photo, edit notes and export a card. The same animal can count toward more than one goal.

## Backups and privacy

Use **Settings & data → Backup and migration → Back up now** for a full backup. A collection JSON export covers only part of your data. Daily backups keep the seven most recent automatic copies. Manual backups are separate.

Keep your profile, photos and backups private. Review exports before sharing. Signed samples can be linked through their public key. A signature cannot verify the authenticity of a game save.

This is an unofficial local preview. Third-party redistribution permissions are still under review. Please do not redistribute the package. See the [project](https://github.com/jejmx/WildAtlas) for public releases and issue reporting.
