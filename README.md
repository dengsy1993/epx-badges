# epx-badges — EplayerX 徽章包（自托管）

自制的 EplayerX（Emby / Jellyfin 播放器）**徽章 / TagStyler 配置仓库**：把 NardBadges、eacoo 这些现成包整合成可直接导入的 JSON，
并补上它们都没有的**字幕、音轨语言、字幕组、流媒体平台**徽章。

配置格式与 EplayerX 一致：顶层 `{ groups, filters }`，每条 filter 用 `pattern` 正则匹配版本名，命中就显示 `imageURL` 徽章。

> 图片输出的是 **PNG**（3 倍图，裁切自 SVG）。原因：部分播放器的 SVG 渲染器不支持 `<text>`，徽章会变成一个读不出字的深色空框；
> PNG 没有字体依赖，任何播放器都能正常显示。`badges/**/*.svg` 保留作源文件与预览。

![预览](preview.png)

## 两套主题

同一套徽章，两种画风，各自一套完整 JSON：

| 主题 | 说明 | 适合 |
| --- | --- | --- |
| `accent` | 分组配色：语言蓝 / 来源橙 / 格式灰 / 音轨绿 / 字幕组紫 / 平台品牌色 | 想要一眼区分类型 |
| `mono` | 纯灰白描边，平台也不上色 | 想和 NardBadges 的图标混排、更克制 |

## 34 个自制徽章

| 分组 | 徽章 | 命中示例 |
| --- | --- | --- |
| 字幕语言 | 中字 / 简中 / 繁中 / 简繁 / 中英 | `中字`、`简体`、`CHS`、`繁体`、`BIG5`、`简繁中字`、`双语`、`CHS&Eng` |
| 字幕来源 | 内封 / 内嵌 / 无字 | `内封`、`软字幕`、`内嵌`、`硬字幕`、`hardsub`、`burned`、`无字幕` |
| 字幕格式 | ASS / SRT / PGS / VobSub | `ASS`、`SRT`、`PGS`、`VobSub` |
| 音轨语言 | 国配 / 粤语 / 台配 / 英配 / 日配 / 韩配 | `国配`、`国语`、`粤语`、`Cantonese`、`台配`、`英语配音` |
| 字幕组 | CHD / WiKi / FRDS / CMCT / HDSky / MySiLU / QHstudIo / TLF / ADWeb / YDY / KiSHD | `-CHD`、`WiKi`、`-FRDS`、`CMCT`、`HDSky`、`MySiLU`、`QHstudIo`、`-TLF`、`ADWeb`、`-YDY`、`KiSHD` |
| 流媒体平台 | 爱奇艺 / 腾讯 / 优酷 / 芒果 / 哔哩 | `iQIYI`、`爱奇艺`、`腾讯视频`、`Youku`、`芒果TV`、`Bilibili` |

字幕与音轨信息只能从**版本名 / 文件名**读，命名里没写就不会显示。`简繁中字` 这类不会被误判成"繁中"（`(?<!简)` 挡掉了）。

## 目录结构

```
.
├─ build.mjs                      # 生成器：渲染 SVG + 合成两套包
├─ rasterize.ps1                  # SVG → PNG（Edge 截图 + 裁切），线上用的是 PNG
├─ preview.html / preview.png     # 预览
├─ badges/
│   ├─ accent/*.svg、*.png        # 34 个（彩色）
│   └─ mono/*.svg、*.png          # 34 个（灰白）
└─ packs/
    ├─ index.json                 # 生成清单
    ├─ accent/{subtitle,extras,nard-min,nard-full,eacoo-full}.json
    └─ mono/{subtitle,extras,nard-min,nard-full,eacoo-full}.json
```

## 导入哪个？

| 想要的效果 | 导入 |
| --- | --- |
| 日常用，不糊屏 | `packs/<主题>/nard-min.json`（70 条：分辨率/片源/HDR/音轨/声道 + 我的 34 条） |
| 什么信息都要 | `packs/<主题>/nard-full.json`（114 条，再加流媒体/特典/语言） |
| 彩色 eacoo 全套 + 我的徽章 | `packs/<主题>/eacoo-full.json`（119 条） |
| 只要字幕 + 音轨 | `packs/<主题>/subtitle.json`（18 条） |
| 只要我这套 34 条 | `packs/<主题>/extras.json` |

