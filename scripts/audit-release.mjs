#!/usr/bin/env node
import { existsSync, statSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const ROOT = resolve(new URL('..', import.meta.url).pathname);
const requiredFiles = [
  'SKILL.md',
  'README.md',
  'LICENSE',
  'NOTICE.md',
  'agents/openai.yaml',
  'assets/README.md',
  'assets/poster-square-1080x1080.png',
  'assets/readme-banner-1600x900.png',
  'assets/social-preview-1280x640.png',
  'package.json',
  'references/algorithm-rules.md',
  'references/interpretation-rules.md',
  'references/source-notes.md',
  'docs/source-use-policy.md',
  'docs/github-publish-checklist.md',
  'scripts/meihua-chart.mjs',
  'scripts/validate-fixtures.mjs',
  'scripts/audit-release.mjs',
];

let failed = false;

for (const file of requiredFiles) {
  const abs = resolve(ROOT, file);
  if (!existsSync(abs)) {
    failed = true;
    console.error(`MISSING ${file}`);
    continue;
  }
  const size = statSync(abs).size;
  if (size === 0) {
    failed = true;
    console.error(`EMPTY ${file}`);
  } else {
    console.log(`OK   ${file} ${size} bytes`);
  }
}

const skill = readFileSync(resolve(ROOT, 'SKILL.md'), 'utf8');
for (const token of ['name: meihua-yishu', '体用', '互卦', '变卦', '不得主动混用紫微斗数']) {
  if (!skill.includes(token)) {
    failed = true;
    console.error(`SKILL.md missing key rule: ${token}`);
  }
}

const scanFiles = [
  'SKILL.md',
  'README.md',
  'NOTICE.md',
  'scripts/validate-fixtures.mjs',
  'references/algorithm-rules.md',
  'references/interpretation-rules.md',
  'references/source-notes.md',
  'docs/source-use-policy.md',
  'docs/github-publish-checklist.md',
];
const sensitivePatterns = [
  /api[_-]?key/i,
  /secret/i,
  /password/i,
  /BEGIN .*KEY/,
  /sk-[A-Za-z0-9]/,
  /AIza/,
];
for (const file of scanFiles) {
  const text = readFileSync(resolve(ROOT, file), 'utf8');
  for (const pattern of sensitivePatterns) {
    if (pattern.test(text)) {
      failed = true;
      console.error(`Sensitive scan failed: ${file} matched ${pattern}`);
    }
  }
}

const proc = spawnSync(process.execPath, ['scripts/validate-fixtures.mjs'], {
  cwd: ROOT,
  encoding: 'utf8',
});
if (proc.status !== 0) {
  failed = true;
  console.error(proc.stdout || proc.stderr);
} else {
  process.stdout.write(proc.stdout);
}

if (failed) process.exitCode = 1;
