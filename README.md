# epx-badges · EPlayerX 全量徽章包

![epx-badges 预览](preview.png)

把别人分享的 EPlayerX / TagStyler 徽章配置 `eplayerx.json` 完整搬到自己的 GitHub：配置文件 + 全部 1624 张徽章图片都由本仓库托管。原分享地址不稳定，现在不再依赖原来的临时域名。

## 导入链接

把下面这条地址填进 EPlayerX 的「徽章链接 / TagStyler 配置」里：

```text
https://cdn.jsdelivr.net/gh/dengsy1993/epx-badges@main/eplayerx.json
```

备用地址（内容是同一份 JSON）：

- GitHub Raw：`https://raw.githubusercontent.com/dengsy1993/epx-badges/main/eplayerx.json`
- GitHub Pages：`https://dengsy1993.github.io/epx-badges/eplayerx.json`

## 内容

- 25 个分组、1624 条 filter（徽章）
- 1624 张 SVG 图片，约 7.7 MB，全部在 `images/` 目录
- `eplayerx.json` 里的 `imageURL` 全部指向本仓库的 jsDelivr 地址：`https://cdn.jsdelivr.net/gh/dengsy1993/epx-badges@main/images/<文件名>.svg`
- 没有改动任何 `pattern`、`name`、分组、顺序、颜色与样式；相对原文件只改了 `imageURL`
- 覆盖：分辨率 / 片源 / HDR·Dolby Vision / 视频与音频编码 / 声道 / 位深 / 字幕 / 配音语言 / 制作组，以及厂牌、番号、角色、场景等成人向标签

<details>
<summary>全部 25 个分组（点击展开）</summary>

| 分组 | 数量 |
| --- | ---: |
| Resolution | 5 |
| Source | 11 |
| Video Tech | 9 |
| Video Codec | 4 |
| Audio Tech | 12 |
| Dolby Vision Profile | 3 |
| Bit Depth | 3 |
| Audio Channels | 5 |
| 字幕 Subtitle | 10 |
| 配音 Audio Language | 7 |
| 其他 Misc | 9 |
| 制作组 Release Group | 389 |
| 厂牌 Studio | 506 |
| 番号 Code | 431 |
| 无码 Uncensored | 27 |
| 破解 Cracked | 1 |
| AI去码 AI Decensored | 1 |
| 中文字幕 CN Sub | 6 |
| 独占·特典 Exclusive | 12 |
| 行为 Act | 35 |
| 角色 Role | 30 |
| 体型 Body | 18 |
| 场景 Scene | 17 |
| 国产 Studio | 22 |
| 欧美 Western | 51 |

</details>

## 目录结构

```text
.
├─ eplayerx.json    # 直接导入的完整配置（1624 条）
├─ images/          # 1624 张 SVG 徽章（文件名与原配置一一对应）
├─ index.html       # 在线预览页（GitHub Pages 首页，可搜索）
├─ preview.png      # README 预览图
└─ README.md
```

## 更新与缓存

- `@main` 的 jsDelivr 地址带缓存，更新后若仍是旧内容，可以访问
  `https://purge.jsdelivr.net/gh/dengsy1993/epx-badges@main/eplayerx.json` 刷新，或把 `@main` 换成具体 commit SHA。
- `index.html`（GitHub Pages）可以直接浏览、搜索全部徽章。
- 如果某个入口在你的网络下打不开，换另一个入口试试（jsDelivr / GitHub Raw / GitHub Pages 三选一）。

## 来源与说明

- 配置和徽章图片来自别人分享的 `eplayerx.json`，本仓库仅作镜像备份，方便稳定访问；版权归原作者所有。
- 仓库的 `main` 分支现在只保留这套全量包。原先自制的 accent / mono 两套包（v2.1）仍在 git 历史里，并打在 `legacy-v2.1` 标签上，需要时可在 `https://github.com/dengsy1993/epx-badges/tree/legacy-v2.1` 查看。
- 内容包含成人向标签（18+），请仅用于个人合规用途。
