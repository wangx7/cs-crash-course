#!/usr/bin/env node
// Claude Academy 通用原版台词提取 & 本地图文阅读器生成工具
// 功能：
//   1. 从 academy.claude.com 抓取任意课程的官方原版第一人称中文文字记录、讲义、练习与代码（一字不改）
//   2. 同时输出干净 Markdown（local/claude-academy/md/）和可直接打开阅读的静态 HTML 图文站（local/claude-academy/site/）
//   3. 自动检测课程页面中的版权/CC 许可信息，方便区分哪些适合后续公开整理
//
// 用法：
//   node tools/fetch-claude-academy.mjs --list
//   node tools/fetch-claude-academy.mjs ai-capabilities-and-limitations claude-code-in-action
//   node tools/fetch-claude-academy.mjs --preset core
//   node tools/fetch-claude-academy.mjs give-claude-the-right-context --lang en

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const LOCAL_BASE = resolve(ROOT, 'local/claude-academy');
const CACHE_DIR = resolve(LOCAL_BASE, '.cache');
const MD_ROOT = resolve(LOCAL_BASE, 'md');
const SITE_ROOT = resolve(LOCAL_BASE, 'site');
const BASE_URL = 'https://academy.claude.com';

const PRESETS = {
  core: [
    'ai-capabilities-and-limitations',
    'claude-code-101',
    'claude-code-in-action',
    'ai-native-sdlc-playbook',
    'introduction-to-evals',
    'introduction-to-agent-skills',
    'introduction-to-subagents',
    'tool-use-with-the-messages-api',
    'introduction-to-model-context-protocol',
    'model-context-protocol-advanced-topics',
    'building-effective-human-agent-teams',
  ],
};

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function curlText(url, retries = 4) {
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      const out = execFileSync(
        'curl',
        ['-sSL', '--http1.1', '--max-time', '25', url],
        { encoding: 'utf8', maxBuffer: 15 * 1024 * 1024 }
      );
      if (out && out.length > 0) return out;
    } catch (e) {
      lastErr = e;
    }
    sleep(800 * (i + 1));
  }
  throw lastErr || new Error(`Failed to fetch ${url}`);
}

function getSitemap(force = false) {
  mkdirSync(CACHE_DIR, { recursive: true });
  const smPath = resolve(CACHE_DIR, 'sitemap.xml');
  if (!force && existsSync(smPath)) {
    return readFileSync(smPath, 'utf8');
  }
  console.log('Fetching sitemap.xml ...');
  const xml = curlText(`${BASE_URL}/sitemap.xml`);
  writeFileSync(smPath, xml, 'utf8');
  return xml;
}

function parseSitemapCourses(xml) {
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const en = new Map();
  const zh = new Map();
  for (const u of urls) {
    const p = u.replace(BASE_URL, '');
    let m;
    if ((m = p.match(/^\/courses\/([^/]+)(?:\/([^/]+))?$/))) {
      if (!en.has(m[1])) en.set(m[1], []);
      if (m[2]) en.get(m[1]).push(m[2]);
    } else if ((m = p.match(/^\/zh-CN\/courses\/([^/]+)(?:\/([^/]+))?$/))) {
      if (!zh.has(m[1])) zh.set(m[1], []);
      if (m[2]) zh.get(m[1]).push(m[2]);
    }
  }
  return { en, zh };
}

// 轻量 JSX → Markdown 渲染器（保留全部原版台词、代码、练习、提示词）
function renderChildren(ch) {
  if (ch == null || ch === false || ch === true) return '';
  if (Array.isArray(ch)) return ch.map(renderChildren).join('');
  return String(ch);
}

