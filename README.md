# Wild Atlas · 荒野图鉴

Windows x64 · v1.0.1 · 简体中文 / English · [English guide](README.en.md)

**[下载 Windows x64 完整包](https://github.com/jejmx/WildAtlas/releases/download/v1.0.1/WildAtlas-v1.0.1-Windows-x64.zip)** · [版本说明](https://github.com/jejmx/WildAtlas/releases/tag/v1.0.1) · [从 0.90 或 0.91 升级](#upgrade)

荒野图鉴是《猎人：荒野的召唤》的离线桌面工具。它只读解析游戏存档，让你按保护区、物种和性别查看种群，比较不同时间的等级分布，并用照片记录战利品和毛色收藏。

完整解压后双击 `荒野图鉴.exe`。可在欢迎页、顶部菜单或 **设置与数据** 中选择简体中文、English 或跟随系统。部分高级提示和参考资料仍保留中文，个别英文名称可能与游戏显示不同。

[下载源码 ZIP](https://github.com/jejmx/WildAtlas/archive/refs/heads/main.zip) · [浏览源码](src/) · [构建步骤](BUILD.md) · [版本下载](https://github.com/jejmx/WildAtlas/releases) · [反馈问题](https://github.com/jejmx/WildAtlas/issues)

## 使用教程

[安装](#install) · [首次刷新](#save) · [种群与时间轴](#population) · [管理提醒](#alerts) · [收藏与猎获](#collection) · [毛色研究](#research) · [备份与迁移](#backup) · [常见问题](#faq)

<a id="upgrade"></a>
### 从 0.90 或 0.91 升级

1. 在旧版 **设置与数据 → 备份与迁移 → 立即完整备份** 中创建备份，打开备份目录，把整个带时间的文件夹另存一份。从系统托盘退出旧版。
2. 将新版完整解压到新目录。原来直接运行的用户双击新版 `荒野图鉴.exe`。通过开始菜单启动的用户运行新版 `安装或卸载.cmd`，输入 `1` 升级。
3. 使用原来的 Windows 用户和游戏账号。新版沿用 `%LOCALAPPDATA%\WildAtlas`，通常无需导入。先核对收藏、照片及历史快照，再处理旧版程序文件。若记录为空，先检查账号，恢复备份会替换历史。

### 在 1.0.0 及以后版本中检查更新

打开 **设置与数据 → 应用更新 → 检查更新**。安装后在同一页面展开 **本版更新日志** 查看修复内容。首次使用默认只检查正式版，启动时检查和接收 Beta 版本均可单独开启。手动检查会再次显示曾跳过的版本。

检查更新时会连接 GitHub，不上传存档、收藏和照片。确认更新后，程序会下载并校验完整包、备份当前账号、保留旧版并重启。请保持程序目录独立、可写，避免混放其他文件。详见[更新与恢复说明](UPDATES.md)。

<a id="install"></a>
### 1. 选择下载文件并启动

| 你拿到的文件 | 下一步 |
| --- | --- |
| 完整 Windows 运行包，解压后可见 `荒野图鉴.exe` | 按下面的步骤启动 |
| GitHub 的 **Code → Download ZIP** 或 **Source code**，解压后可见 `src` 和 `build.py` | 这是源码。开发者可按 [BUILD.md](BUILD.md) 编译。正常启动还需要配套的 `ridge.jpg` 和 `reference`，源码中未包含这两项 |

1. 在 Windows 10/11 x64 上，将完整包解压到游戏目录以外的可写文件夹，例如 `D:\WildAtlas`。无需使用 Vortex，也无需另装 Python。
2. 打开包含以下文件的目录。移动程序时请复制整个目录，保留所有子文件夹。

   ```text
   荒野图鉴.exe
   WildAtlas.Update.exe
   ridge.jpg
   runtime/
   data/
   reference/
       sources.json
       …其他资料文件
   ```

3. 双击 **荒野图鉴.exe**。如需开始菜单快捷方式，可运行完整包内的 `安装或卸载.cmd`，输入 `1` 安装。程序需要 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)。

<a id="save"></a>
### 2. 选择游戏账号并完成首次刷新

1. 在游戏中进入想查看的保护区，等游戏完成保存。首次使用时可先退出游戏再刷新。
2. 打开图鉴的 **设置与数据**，核对自动识别的账号。有多个账号时点 **切换账号**。未找到存档时点 **选择存档目录**。
3. 在资源管理器中打开 Windows 的“文档”，依次进入 `Avalanche Studios\COTW\Saves`。选择里面包含 `trophy_lodges_adf` 的数字账号文件夹。若文档已同步至 OneDrive，以系统实际的“文档”位置为准。

   ```text
   文档\Avalanche Studios\COTW\Saves\
   └── <数字账号>\             ← 选择这一层
       ├── trophy_lodges_adf
       └── animal_population_…
   ```

4. 点击右上角 **刷新存档**。首页出现保护区和动物数量后，打开 **种群生态仪表盘** 核对地图。第一次刷新会提供后续比较的基准。
5. 后续可开启 **自动刷新**。如需停止后台检查，请从系统托盘退出图鉴。

<a id="population"></a>
### 3. 用一次狩猎看懂种群变化

例如，你想知道育空河谷有多少只雄性灰狼达到钻石评分线，以及狩猎后各等级数量发生了什么变化。

1. **猎前**，刷新后进入 **种群生态仪表盘**，选择 **育空河谷自然保护区 → 灰狼 → 雄性**。没有这张地图时，换成已探索的保护区和当地物种即可。
2. 先保留全部等级和奖牌，查看雄性总量及等级分布。再点 **钻石** 查看达到评分线的个体。点击等级柱可进一步缩小范围，**更多条件** 可筛选毛色等信息。
3. **猎后**，等游戏保存完毕，再点 **刷新存档**。进入 **种群管理**，选择同一保护区、物种和性别，对照狩猎前后的快照。查看各等级数量变化，或在 **种群质量** 中切换平均评分和最高评分。
4. 查看 **替代候选** 时，先确认有至少两份可连续比较的快照。个体消失和新增只能提供线索。回档、种群重置或记录中断都可能使比较停止。

**如何解读结果**　等级分布显示动物难度，部分等级由体重估算。评分牌按未四舍五入的战利品分数与物种评分线判定。即使评分达到钻石线，猎物检定失败也可能让游戏结算降为黄金。可在 **资料管理 → 评分与等级** 核对原始分数和结算记录。

<a id="alerts"></a>
### 管理种群提醒

在 **设置与数据 → 应用内提醒** 选择提醒类型。首次刷新建立基线，之后对比同一游戏构建的连续快照。**种群提醒** 最多保留最近 200 条。

- **全部标为已读** 会保留记录并清除未读数。
- 点击一行右侧的 **删除**，核对时间、地图和物种后确认。**清空提醒** 会一并删除未读提醒，无法撤销。
- 删除仅影响提醒列表。种群历史、关注列表和游戏存档均保留。新出现的符合条件的个体仍会触发提醒。

<a id="collection"></a>
### 4. 把猎物和照片加入收藏

| 你的目标 | 操作 |
| --- | --- |
| 补录已保存的标本 | 进入 **个人动物收藏图鉴 → 存档标本**，找到目标，点 **录入收藏**，核对毛色和评级后保存 |
| 从近期猎获补录 | 打开 **猎获中心**，按地图、物种或性别筛选，找到可补项目后录入。日志仅覆盖能读取到的历史记录 |
| 手动记录收藏进度 | 在 **收藏清单** 按地图筛选物种，勾选对应毛色或青铜、白银、黄金、钻石评级。仅勾选进度的项目不计入个体纪录 |
| 添加照片 | 打开对应个体的详情，核对猎取地图、评分、毛色和获得时间，点 **添加照片** 选择本地图片 |

同一猎物可以同时计入毛色和评级收藏，两处共用详情照片。移除共享照片会影响关联清单。独立手填的旧记录不会自动合并，补录前建议先查重。

在 **猎获中心** 使用 **按日期删除** 前，请先备份并核对日期。可通过 **已删除** 查看移除的记录。这里管理的是图鉴中的记录，不会改写游戏存档。

<a id="research"></a>
### 5. 验证一条毛色预测

1. 在 **研究中心 → 物种总览** 选择物种，点 **找目标 → 建任务**。任务会保留当时的预测和快照时间，建议在猎取之前建立。
2. 猎获后记下游戏显示的实际毛色并截图。等游戏完成保存，刷新图鉴，回到 **研究任务** 查看配对结果。缺少证据时保留待核实状态，避免把预测值当成实测记录。
3. 打开 **毛色研究 → 离线审核库** 查看样本。默认在启动和刷新后自动审核本地样本，也可手动点 **审核本地样本**。审核检查证据及配对关系，预测是否命中不决定样本是否通过。
4. 外部样本默认待审。签名可用于核对来源，无法证明存档内容真实。分享前请检查导出文件，不要发送完整备份。

<a id="backup"></a>
### 6. 更新版本、换电脑及恢复备份

1. 在旧版打开 **设置与数据 → 备份与迁移 → 立即完整备份**。完成后点 **打开备份目录**，另存整份备份文件夹。仅导出收藏 JSON 不能代替完整备份。
2. 从托盘退出旧版，将新版解压到新目录。换电脑时，请同时复制备份，并在新机确认选择了同一游戏账号。
3. 先检查已有数据。确需恢复时，再备份一次当前状态，选择 **从目录恢复**，指定对应的完整备份文件夹并核对摘要。
4. **恢复会替换历史记录，收藏和照片采用合并方式。** 完成后抽查一张照片、一条猎获和一个历史快照。图鉴备份不包含游戏存档。

个人数据默认位于 `%LOCALAPPDATA%\WildAtlas`。卸载程序会保留个人数据。开启 **每日自动备份** 后，保留最近 7 份自动备份，手动备份独立保留。

<a id="faq"></a>
### 7. 常见问题

| 现象 | 处理方法 |
| --- | --- |
| 找不到 EXE | 检查是否下载了源码 ZIP。完整运行包需要先全部解压 |
| 启动时提示选择资料库 | 选择直接包含 `sources.json` 的 `reference` 文件夹。若校验失败，请检查文件是否齐全、版本是否匹配 |
| 刷新时提示存档正在变化 | 等游戏保存结束再刷新，避免同时运行多个图鉴实例 |
| 列表为空或数量与预期不符 | 确认账号和保护区，点 **重置筛选**，再逐项加入物种、性别、等级和奖牌条件 |
| 时间轴没有变化 | 确认游戏已产生新的保存记录，并在保存前后分别留有可比较的快照 |
| 窗口空白 | 检查 WebView2 Runtime 是否已安装，完整退出后重新启动 |

**快捷操作**　按 `Ctrl + K` 查找物种或页面，用方向键选择并按回车打开。`Alt + ← / →` 返回或前进，展开表格后按 `Esc` 收起。

如果问题仍存在，可以从 **设置与数据 → 数据诊断** 导出摘要，在 [Issues](https://github.com/jejmx/WildAtlas/issues/new) 附上应用版本、游戏版本、操作步骤和实际结果。提交前请遮盖账号、姓名、个人路径和照片。

## Wild Atlas for theHunter: Call of the Wild

An offline Windows companion for comparing wildlife populations, reviewing harvests and keeping a trophy photo collection. Choose English or Simplified Chinese in the top menu. The app reads game saves without editing them.

[Source](src/) · [Windows build instructions](BUILD.md) · [Verification and third-party notices](VERIFICATION.md)

The source archive builds the desktop executable. Launching the app also requires ridge.jpg and the reference directory from the matching distribution. Please omit personal paths, account IDs and game saves from public issue reports.

Unofficial community project, independent of Expansive Worlds and Avalanche Studios Group.
