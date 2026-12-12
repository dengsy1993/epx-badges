// build.mjs — 生成徽章 SVG，并合成两套主题的徽章包
//
// 用法：
//   node build.mjs                 # 两套主题都生成（accent + mono）
//   node build.mjs --theme mono    # 只生成一套
//
// 环境变量：
//   GH_USER=<GitHub 用户名>         徽章图 URL 指向哪个仓库，默认 YOUR_GITHUB_USER
//   IMAGE_BASE=<自定义基址>         默认 https://cdn.jsdelivr.net/gh/<GH_USER>/epx-badges@main
//
// 只依赖 Node 18+ 内置能力（fetch / fs），不需要 npm install。

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const JSD = 'https://cdn.jsdelivr.net/gh/';
const GH_USER = process.env.GH_USER || 'YOUR_GITHUB_USER';
const IMAGE_BASE = (process.env.IMAGE_BASE || JSD + GH_USER + '/epx-badges@main').replace(/\/$/, '');
if (IMAGE_BASE.includes('YOUR_GITHUB_USER')) {
  throw new Error('IMAGE_BASE 还是占位符 YOUR_GITHUB_USER：请设置 GH_USER（如 GH_USER=dengsy1993）或 IMAGE_BASE 后重跑');
}
// 播放器对 SVG <text> 支持不一，默认用 PNG（rasterize.ps1 生成），SVG 只作源文件与预览
const BADGE_EXT = process.env.BADGE_EXT || 'png';

const argv = process.argv.slice(2);
const onlyTheme = argv.includes('--theme') ? argv[argv.indexOf('--theme') + 1] : null;