function jsx(type, props = {}) {
  const body = renderChildren(props.children).trim();
  if (typeof type === 'function') return type(props);
  if (type === Symbol.for('Fragment')) return body;
  switch (type) {
    case 'h1': return `\n# ${body}\n`;
    case 'h2': return `\n## ${body}\n`;
    case 'h3': return `\n### ${body}\n`;
    case 'h4': return `\n#### ${body}\n`;
    case 'p': return `\n${body}\n`;
    case 'ul': return `\n${body}\n`;
    case 'ol': return `\n${body}\n`;
    case 'li': return `- ${body.replace(/\n+/g, '\n  ')}\n`;
    case 'strong': case 'b': return `**${body}**`;
    case 'em': case 'i': return `*${body}*`;
    case 'code': {
      if (props.className && /language-/.test(props.className)) {
        const lang = props.className.replace(/.*language-/, '');
        return `\n\`\`\`${lang}\n${body}\n\`\`\`\n`;
      }
      return `\`${body}\``;
    }
    case 'pre': {
      if (body.startsWith('```')) return `\n${body}\n`;
      return `\n\`\`\`\n${body}\n\`\`\`\n`;
    }
    case 'blockquote': return `\n> ${body.replace(/\n/g, '\n> ')}\n`;
    case 'a': return props.href ? `[${body || props.href}](${props.href})` : body;
    case 'hr': return `\n---\n`;
    case 'table': return `\n${body}\n`;
    case 'thead': {
      const rows = body.trim().split('\n').filter(Boolean);
      if (!rows.length) return '';
      const cols = Math.max(1, (rows[0].match(/\|/g) || []).length - 1);
      const sep = '| ' + Array(cols).fill('---').join(' | ') + ' |';
      return `${rows[0]}\n${sep}\n`;
    }
    case 'tbody': return `${body}\n`;
    case 'tr': {
      const cells = Array.isArray(props.children) ? props.children.map(renderChildren) : [renderChildren(props.children)];
      const clean = cells.map(c => c.trim().replace(/\n+/g, ' ')).filter((_, idx) => idx < cells.length);
      return `| ${clean.join(' | ')} |\n`;
    }
    case 'th':
    case 'td': return body.replace(/\n+/g, ' ');
    default: return body;
  }
}

const mdxComponents = {
  h1: 'h1', h2: 'h2', h3: 'h3', h4: 'h4', p: 'p', ul: 'ul', ol: 'ol', li: 'li',
  strong: 'strong', em: 'em', code: 'code', pre: 'pre', blockquote: 'blockquote', a: 'a', hr: 'hr',
  table: 'table', thead: 'thead', tbody: 'tbody', tr: 'tr', th: 'th', td: 'td',
  LessonVideo(p) {
    const parts = [];
    if (p.title) parts.push(`\n## 视频：${p.title}${p.duration ? `（${p.duration}）` : ''}\n`);
    if (p.youtubeId) parts.push(`YouTube: https://www.youtube.com/watch?v=${p.youtubeId}\n`);
    if (p.summary) parts.push(`\n### 视频摘要\n${renderChildren(p.summary).trim()}\n`);
    if (p.transcript) parts.push(`\n### 官方中文文字记录\n${String(p.transcript).trim()}\n`);
    return parts.join('\n');
  },
  ExerciseDeck(p) { return `\n${renderChildren(p.children)}\n`; },
  Exercise(p) {
    const title = p.title ? `\n### 练习：${p.title}\n` : '\n### 练习\n';
    const note = p.note ? `\n> ${String(p.note).trim()}\n` : '';
    return `${title}${note}\n${renderChildren(p.children).trim()}\n`;
  },
  Tabs(p) { return `\n${renderChildren(p.children)}\n`; },
  Tab(p) { return `\n#### ${p.title || p.label || '标签'}\n${renderChildren(p.children).trim()}\n`; },
  Expandable(p) {
    const head = p.title || p.label || '展开详情';
    return `\n#### ${head}\n${renderChildren(p.children).trim()}\n`;
  },
  Callout(p) { return `\n> **${p.title || '提示'}**\n> ${renderChildren(p.children).trim().replace(/\n/g, '\n> ')}\n`; },
  ChatPrompt(p) { return `\n\`\`\`prompt\n${renderChildren(p.children || p.prompt).trim()}\n\`\`\`\n`; },
  ResourceWidget(p) { return p.title ? `\n- 官方资源：${p.title}${p.href || p.url ? ` (${p.href || p.url})` : ''}\n` : ''; },
  TryIn(p) { return p.href ? `\n[在 Claude 中尝试](${p.href})\n` : ''; },
  PromptExampleList(p) {
    if (Array.isArray(p.examples)) {
      return '\n' + p.examples.map(ex => `- ${typeof ex === 'string' ? ex : JSON.stringify(ex)}`).join('\n') + '\n';
    }
    return `\n${renderChildren(p.children)}\n`;
  },
};

