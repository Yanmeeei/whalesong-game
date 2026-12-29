import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';

const read = (file) => readFileSync(file, 'utf8');
const docs = readdirSync('docs', { recursive: true })
    .filter((name) => name.endsWith('.md'))
    .map((name) => join('docs', name));

test('Local documentation links resolve to existing paths', () => {
    for (const file of ['README.md', 'AGENTS.md', ...docs]) {
        for (const [, target] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
            if (/^(?:[a-z]+:|#)/i.test(target)) continue;
            const path = resolve(dirname(file), target.split('#')[0]);
            assert.ok(existsSync(path), file + ' → ' + target);
        }
    }
});

test('Each feature has a unique ID and a README link', () => {
    const index = read('README.md');
    const ids = new Set();
    for (const file of docs.filter((name) =>
        name === 'docs/prototype.md' || name.startsWith('docs/features/'))) {
        const id = read(file).split('\n')[0].match(/\bF\d{3,}\b/)?.[0];
        assert.ok(id && !ids.has(id), file + ' has a missing or duplicate ID');
        ids.add(id);
        assert.ok(index.split('\n').some((line) =>
            line.includes(id) && line.includes('](' + file + ')')), file);
    }
});
