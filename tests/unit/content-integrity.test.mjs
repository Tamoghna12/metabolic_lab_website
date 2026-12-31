import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(match, 'File must contain YAML frontmatter');
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z_][a-zA-Z0-9_]*):\s*(.+)$/);
    if (kv) {
      fields[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
    }
  }
  return fields;
}

describe('Branding & regression checks', () => {
  it('contains zero BioAI branding regressions across src/ and public/', () => {
    const files = [...walkFiles(path.join(ROOT, 'src')), ...walkFiles(path.join(ROOT, 'public'))]
      .filter(f => /\.(astro|jsx|js|ts|mjs|md|css|svg|txt)$/i.test(f));

    const hits = [];
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      if (/bioai/i.test(content)) {
        hits.push(path.relative(ROOT, file));
      }
    }
    assert.deepEqual(hits, [], `Unexpected BioAI references found in: ${hits.join(', ')}`);
  });

  it('contains zero raw Unicode emojis in src/', () => {
    const rx = /\p{Extended_Pictographic}/u;
    const hits = [];
    for (const file of walkFiles(path.join(ROOT, 'src'))) {
      const content = fs.readFileSync(file, 'utf8');
      if (rx.test(content)) {
        hits.push(path.relative(ROOT, file));
      }
    }
    assert.deepEqual(hits, [], `Unexpected raw emojis found in: ${hits.join(', ')}`);
  });

  it('contains zero bg-primary + text-white dark mode contrast regressions in src/', () => {
    const hits = [];
    for (const file of walkFiles(path.join(ROOT, 'src'))) {
      const content = fs.readFileSync(file, 'utf8');
      if (/bg-primary[^>]*text-white|text-white[^>]*bg-primary/.test(content)) {
        hits.push(path.relative(ROOT, file));
      }
    }
    assert.deepEqual(hits, [], `Low-contrast bg-primary/text-white found in: ${hits.join(', ')}`);
  });
});

describe('Team content integrity', () => {
  const teamDir = path.join(ROOT, 'src/content/team');
  const teamFiles = fs.readdirSync(teamDir).filter(f => f.endsWith('.md')).sort();

  it('includes all 3 authoritative Bioengineering Lab members', () => {
    assert.deepEqual(teamFiles, [
      'dr-ahsan-islam.md',
      'dr-supreeta-vijayakumar.md',
      'tamoghna-das.md',
    ]);
  });

  it('does not contain ephemeral Google avatar URLs or wrong/404 profile links', () => {
    for (const file of teamFiles) {
      const content = fs.readFileSync(path.join(teamDir, file), 'utf8');
      assert.ok(!content.includes('lh3.googleusercontent.com'), `${file} must not hotlink lh3.googleusercontent.com`);
      assert.ok(!content.includes('linkedin.com/in/tamoghna-das'), `${file} must use verified tamoghnadas12 LinkedIn slug`);
      assert.ok(!content.includes('staff/tamoghna-das'), `${file} must not use 404 staff/tamoghna-das URL`);
      assert.ok(!content.includes('linkedin.com/in/ahsan-islam'), `${file} must not include unverified ahsan-islam LinkedIn URL`);
    }
  });
});

describe('Publications content integrity', () => {
  const pubDir = path.join(ROOT, 'src/content/publications');
  const pubFiles = fs.readdirSync(pubDir).filter(f => f.endsWith('.md'));

  it('contains at least 18 verified publications', () => {
    assert.ok(pubFiles.length >= 18, `Expected >= 18 publications, found ${pubFiles.length}`);
  });

  it('gives every publication required metadata and a unique DOI', () => {
    const seenDois = new Set();
    for (const file of pubFiles) {
      const content = fs.readFileSync(path.join(pubDir, file), 'utf8');
      const fm = parseFrontmatter(content);
      assert.ok(fm.title, `${file} missing title`);
      assert.ok(fm.authors, `${file} missing authors`);
      assert.ok(fm.venue, `${file} missing venue`);
      assert.ok(/^\d{4}$/.test(fm.year || ''), `${file} invalid year: ${fm.year}`);
      assert.ok(fm.doi, `${file} missing doi`);
      assert.ok(!seenDois.has(fm.doi), `Duplicate DOI ${fm.doi} in ${file}`);
      seenDois.add(fm.doi);
    }
  });
});