function renderMdxBundle(jsCode) {
  let stripped = jsCode.trimStart();
  while (stripped.startsWith('import')) {
    const next = stripped.replace(/^import[^;]+;\s*/, '');
    if (next === stripped) break;
    stripped = next;
  }
  stripped = stripped.replace(/export\s*\{([^}]+)\}\s*;?\s*$/, (_, exports) => {
    const m = exports.match(/(\w+)\s+as\s+default/);
    return `return ${m ? m[1] : 'default'};`;
  });

  const mockUseMDXComponents = () => mdxComponents;
  const mockJsxRuntime = () => ({ jsx, jsxs: jsx, Fragment: Symbol.for('Fragment') });
  const imp = jsCode.match(/^import\{([^}]+)\}/);
  let argNames = ['e', 't'];
  let argVals = [mockUseMDXComponents, mockJsxRuntime];
  if (imp) {
    argNames = [];
    argVals = [];
    for (const part of imp[1].split(',')) {
      const [orig, alias] = part.trim().split(/\s+as\s+/);
      argNames.push(alias || orig);
      if (orig === 'n') argVals.push(mockUseMDXComponents);
      else if (orig === 'r') argVals.push(mockJsxRuntime);
      else argVals.push(() => ({}));
    }
  }
  const fn = new Function(...argNames, stripped);
  const Comp = fn(...argVals);
  const merged = { ...mdxComponents };
  for (const name of (Comp.uses || [])) {
    if (!(name in merged)) {
      merged[name] = (p = {}) => {
        const extra = p.items || p.examples || p.prompts;
        if (Array.isArray(extra)) {
          return '\n' + extra.map(x => `- ${typeof x === 'string' ? x : (x.prompt || x.text || x.title || JSON.stringify(x))}`).join('\n') + '\n';
        }
        return renderChildren(p.children);
      };
    }
  }
  return renderChildren(Comp({ components: merged })).replace(/\n{3,}/g, '\n\n').trim();
}

// ── Markdown → 本地静态 HTML（复刻全站 cc.css 风格，原版台词一字不改） ──
function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function inlineMd(s) {
  let out = escHtml(s);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
  return out;
}