/* raw.githubusercontent 在国内经常被墙，统一改写到 jsdelivr */
const toJsdelivr = (u) =>
  u
    .replace(/^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/refs\/heads\/([^/]+)\//, JSD + '$1/$2@$3/')
    .replace(/^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\//, JSD + '$1/$2@$3/');

/* ---------------- 主题 ---------------- */
const THEMES = {
  // 分组配色：语言蓝 / 来源橙 / 格式灰 / 音轨绿 / 字幕组紫
  accent: {
    bg: '#0E0E10',
    text: '#F4F4F5',
    strokeOpacity: 0.85,
    cats: {
      lang: '#4FC3F7',
      type: '#FFB74D',
      fmt: '#B0BEC5',
      audio: '#81C784',
      group: '#BA68C8',
    },
  },
  // 贴近 NardBadges 的纯灰白
  mono: {
    bg: '#101012',
    text: '#F2F2F3',
    strokeOpacity: 0.55,
    cats: {
      lang: '#D8D9DC',
      type: '#D8D9DC',
      fmt: '#D8D9DC',
      audio: '#D8D9DC',
      group: '#D8D9DC',
    },
  },
};

const CAT_NAMES = {
  lang: '字幕语言',
  type: '字幕来源',
  fmt: '字幕格式',
  audio: '音轨语言',
  group: '字幕组',
  plat: '流媒体平台',
};

/* ---------------- 徽章定义 ---------------- */
const SUBS = [
  { id: 'sub-zh', cat: 'lang', text: '中字', name: '中字',
    pattern: '(?i)^(?!.*(简繁|简体|繁体)).*?(中字|中文字幕|中文|简繁中字)' },
  { id: 'sub-chs', cat: 'lang', text: '简中', name: '简体中文',
    pattern: '(?i)(简体|简中|简体中文|\\bchs\\b|\\bgb\\b)(?![a-z])' },
  { id: 'sub-cht', cat: 'lang', text: '繁中', name: '繁体中文',
    pattern: '(?i)(?<!简)(繁体|繁中|繁体中文|\\bcht\\b|\\bbig5\\b)(?![a-z])' },
  { id: 'sub-both', cat: 'lang', text: '简繁', name: '简繁双版',
    pattern: '(?i)(简繁|简体[&+／/]?繁体|简繁双语|简繁中字)' },
  { id: 'sub-bi', cat: 'lang', text: '中英', name: '中英双语',
    pattern: '(?i)(中英|英中|双语|多语字幕|\\bchs[&+._-]?eng\\b|\\beng[&+._-]?chs\\b)' },
  { id: 'sub-soft', cat: 'type', text: '内封', name: '内封字幕',
    pattern: '(?i)(内封|软字幕|\\bsoft[._-]?subs?\\b)' },
  { id: 'sub-hard', cat: 'type', text: '内嵌', name: '内嵌硬字幕',
    pattern: '(?i)(内嵌|硬字幕|\\bhard[._-]?subs?\\b|\\bburn(ed)?\\b)' },
  { id: 'sub-none', cat: 'type', text: '无字', name: '无字幕',
    pattern: '(?i)(无字|无字幕|\\bnosub\\b|no[._-]?subs?)' },
  { id: 'sub-ass', cat: 'fmt', text: 'ASS', name: 'ASS/SSA', pattern: '(?i)\\bass\\b|\\bssa\\b' },
  { id: 'sub-srt', cat: 'fmt', text: 'SRT', name: 'SRT', pattern: '(?i)\\bsrt\\b' },
  { id: 'sub-pgs', cat: 'fmt', text: 'PGS', name: 'PGS', pattern: '(?i)\\bpgs\\b|\\bsup\\b' },
  { id: 'sub-vob', cat: 'fmt', text: 'VobSub', name: 'VobSub', pattern: '(?i)\\bvobsub\\b|\\bidx\\b' },
];

const AUDIO = [
  { id: 'au-cn', cat: 'audio', text: '国配', name: '国语配音',
    pattern: '(?i)(国配|国语|普通话|mandarin[._-]?dub|dub[._-]?mandarin)' },
  { id: 'au-yue', cat: 'audio', text: '粤语', name: '粤语',
    pattern: '(?i)(粤语|粤配|cantonese|\\byue\\b)' },
  { id: 'au-tw', cat: 'audio', text: '台配', name: '台湾配音',
    pattern: '(?i)(台配|台湾国语|taiwan(ese)?[._-]?dub)' },
  { id: 'au-en', cat: 'audio', text: '英配', name: '英语配音',
    pattern: '(?i)(英配|英语配音|english[._-]?dub)' },
  { id: 'au-ja', cat: 'audio', text: '日配', name: '日语配音',
    pattern: '(?i)(日配|日语配音|japanese[._-]?dub|\\bjpn\\b(?![a-z]))' },
  { id: 'au-ko', cat: 'audio', text: '韩配', name: '韩语配音',
    pattern: '(?i)(韩配|韩语配音|korean[._-]?dub)' },
];

const GROUPS = [
  { id: 'gp-chd', cat: 'group', text: 'CHD', name: 'CHD', pattern: '(?i)(?<![a-z])chd(bits)?(?![a-z])' },
  { id: 'gp-wiki', cat: 'group', text: 'WiKi', name: 'WiKi', pattern: '(?i)(?<![a-z])wiki(?![a-z])' },
  { id: 'gp-frds', cat: 'group', text: 'FRDS', name: 'FRDS', pattern: '(?i)(?<![a-z])frds(?![a-z])' },
  { id: 'gp-cmct', cat: 'group', text: 'CMCT', name: 'CMCT', pattern: '(?i)(?<![a-z])cmct(?![a-z])' },
  { id: 'gp-hdsky', cat: 'group', text: 'HDSky', name: 'HDSky', pattern: '(?i)(?<![a-z])hdsky(?![a-z])' },
  { id: 'gp-silu', cat: 'group', text: 'MySiLU', name: 'MySiLU', pattern: '(?i)(?<![a-z])my?silu(?![a-z])' },
  { id: 'gp-qh', cat: 'group', text: 'QHstudIo', name: 'QHstudIo', pattern: '(?i)(?<![a-z])qhstud(io)?(?![a-z])' },
  { id: 'gp-tlf', cat: 'group', text: 'TLF', name: 'TLF', pattern: '(?i)(?<![a-z])tlf(?![a-z])' },
  { id: 'gp-adweb', cat: 'group', text: 'ADWeb', name: 'ADWeb', pattern: '(?i)(?<![a-z])adweb(?![a-z])' },
  { id: 'gp-ydy', cat: 'group', text: 'YDY', name: '伊甸园', pattern: '(?i)(?<![a-z])ydy(?![a-z])' },
  { id: 'gp-kishd', cat: 'group', text: 'KiSHD', name: 'KiSHD', pattern: '(?i)(?<![a-z])kishd(?![a-z])' },
];

// 平台：填充品牌色，白字，看起来更像"台标"
const PLATFORMS = [
  { id: 'pf-iqiyi', cat: 'plat', text: '爱奇艺', name: 'iQIYI', color: '#00BE06', pattern: '(?i)(iqi?yi|爱奇艺)' },
  { id: 'pf-tencent', cat: 'plat', text: '腾讯', name: '腾讯视频', color: '#FF7A00', pattern: '(?i)(tencent|腾讯视频|腾讯)' },
  { id: 'pf-youku', cat: 'plat', text: '优酷', name: '优酷', color: '#2E7DFF', pattern: '(?i)(youku|优酷)' },
  { id: 'pf-mango', cat: 'plat', text: '芒果', name: '芒果TV', color: '#FF6D00', pattern: '(?i)(mangotv|mgtv|芒果tv|芒果)' },
  { id: 'pf-bili', cat: 'plat', text: '哔哩', name: 'bilibili', color: '#FB7299', pattern: '(?i)(bilibili|b站|哔哩哔哩|哔哩)' },
];

const ALL = [...SUBS, ...AUDIO, ...GROUPS, ...PLATFORMS];

/* ---------------- 渲染 ---------------- */
const H = 80;
const FONT = 42;
const isLatin = (t) => /^[\x20-\x7E]+$/.test(t);

function badgeWidth(text) {
  let w = 0;
  for (const ch of text) w += /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? FONT * 0.98 : FONT * 0.62;
  return Math.round(Math.min(420, Math.max(104, w + 56)));
}

function svg(badge, theme) {
  const w = badgeWidth(badge.text);
  const size = isLatin(badge.text) ? FONT * 0.86 : FONT;
  const cy = H / 2;
  const t = THEMES[theme];
  // mono 主题下连平台徽章也去色，只保留灰底
  const brand = theme === 'mono' ? null : badge.color;
  const fill = brand || (badge.cat === 'plat' && theme === 'mono' ? '#26262B' : t.bg);
  const stroke = brand || t.cats[badge.cat] || t.cats.lang;
  const head =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + H + '" viewBox="0 0 ' + w + ' ' + H +
    '" role="img" aria-label="' + badge.text + '">';
  const rect =
    '<rect x="1.5" y="1.5" width="' + (w - 3) + '" height="' + (H - 3) + '" rx="16" fill="' + fill +
    '" stroke="' + stroke + '" stroke-width="3" stroke-opacity="' + (brand ? 1 : t.strokeOpacity) + '"/>';
  const text =
    '<text x="' + w / 2 + '" y="' + cy + '" dominant-baseline="central" text-anchor="middle" ' +
    'font-family="Inter, Helvetica Neue, Arial, PingFang SC, Microsoft YaHei, Noto Sans SC, sans-serif" ' +
    'font-size="' + size + '" font-weight="700" letter-spacing="0.5" fill="' + t.text + '">' + badge.text + '</text>';
  return head + rect + text + '</svg>\n';
}

const filterFor = (b, theme) => ({
  id: b.id,
  groupId: 'g-' + b.cat,
  name: b.name,
  pattern: b.pattern,
  imageURL: IMAGE_BASE + '/badges/' + theme + '/' + b.id + '.' + BADGE_EXT,
  tagColor: '#00000000',
  borderColor: '#00000000',
  textColor: '#FFFFFF',
  tagStyle: 'filled and bordered',
  isEnabled: true,
  type: 'filter',
});

function groupsFor(theme, filters) {
  const cats = [];
  for (const f of filters) {
    const cat = f.groupId.replace(/^g-/, '');
    if (!cats.includes(cat)) cats.push(cat);
  }
  return cats.map((cat) => ({
    id: 'g-' + cat,
    name: CAT_NAMES[cat],
    color: cat === 'plat' ? '#8E8E93' : THEMES[theme].cats[cat],
    borderColor: cat === 'plat' ? '#8E8E93' : THEMES[theme].cats[cat],
    isExpanded: true,
  }));
}

/* ---------------- 上游包 ---------------- */
const UPSTREAM = {
  nard: JSD + 'vowl313/NardBadges@main/NardBadges_v3.5.json',
  eacoo: JSD + 'eacoo/EplayerX-TagStyler@main/fusion-tags.json',
};

async function loadPack(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('fetch ' + url + ' -> ' + r.status);
  return await r.json();
}

const pass = (f) => ({ ...f, imageURL: toJsdelivr(f.imageURL) });

const KEEP_MIN = new Set(['gr', 'grl', 'gv', 'ga', 'gc']);
const KEEP_FULL = new Set(['gr', 'grl', 'gv', 'gvc', 'ga', 'gc', 'gs', 'gst', 'gl']);

// 上游包里有分组被删掉的“孤儿”条目（eacoo 的 gst/gq/ge），补回分组而不是丢掉这些徽章
const SYNTH_GROUPS = {
  gst: { name: '版本', color: '#8E8E93' },
  gq: { name: '画质', color: '#8E8E93' },
  ge: { name: '编码', color: '#8E8E93' },
};

function compose(pack, keepSet, theme) {
  const own = keepSet ? pack.filters.filter((f) => keepSet.has(f.groupId)).map(pass) : pack.filters.map(pass);
  const used = new Set(own.map((f) => f.groupId));
  const known = new Set(pack.groups.map((g) => g.id));
  const ownGroups = pack.groups
    .filter((g) => used.has(g.id))
    .concat(
      [...used]
        .filter((id) => !known.has(id))
        .map((id) => {
          const s = SYNTH_GROUPS[id] || { name: id, color: '#8E8E93' };
          return { id, name: s.name, color: s.color, borderColor: s.color, isExpanded: true };
        })
    );
  const mine = ALL.map((b) => filterFor(b, theme));
  return {
    groups: [...ownGroups, ...groupsFor(theme, mine)],
    filters: [...own, ...mine],
  };
}

const nard = await loadPack(UPSTREAM.nard);
const eacoo = await loadPack(UPSTREAM.eacoo);

const themes = onlyTheme ? [onlyTheme] : Object.keys(THEMES);
const built = [];

for (const theme of themes) {
  if (!THEMES[theme]) throw new Error('unknown theme: ' + theme);

  await mkdir(join(ROOT, 'badges', theme), { recursive: true });
  await mkdir(join(ROOT, 'packs', theme), { recursive: true });

  for (const b of ALL) {
    await writeFile(join(ROOT, 'badges', theme, b.id + '.svg'), svg(b, theme), 'utf8');
  }

  // 光栅化清单（rasterize.ps1 用）：一张长图里按顺序竖排全部徽章，再按坐标裁切
  const SCALE = 3;
  const rows = ALL.map((b) => ({ id: b.id, w: badgeWidth(b.text) * SCALE, h: H * SCALE }));
  const totalH = rows.reduce((s, r) => s + r.h, 0);
  const totalW = Math.max(...rows.map((r) => r.w));
  await mkdir(join(ROOT, '_build'), { recursive: true });
  await writeFile(
    join(ROOT, '_build', theme + '.json'),
    JSON.stringify({ theme, scale: SCALE, width: totalW, height: totalH, rows }, null, 1) + '\n',
    'utf8'
  );
  const imgs = rows
    .map((r) => '<img src="../badges/' + theme + '/' + r.id + '.svg" width="' + r.w + '" height="' + r.h + '">')
    .join('');
  await writeFile(
    join(ROOT, '_build', theme + '.html'),
    '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}img{display:block}</style>' + imgs,
    'utf8'
  );

  const subFilters = [...SUBS, ...AUDIO].map((b) => filterFor(b, theme));
  const extraFilters = ALL.map((b) => filterFor(b, theme));

  const outputs = {
    'subtitle.json': { groups: groupsFor(theme, subFilters), filters: subFilters },
    'extras.json': { groups: groupsFor(theme, extraFilters), filters: extraFilters },
    'nard-min.json': compose(nard, KEEP_MIN, theme),
    'nard-full.json': compose(nard, KEEP_FULL, theme),
    'eacoo-full.json': compose(eacoo, null, theme),
  };

  for (const [name, data] of Object.entries(outputs)) {
    await writeFile(join(ROOT, 'packs', theme, name), JSON.stringify(data, null, 2) + '\n', 'utf8');
    built.push({ theme, file: 'packs/' + theme + '/' + name, filters: data.filters.length, groups: data.groups.length });
  }
}

await writeFile(
  join(ROOT, 'packs', 'index.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), ghUser: GH_USER, built }, null, 1) + '\n',
  'utf8'
);

console.log(JSON.stringify(built, null, 1));
