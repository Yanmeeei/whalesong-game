import { execFileSync } from 'node:child_process';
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
            if (/^[a-z]+:/i.test(target)) continue;
            const [relative, fragment] = target.split('#');
            const path = relative ? resolve(dirname(file), relative) : file;
            const message = file + ' → ' + target;
            assert.ok(existsSync(path), message);
            if (fragment && path.endsWith('.md')) {
                // Plain ATX headings used by the repository, including Chinese.
                const headings = [...read(path).matchAll(/^#{1,6} +(.+)$/gm)];
                const anchors = headings.map(([, title]) => title.trim()
                    .toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-'));
                assert.ok(anchors.includes(decodeURIComponent(fragment)), message);
            }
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

test('Accepted M2 playtests remain reachable and match independent review', () => {
    const milestone = read('docs/milestones/m02.md');
    const accepted = milestone.match(/^状态：已通过本地验收，验收版本 `([a-f0-9]+)`/m)?.[1];
    assert.ok(accepted, 'Missing accepted M2 revision');
    assert.match(read('docs/roadmap.md'), /^\| \[M2 .*已通过本地验收/m);
    const status = read('docs/project_status.md');
    if (/^\[M2 /m.test(status)) {
        assert.ok(status.includes('已通过本地验收，验收版本 `' + accepted + '`'));
    }

    const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
    // Immutable checkpoints in playtest order. Keep narrative wording free to change.
    const revisions = ['2f703b1', '49d83fb', '64ea6ac', 'cfaabca', '16dfdd4'];
    const reports = read('docs/reviews/m2.md').split(/^## Iteration \d+ /m).slice(1);
    assert.equal(reports.length, revisions.length);
    assert.equal(revisions.at(-1), accepted);
    for (const [i, revision] of revisions.entries()) {
        assert.ok(milestone.includes('`' + revision + '`'), 'Missing playtest ' + revision);
        git('merge-base', '--is-ancestor', revision, 'HEAD');
        const entries = [...reports[i].matchAll(/^\| (\S+) \| ([a-f0-9]{7,40}) \|$/gm)];
        const reviewed = new Map(entries.map(([, path, hash]) => [path, hash]));
        const changed = git('diff-tree', '--no-commit-id', '--name-only', '-r', revision)
            .trim().split('\n').filter(path => !path.endsWith('.md'));
        assert.deepEqual([...reviewed.keys()].sort(), changed.sort(), revision);
        const files = git('ls-tree', revision, '--', ...changed).trim().split('\n');
        assert.equal(files.length, changed.length);
        for (const row of files) {
            const [meta, path] = row.split('\t');
            assert.ok(meta.split(' ')[2].startsWith(reviewed.get(path)), revision + ' ' + path);
        }
    }
});