function mdToHtml(mdText) {
  const lines = mdText.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  let secCount = 0;
  const toc = [];

  function flushList(indent) {
    const items = [];
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) {
        let j = i + 1;
        while (j < lines.length && !lines[j].trim()) j++;
        if (j < lines.length && /^(\s*)-\s+/.test(lines[j]) && lines[j].match(/^(\s*)/)[1].length >= indent) {
          i = j; continue;
        }
        break;
      }
      const m = line.match(/^(\s*)-\s+(.*)$/);
      if (!m) break;
      const ind = m[1].length;
      if (ind < indent) break;
      if (ind > indent) {
        if (items.length) items[items.length - 1] += '\n' + flushList(ind);
        else { items.push(inlineMd(m[2])); i++; }
        continue;
      }
      items.push(inlineMd(m[2].trim()));
      i++;
    }
    return `<ul>\n${items.map(x => `<li>${x}</li>`).join('\n')}\n</ul>`;
  }

  while (i < lines.length) {
    const raw = lines[i];
    const t = raw.trim();
    if (!t || t.startsWith('<!--')) { i++; continue; }

    // Fenced code / prompt block
    const fm = t.match(/^```(\w*)$/);
    if (fm) {
      const lang = fm[1] || '';
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      const label = lang === 'prompt' ? '示例提示词' : (lang ? `代码（${lang}）` : '代码块');
      out.push(`<div class="code-box"><div class="code-head"><span>${escHtml(label)}</span><button class="copy-btn" type="button">复制</button></div><pre>${escHtml(codeLines.join('\n'))}</pre></div>`);
      continue;
    }

    // YouTube link line
    const ym = t.match(/^YouTube:\s*(https:\/\/[^\s]+)$/);
    if (ym) {
      out.push(`<p class="yt-link">🎬 <a href="${ym[1]}" target="_blank" rel="noopener">观看原视频（YouTube） ↗</a></p>`);
      i++;
      continue;
    }

    // Heading
    const hm = t.match(/^(#{1,4})\s+(.*)$/);
    if (hm) {
      const lvl = hm[1].length;
      const title = hm[2].replace(/\s*\\?\{#[^}]+\}\s*$/, '').trim();
      i++;
      if (lvl === 1) continue; // already shown in hero / redundant anchor heading
      if (lvl === 2) {
        secCount++;
        const id = `sec-${secCount}`;
        toc.push({ id, title });
        out.push(`<h2 id="${id}">${inlineMd(title)}</h2>`);
      } else if (lvl === 3) {
        out.push(`<h3>${inlineMd(title)}</h3>`);
      } else {
        out.push(`<h4>${inlineMd(title)}</h4>`);
      }
      continue;
    }

    if (t === '---') { out.push('<hr>'); i++; continue; }

    if (t.startsWith('>')) {
      const ql = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        ql.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      out.push(`<blockquote class="quote">${ql.map(inlineMd).join('<br>')}</blockquote>`);
      continue;
    }

    const lm = raw.match(/^(\s*)-\s+/);
    if (lm) { out.push(flushList(lm[1].length)); continue; }

    const pl = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s+|```|>|---|<!--)/.test(lines[i].trim()) && !/^(\s*)-\s+/.test(lines[i]) && !/^YouTube:/.test(lines[i].trim())) {
      pl.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${inlineMd(pl.join(' '))}</p>`);
  }
  return { html: out.join('\n'), toc };
}

function renderLessonHtml({ courseSlug, courseTitle, idx, total, lessonTitle, sourceUrl, mdBody, prevHref, prevTitle, nextHref, nextTitle }) {
  const { html, toc } = mdToHtml(mdBody);
  const tocHtml = toc.map((t, k) => `    <li><a href="#${t.id}">${k + 1} · ${escHtml(t.title)}</a></li>`).join('\n');
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${String(idx).padStart(2, '0')} ${escHtml(lessonTitle)} · ${escHtml(courseTitle)}</title>
<link rel="stylesheet" href="../../../../assets/cc.css">
<style>
main h2{margin-top:42px;scroll-margin-top:72px}
main h2:first-of-type{margin-top:0}
main h3{margin-top:24px}
main ul{padding-left:22px}
main li{margin:6px 0}
.yt-link{padding:10px 14px;background:var(--panel);border:1px solid var(--line);border-radius:10px;font-size:14px}
.code-box{margin:16px 0;border:1px solid var(--line);border-radius:12px;background:var(--panel);overflow:hidden}
.code-head{display:flex;justify-content:space-between;align-items:center;padding:7px 14px;background:var(--bg);border-bottom:1px solid var(--line);font-size:13px;color:var(--muted)}
.copy-btn{font:inherit;font-size:12px;padding:2px 10px;border-radius:6px;border:1px solid var(--line);background:var(--panel);color:var(--muted);cursor:pointer}
.copy-btn:hover{border-color:var(--accent);color:var(--accent)}
.code-box pre{margin:0;padding:14px 16px;font-family:var(--mono);font-size:13.5px;line-height:1.7;white-space:pre-wrap;word-break:break-word;overflow-x:auto}
</style>
</head>
<body data-ep="${idx}" data-store="local-ca-${escHtml(courseSlug)}" data-unit="课">
<div class="topbar">
  <a href="index.html">← ${escHtml(courseTitle)} 目录</a>
  <a href="${sourceUrl}" target="_blank" rel="noopener">查看官方原课 ↗</a>
</div>
<header class="hero">
  <div class="eyebrow">${escHtml(courseTitle)} · 第 ${idx} / ${total} 课</div>
  <h1>${escHtml(lessonTitle)}</h1>
</header>
<div class="layout">
<nav class="toc" aria-label="目录">
  <ol>
${tocHtml || '    <li><a href="#top">正文</a></li>'}
  </ol>
</nav>
<main id="top">
${html}
<div class="btns" style="margin-top:28px"><button class="btn primary" id="mark-read">读完了，打个卡</button></div>
<div class="pager">
  ${prevHref ? `<a href="${prevHref}"><small>← 上一课</small>${escHtml(prevTitle)}</a>` : `<a class="off"><small>← 上一课</small>已是第一课</a>`}
  ${nextHref ? `<a class="next" href="${nextHref}"><small>下一课 →</small>${escHtml(nextTitle)}</a>` : `<a class="next off"><small>下一课 →</small>已是最后一课</a>`}
</div>
</main>
</div>
<script src="../../../../assets/cc.js"></script>
<script>
$$('.code-box .copy-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    const text = btn.closest('.code-box').querySelector('pre').textContent;
    try { await navigator.clipboard.writeText(text); } catch {}
    btn.textContent = '✓ 已复制';
    setTimeout(() => btn.textContent = '复制', 1500);
  });
});
</script>
</body>
</html>
`;
}

