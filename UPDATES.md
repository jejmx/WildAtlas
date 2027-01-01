# Wild Atlas 1.2.0 · 应用更新 / App updates

从 0.90 或 0.91 升级仍需手动操作。在旧版「设置与数据 → 备份与迁移」执行完整备份，从托盘退出，完整解压到新的独立目录。直接运行新版「荒野图鉴.exe」，或运行「安装或卸载.cmd」输入 1 升级开始菜单版本。使用同一账号，核对历史、照片和收藏。

在「设置与数据 → 应用更新」点「检查更新」。首次使用默认关闭启动检查，只接收正式版。勾选「接收 Beta 版本」会同时检查正式版和 Beta 版。关闭后仅检查正式版。跳过的版本仍可通过手动检查查看。稍后提醒会留到下次启动检查。

检查时优先读取 GitHub Raw 上的公开版本文件，读取或验证失败后自动尝试 GitHub Releases API。手动检查可复用最近 60 秒的结果。未发现新版本时，5 分钟内重启可跳过同一通道的启动检查。API 限额用完后会显示预计恢复时间，等待期间手动检查仍可尝试主通道。

检查仅访问 GitHub 的公开版本信息。不会上传存档、照片或备份。必须点「立即更新」才下载并重启。更新期间请勿关机。请把程序放在独立、可写的目录，保持原始文件完整，避免混放个人文件。

程序校验下载包和文件清单，备份当前账号，再重启。旧程序临时存放在原目录旁的 .wildatlas-update-…\previous 中。新版进入主界面且更新助手正常退出后，程序会核验并自动清理本次更新目录，保留个人数据备份。若新版在进入主界面前退出，会尝试回滚程序。更新不会自动回滚个人数据。断电或文件被占用时，如原目录缺失，可在图鉴完全退出后把 previous 复制到原位置。

# English

To upgrade from 0.90 or 0.91, make a full backup, exit the old app from the tray and extract the entire ZIP into a new dedicated folder. Run 荒野图鉴.exe or enter 1 in 安装或卸载.cmd to upgrade a Start menu installation. Check your collection, photos and history on the same account.

Open Settings & data → App updates → Check for updates. Startup checks and beta releases are off by default. Include beta releases checks both beta and stable releases. Manual checks show skipped releases too. Later postpones the reminder until the next startup check.

Checks use the public version index on GitHub Raw first, then the Releases API if the index is missing or invalid. Manual checks reuse successful results for 60 seconds. After a check finds no update, startup checks on the same channel can be skipped for five minutes. When the API reaches its limit, a countdown shows the estimated reset time. You can still retry the primary source.

Checks contact GitHub without sending saves, photos or backups. Only Update now downloads the package and restarts the app. Keep the app in its own writable folder with no extra files. The updater checks the archive and manifest and backs up the active profile. It temporarily stores the previous app in a sibling .wildatlas-update-…\previous folder. Once the main screen is ready and the updater exits successfully, Wild Atlas verifies and removes that update folder. Profile backups are retained. If the new app exits before the main screen is ready, the updater attempts to restore the old program. Profile changes are not rolled back. If interrupted and the original folder is missing, close the app and copy previous back to that location.