`<主题>` 取 `accent` 或 `mono`。导入地址（`<用户名>` 换成自己的）：

```
https://cdn.jsdelivr.net/gh/<用户名>/epx-badges@main/packs/mono/nard-min.json
```

> 如果播放器的导入是"追加"而不是"覆盖"，先导入 NardBadges/eacoo，再导入 `extras.json` 或 `subtitle.json` 即可叠加。

## 部署到自己的 GitHub

```powershell
cd "路径\epx-badges"
git init && git add . && git commit -m "init: badge packs"
git branch -M main
git remote add origin https://github.com/<用户名>/epx-badges.git
git push -u origin main
```

仓库需 **public**、单文件 **< 20 MB**（本仓库图片都是几 KB 的 PNG / 几百字节的 SVG，没问题）。
上传时 `badges/<主题>/*.png` 必须一起传，JSON 里引用的是 PNG。

**更新后 CDN 还是旧的？** jsdelivr 缓存约 12 小时：

- 手动刷新：`https://purge.jsdelivr.net/gh/<用户名>/epx-badges@main/packs/mono/nard-min.json`
- 或把 `@main` 换成 commit 短 SHA，每次 push 换新地址

**国内 jsdelivr 不稳**：改走 GitHub Pages（仓库 Settings → Pages → main / root），然后

```powershell
$env:GH_USER="<用户名>"
$env:IMAGE_BASE="https://<用户名>.github.io/epx-badges"
node build.mjs
```

再想快就 Cloudflare Pages / R2，注意响应头要带 `Access-Control-Allow-Origin: *`。

## 自定义

```powershell
$env:GH_USER="<用户名>"          # 让 imageURL 指向你的仓库
node build.mjs                  # 两套主题一起重出（SVG + JSON）
node build.mjs --theme mono     # 只重出一套
```

改完 SVG 还要重新光栅化一次（PNG 是线上实际用的图，Windows + Edge 环境）：

```powershell
powershell -ExecutionPolicy Bypass -File .\rasterize.ps1
```

- **加/改徽章**：编辑 `build.mjs` 里的 `SUBS` / `AUDIO` / `GROUPS` / `PLATFORMS`（`text` 是图上文字，`pattern` 是正则，`cat` 决定分组配色），重跑 `build.mjs` 再跑 `rasterize.ps1`。
- **换配色**：改 `THEMES` 里的 `cats` 色值，或整份替换成你要的颜色（改完同样要重出 PNG）。
- **手动加图**：往 `badges/<主题>/` 丢一张 80px 高的 PNG/SVG，再在 `packs/<主题>/*.json` 里加一条 filter（`id` 唯一、`groupId` 指向已有分组）。

## 常见问题

**仓库设成私有还能用吗？** 不能。jsdelivr、GitHub Pages、`raw.githubusercontent.com` 对私有仓库都是 404/403（匿名访问拿不到），
而播放器下载 JSON 和图片时不会带你的 token。想过"只有自己能用"，比较现实的做法：

- 仓库保持 public，但只放徽章这种无敏感信息的东西（本仓库就是）；
- 或者自己起个带鉴权的反代（Cloudflare Worker / Nginx），再把 `IMAGE_BASE` 指向它，播放器那侧填带 token 的地址。

**导入后有的徽章是个黑框、看不清字？** 旧版 SVG 徽章在缺少 SVG 文字渲染能力的播放器上就是这样。本仓库 2.1 起改为 PNG，
重新上传 `badges/**/*.png` 并重新导入 JSON 即可。

**徽章不显示？** 先看版本名里有没有对应关键字（字幕/音轨/字幕组只能从文件名读），再确认 `imageURL` 能直接打开。

## 署名

- 分辨率 / 片源 / HDR / 音轨 / 声道 / 流媒体 / 特典 / 语言 的图案来自 [vowl313/NardBadges](https://github.com/vowl313/NardBadges)，
  彩色版图案来自 [eacoo/EplayerX-TagStyler](https://github.com/eacoo/EplayerX-TagStyler) 与 [6otho/Epx-Badge](https://github.com/6otho/Epx-Badge)。
  本仓库不复制它们的图片，运行时直接引用其 CDN 地址（已统一改写为 jsdelivr）。
- `badges/**` 与 `build.mjs` 为本仓库原创，MIT。
