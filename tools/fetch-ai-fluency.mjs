#!/usr/bin/env node
// 从 Claude Academy 静态内容模块提取《AI Fluency：框架与基础》全部 14 课的中文文字记录与讲义
// 用法：node tools/fetch-ai-fluency.mjs

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(__dirname, '../transcripts/ai-fluency');
const BASE = 'https://academy.claude.com';
const COURSE = '/zh-CN/courses/ai-fluency-framework-foundations';

const LESSONS = [
  [1, 'introduction-to-ai-fluency', 'AI 流畅度简介'],
  [2, 'why-do-we-need-ai-fluency', '为什么我们需要 AI 流畅度？'],
  [3, 'the-4d-framework', '4D 框架'],
  [4, 'generative-ai-fundamentals', '生成式 AI 基础'],
  [5, 'capabilities-limitations', '能力与局限性'],
  [6, 'a-closer-look-at-delegation', '深入了解委派'],
  [7, 'project-planning-and-delegation', '项目规划与委派'],
  [8, 'a-closer-look-at-description', '深入了解描述'],
  [9, 'effective-prompting-techniques', '有效的提示技巧'],
  [10, 'a-closer-look-at-discernment', '深入了解甄别'],
  [11, 'the-description-discernment-loop', '描述—甄别循环'],
  [12, 'a-closer-look-at-diligence', '深入了解尽责'],
  [13, 'conclusion', '总结'],
  [14, 'additional-activities', '额外活动'],
];

function curlText(url) {
  return execFileSync('curl', ['-sSL', '--max-time', '25', url], {
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });
}

// 轻量 JSX → Markdown 渲染器，直接执行编译后的 MDX 模块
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
    case 'code': return `\`${body}\``;
    case 'pre': return `\n\`\`\`\n${body}\n\`\`\`\n`;
    case 'blockquote': return `\n> ${body.replace(/\n/g, '\n> ')}\n`;
    case 'a': return props.href ? `[${body}](${props.href})` : body;
    case 'hr': return `\n---\n`;
    default: return body;
  }
}

const components = {
  h1: 'h1', h2: 'h2', h3: 'h3', h4: 'h4', p: 'p', ul: 'ul', ol: 'ol', li: 'li',
  strong: 'strong', em: 'em', code: 'code', pre: 'pre', blockquote: 'blockquote', a: 'a', hr: 'hr',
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
    const head = [p.title, p.note].filter(Boolean).join(' — ');
    return `\n### 练习：${head}\n${renderChildren(p.children).trim()}\n`;
  },
  Tabs(p) { return `\n${renderChildren(p.children)}\n`; },
  Tab(p) { return `\n#### ${p.title || p.label || 'Tab'}\n${renderChildren(p.children).trim()}\n`; },
  Callout(p) { return `\n> **${p.title || '提示'}**\n> ${renderChildren(p.children).trim().replace(/\n/g, '\n> ')}\n`; },
  ChatPrompt(p) { return `\n> **示例提示词**\n> ${renderChildren(p.children || p.prompt).trim().replace(/\n/g, '\n> ')}\n`; },
  ResourceWidget(p) { return `\n- 资源：${p.title || ''} ${p.href || p.url || ''}\n`; },
  TryIn(p) { return `\n[在 Claude 中尝试](${p.href || ''})\n`; },
  PromptExampleList(p) {
    if (Array.isArray(p.examples)) {
      return '\n' + p.examples.map(ex => `- ${typeof ex === 'string' ? ex : JSON.stringify(ex)}`).join('\n') + '\n';
    }
    return `\n${renderChildren(p.children)}\n`;
  },
};

function renderMdxBundle(jsCode) {
  // 去掉 import 与 export，用注入的 mock 运行模块并返回 default 组件
  const stripped = jsCode
    .replace(/^import[^;]+;\s*/gm, '')
    .replace(/export\s*\{([^}]+)\}\s*;?\s*$/, (_, exports) => {
      const m = exports.match(/(\w+)\s+as\s+default/);
      return `return ${m ? m[1] : 'default'};`;
    });

  const mockUseMDXComponents = () => components;
  const mockJsxRuntime = () => ({ jsx, jsxs: jsx, Fragment: Symbol.for('Fragment') });
  // 匹配顶部 import{n as e,r as t} 中的别名（通常是 e, t）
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
  // 自动为模块声明的 Comp.uses 补齐兜底渲染器，避免解构时漏掉未知组件
  const merged = { ...components };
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

mkdirSync(OUT_DIR, { recursive: true });

const force = process.argv.includes('--force');
for (const [num, slug, title] of LESSONS) {
  const pad = String(num).padStart(2, '0');
  const outPath = resolve(OUT_DIR, `${pad}.md`);
  if (!force && existsSync(outPath)) {
    console.log(`[${pad}/14] ${slug} already exists, skipping`);
    continue;
  }
  const pageUrl = `${BASE}${COURSE}/${slug}`;
  process.stdout.write(`[${pad}/14] Fetching ${slug}... `);
  const html = curlText(pageUrl);
  const m = html.match(/href="(\/assets\/v1\/content\/zh-CN\/courses\/ai-fluency-framework-foundations\/lessons\/[^"]+\.js)"/);
  if (!m) {
    console.log('SKIP (no content module found)');
    continue;
  }
  const jsUrl = `${BASE}${m[1]}`;
  const jsCode = curlText(jsUrl);
  const md = renderMdxBundle(jsCode);
  const out = `<!-- Source: ${pageUrl} -->\n<!-- Module: ${jsUrl} -->\n\n# 第 ${num} 课：${title}\n\n${md}\n`;
  writeFileSync(outPath, out, 'utf8');
  console.log(`OK (${out.length} chars)`);
}
console.log('Done! Saved to', OUT_DIR);
