# epx-badges — EplayerX 徽章包（自托管）

自制的 EplayerX（Emby / Jellyfin 播放器）**徽章 / TagStyler 配置仓库**：把 NardBadges、eacoo 这些现成包整合成可直接导入的 JSON，
并补上它们都没有的**字幕、音轨语言、字幕组、流媒体平台**徽章。

配置格式与 EplayerX 一致：顶层 `{ groups, filters }`，每条 filter 用 `pattern` 正则匹配版本名，命中就显示 `imageURL` 徽章。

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
├─ preview.html / preview.png     # 预览
├─ badges/
│   ├─ accent/*.svg               # 34 个（彩色）
│   └─ mono/*.svg                 # 34 个（灰白）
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

仓库需 **public**、单文件 **< 20 MB**（本仓库图片全是几百字节的 SVG，没问题）。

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
node build.mjs                  # 两套主题一起重出
node build.mjs --theme mono     # 只重出一套
```

- **加/改徽章**：编辑 `build.mjs` 里的 `SUBS` / `AUDIO` / `GROUPS` / `PLATFORMS`（`text` 是图上文字，`pattern` 是正则，`cat` 决定分组配色），重跑即可。
- **换配色**：改 `THEMES` 里的 `cats` 色值，或整份替换成你要的颜色。
- **手动加图**：往 `badges/<主题>/` 丢一张 80px 高的 PNG/SVG，再在 `packs/<主题>/*.json` 里加一条 filter（`id` 唯一、`groupId` 指向已有分组）。

## 署名

- 分辨率 / 片源 / HDR / 音轨 / 声道 / 流媒体 / 特典 / 语言 的图案来自 [vowl313/NardBadges](https://github.com/vowl313/NardBadges)，
  彩色版图案来自 [eacoo/EplayerX-TagStyler](https://github.com/eacoo/EplayerX-TagStyler) 与 [6otho/Epx-Badge](https://github.com/6otho/Epx-Badge)。
  本仓库不复制它们的图片，运行时直接引用其 CDN 地址（已统一改写为 jsdelivr）。
- `badges/**` 与 `build.mjs` 为本仓库原创，MIT。