function renderCourseIndexHtml(course) {
  const rows = course.lessons.map((l, idx) => `
    <li class="ep" data-ep="${idx + 1}">
      <span class="n">${String(idx + 1).padStart(2, '0')}</span>
      <a class="title" href="${l.htmlFile}"><div class="zh">${escHtml(l.title)}</div><div class="en">${escHtml(l.slug)}</div></a>
      <a class="muted" style="font-size:12px;text-decoration:none" href="${l.url}" target="_blank" rel="noopener">原课 ↗</a>
    </li>`).join('');
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escHtml(course.title)} · 本地原版图文库</title>
<link rel="stylesheet" href="../../../../assets/cc.css">
<style>
.wrap{max-width:900px;margin:0 auto;padding:0 24px 80px}
.eps{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.ep{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:12px;padding:11px 16px;background:var(--panel);border:1px solid var(--line);border-radius:12px}
.ep .n{font-family:var(--mono);font-size:15px;font-weight:700;color:var(--muted);text-align:center}
.ep.read .n{color:var(--ok)}
.ep a.title{color:var(--ink);text-decoration:none}
.ep a.title:hover .zh{color:var(--accent)}
.ep .zh{font-weight:600}
.ep .en{font-size:12.5px;color:var(--muted)}
</style>
</head>
<body>
<div class="topbar" style="max-width:900px">
  <a href="../index.html">← 本地课程库首页</a>
  <a href="${course.url}" target="_blank" rel="noopener">官方课程页 ↗</a>
</div>
<header class="hero" style="max-width:900px">
  <div class="eyebrow">CLAUDE ACADEMY · 本地原版图文库（${escHtml(course.lang)}）</div>
  <h1>${escHtml(course.title)}</h1>
  <p class="lead">共 ${course.lessons.length} 课 · 版权检测：${escHtml(course.license || '未检测到 CC 声明，仅供本地学习阅读')}。</p>
</header>
<div class="wrap">
  <ol class="eps">${rows}</ol>
</div>
<script src="../../../../assets/cc.js"></script>
<script>
const read = new Set(ccStore.get('local-ca-${escHtml(course.slug)}', []));
$$('.ep').forEach(el => {
  if (read.has(+el.dataset.ep)) {
    el.classList.add('read');
    $('.n', el).textContent = '✓';
  }
});
</script>
</body>
</html>
`;
}

function updateLibraryIndex() {
  const manifestPath = resolve(LOCAL_BASE, 'manifest.json');
  const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : { courses: {} };
  const list = Object.values(manifest.courses).sort((a, b) => a.slug.localeCompare(b.slug));
  const cards = list.map(c => `
    <li class="course">
      <div class="ic">📚</div>
      <div>
        <a class="title" href="${c.slug}/index.html">
          <div class="zh">${escHtml(c.title)}</div>
          <div class="sub">${c.lessons.length} 课 · 语言：${escHtml(c.lang)} · 许可：${escHtml(c.license || '仅供本地学习')}</div>
        </a>
        <div class="meta"><a href="${c.url}" target="_blank" rel="noopener">官方原课 ↗</a> · 更新于 ${escHtml(c.updatedAt.slice(0, 10))}</div>
      </div>
    </li>`).join('');

  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Claude Academy · 本地原版图文阅读库</title>
<link rel="stylesheet" href="../../../assets/cc.css">
<style>
.wrap{max-width:900px;margin:0 auto;padding:0 24px 80px}
.courses{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.course{display:grid;grid-template-columns:52px minmax(0,1fr);gap:14px;padding:16px 18px;background:var(--panel);border:1px solid var(--line);border-radius:14px}
.course .ic{font-size:28px;line-height:52px;text-align:center;background:var(--bg);border-radius:12px;height:52px}
.course a.title{color:var(--ink);text-decoration:none}
.course a.title:hover .zh{color:var(--accent)}
.course .zh{font-size:18px;font-weight:700}
.course .sub{font-size:14px;color:var(--muted);margin-top:2px}
.course .meta{margin-top:8px;font-size:13px;color:var(--muted)}
</style>
</head>
<body>
<div class="topbar" style="max-width:900px">
  <a href="../../../index.html">← 公开站点首页</a>
  <a href="https://academy.claude.com/zh-CN/courses" target="_blank" rel="noopener">Claude Academy 官网 ↗</a>
</div>
<header class="hero" style="max-width:900px">
  <div class="eyebrow">LOCAL READING LIBRARY · 私有本地库</div>
  <h1>Claude Academy 本地原版图文库</h1>
  <p class="lead">已提取 ${list.length} 门课程。正文一字不差保留官方原版台词与讲义（存放于 <code>local/</code>，不随仓库公开发布）。</p>
</header>
<div class="wrap">
  <ol class="courses">${cards}</ol>
</div>
</body>
</html>
`;
  mkdirSync(SITE_ROOT, { recursive: true });
  writeFileSync(resolve(SITE_ROOT, 'index.html'), html, 'utf8');
}

function fetchCourse(slug, { lang = 'zh-CN', force = false, sitemapData }) {
  const prefix = lang === 'en' ? '' : `/${lang}`;
  const courseUrl = `${BASE_URL}${prefix}/courses/${slug}`;
  console.log(`\n=== 抓取课程：${slug} (${lang}) ===`);

  // 1. 拉取课程主页获取课程标题、真实课时顺序、版权信息
  const courseHtml = curlText(courseUrl);
  const titleMatch = courseHtml.match(/<title>([^<]+)<\/title>/);
  let courseTitle = titleMatch ? titleMatch[1].replace(/\s*[·|—-]\s*Claude Academy.*$/, '').trim() : slug;
  const ccMatch = courseHtml.match(/CC BY[^<"\n]{0,30}/i);
  const license = ccMatch ? ccMatch[0].trim() : null;

  // 优先使用 sitemap.xml 中的官方课程真实章节顺序（避免课程主页顶部的「精选课程」卡片打乱顺序）
  const smLessons = (lang === 'en' ? sitemapData.en.get(slug) : sitemapData.zh.get(slug)) || [];
  const ordered = [];
  const seen = new Set();
  for (const s of smLessons) {
    if (!seen.has(s)) { seen.add(s); ordered.push(s); }
  }
  const lessonRe = new RegExp(`href="${prefix}/courses/${slug}/([^"/#?]+)"`, 'g');
  let m;
  while ((m = lessonRe.exec(courseHtml))) {
    if (!seen.has(m[1])) { seen.add(m[1]); ordered.push(m[1]); }
  }

  if (ordered.length === 0) {
    console.log(`⚠️ 未找到 ${slug} (${lang}) 的课时，请检查 slug 或尝试 --lang en`);
    return;
  }

  const mdDir = resolve(MD_ROOT, slug);
  const htmlDir = resolve(SITE_ROOT, slug);
  mkdirSync(mdDir, { recursive: true });
  mkdirSync(htmlDir, { recursive: true });

  const lessons = [];
  for (let i = 0; i < ordered.length; i++) {
    const lSlug = ordered[i];
    const pad = String(i + 1).padStart(2, '0');
    const mdPath = resolve(mdDir, `${pad}-${lSlug}.md`);
    const pageUrl = `${courseUrl}/${lSlug}`;
    process.stdout.write(`  [${pad}/${ordered.length}] ${lSlug} ... `);

    let mdBody = '';
    let lessonTitle = lSlug;
    if (!force && existsSync(mdPath)) {
      const existing = readFileSync(mdPath, 'utf8');
      const tm = existing.match(/^#\s+(.+)$/m);
      if (tm) lessonTitle = tm[1].replace(/^第\s*\d+\s*课：/, '').trim();
      mdBody = existing;
      console.log('CACHED');
    } else {
      const html = curlText(pageUrl);
      const ltm = html.match(/<title>([^<]+)<\/title>/);
      if (ltm) lessonTitle = ltm[1].split('·')[0].trim();
      const modRe = new RegExp(`href="(/assets/v1/content/${lang === 'en' ? '(?:en|[^/]+)' : lang}/courses/${slug}/lessons/[^"]+\\.js)"`);
      const modM = html.match(modRe) || html.match(/href="(\/assets\/v1\/content\/[^"]+\/lessons\/[^"]+\.js)"/);
      if (!modM) {
        console.log('SKIP (可能是交互测验页，无静态讲义模块)');
        continue;
      }
      const jsUrl = `${BASE_URL}${modM[1]}`;
      const jsCode = curlText(jsUrl);
      const rendered = renderMdxBundle(jsCode);
      mdBody = `<!-- Source: ${pageUrl} -->\n<!-- Module: ${jsUrl} -->\n\n# ${lessonTitle}\n\n${rendered}\n`;
      writeFileSync(mdPath, mdBody, 'utf8');
      console.log(`OK (${mdBody.length} chars)`);
    }

    lessons.push({
      slug: lSlug,
      title: lessonTitle,
      url: pageUrl,
      mdFile: `${pad}-${lSlug}.md`,
      htmlFile: `${pad}.html`,
      mdBody,
    });
  }

  // 生成每课本地 HTML + 课程目录页
  for (let i = 0; i < lessons.length; i++) {
    const cur = lessons[i];
    const prev = lessons[i - 1];
    const next = lessons[i + 1];
    const html = renderLessonHtml({
      courseSlug: slug,
      courseTitle,
      idx: i + 1,
      total: lessons.length,
      lessonTitle: cur.title,
      sourceUrl: cur.url,
      mdBody: cur.mdBody,
      prevHref: prev ? prev.htmlFile : null,
      prevTitle: prev ? prev.title : null,
      nextHref: next ? next.htmlFile : null,
      nextTitle: next ? next.title : null,
    });
    writeFileSync(resolve(htmlDir, cur.htmlFile), html, 'utf8');
  }

  const meta = {
    slug,
    title: courseTitle,
    lang,
    url: courseUrl,
    license,
    updatedAt: new Date().toISOString(),
    lessons: lessons.map(({ slug, title, url, mdFile, htmlFile }) => ({ slug, title, url, mdFile, htmlFile })),
  };
  writeFileSync(resolve(htmlDir, 'index.html'), renderCourseIndexHtml(meta), 'utf8');

  const manifestPath = resolve(LOCAL_BASE, 'manifest.json');
  const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : { courses: {} };
  manifest.courses[slug] = meta;
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  updateLibraryIndex();

  console.log(`✅ 完成 ${courseTitle}（${lessons.length} 课）`);
  console.log(`   Markdown: ${mdDir}`);
  console.log(`   本地阅读页: ${resolve(htmlDir, 'index.html')}`);
}

// ── CLI 入口 ──
const args = process.argv.slice(2);
const force = args.includes('--force');
const listMode = args.includes('--list');
const langIdx = args.indexOf('--lang');
const lang = langIdx >= 0 ? args[langIdx + 1] : 'zh-CN';
const presetIdx = args.indexOf('--preset');
const preset = presetIdx >= 0 ? args[presetIdx + 1] : null;

const slugs = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--lang' || args[i] === '--preset') { i++; continue; }
  if (args[i].startsWith('--')) continue;
  slugs.push(args[i]);
}
if (preset) {
  if (!PRESETS[preset]) {
    console.error(`未知 preset: ${preset}，可用: ${Object.keys(PRESETS).join(', ')}`);
    process.exit(1);
  }
  slugs.push(...PRESETS[preset]);
}

const xml = getSitemap(force && listMode);
const sitemapData = parseSitemapCourses(xml);

if (listMode || slugs.length === 0) {
  console.log(`Claude Academy 课程清单（共 ${sitemapData.en.size} 门，其中 ${sitemapData.zh.size} 门有中文版）：\n`);
  for (const [slug, enLessons] of [...sitemapData.en.entries()].sort()) {
    const zhLessons = sitemapData.zh.get(slug);
    console.log(`  ${slug.padEnd(46)} EN:${String(enLessons.length).padStart(2)}  ZH:${String(zhLessons ? zhLessons.length : 0).padStart(2)}`);
  }
  console.log('\n示例用法：');
  console.log('  node tools/fetch-claude-academy.mjs ai-capabilities-and-limitations');
  console.log('  node tools/fetch-claude-academy.mjs --preset core');
  process.exit(0);
}

for (const slug of slugs) {
  const autoLang = langIdx >= 0 ? lang : (sitemapData.zh.has(slug) ? 'zh-CN' : 'en');
  fetchCourse(slug, { lang: autoLang, force, sitemapData });
}
console.log(`\n🎉 本地阅读库首页：${resolve(SITE_ROOT, 'index.html')}`);
