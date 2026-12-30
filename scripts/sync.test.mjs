import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { filesFor, push } from '../extension/github.js';

const solution = { slug: 'number-of-islands', id: '200', title: 'Number of Islands', difficulty: 'Medium', content: '<p>grid – ✓</p>', lang: 'java', code: 'class Solution {}', message: 'Time: 1 ms - AlgoLadder' };

test('uses the LeetHub folder layout', () => {
  assert.deepEqual(filesFor(solution).map((f) => f.path), ['0200-number-of-islands/README.md', '0200-number-of-islands/0200-number-of-islands.java']);
});

test('rejects odd input', () => {
  assert.throws(() => filesFor({ ...solution, slug: '../x' }));
  assert.throws(() => filesFor({ ...solution, lang: 'cobol' }));
});

test('creates new files and updates existing ones', async () => {
  const writes = [];
  const fake = async (url, init) => {
    if (init.method === 'PUT') { writes.push(JSON.parse(init.body)); return { ok: true }; }
    return url.endsWith('.java') ? { ok: true, json: async () => ({ sha: 'abc', content: 'b2xk' }) } : { ok: false, status: 404 };
  };
  await push({ token: 't', repo: 'a/b' }, solution, fake);
  assert.equal(writes.length, 2);
  assert.equal(writes[1].sha, 'abc');
  assert.equal(Buffer.from(writes[0].content, 'base64').toString().includes('✓'), true);
});

test('page script reports only accepted submissions', async () => {
  for (const [status, expected, version] of [['Accepted', 1, ''], ['Accepted', 1, 'v2/'], ['Wrong Answer', 0, 'v2/']]) {
    const posted = [];
    const reply = (data) => ({ clone() { return this; }, json: async () => data });
    const window = {
      fetch: async (url) => url.includes('/submit/') ? reply({ submission_id: 7 })
        : url.includes('/check/') ? reply({ state: 'SUCCESS', status_msg: status, status_runtime: '1 ms', status_memory: '40 MB' })
        : reply({ data: { question: { questionFrontendId: '1', title: 'Two Sum', difficulty: 'Easy', content: '' } } }),
      postMessage: (m) => posted.push(m),
    };
    runInNewContext(readFileSync(new URL('../extension/page.js', import.meta.url), 'utf8'), { window, location: { origin: 'https://leetcode.com' }, console, Request: class {} });
    await window.fetch('/problems/two-sum/submit/', { method: 'POST', body: JSON.stringify({ typed_code: 'x', lang: 'java' }) });
    await new Promise((r) => setTimeout(r, 10));
    await window.fetch(`/submissions/detail/7/${version}check/`);
    await new Promise((r) => setTimeout(r, 10));
    // An immediate "accepted" for the card, then the solution to push.
    assert.deepEqual(posted.map((m) => Boolean(m.accepted)), expected ? [true, false] : []);
  }
});

test('every listed topic exists in the problem data', () => {
  const problems = JSON.parse(readFileSync(new URL('../public/problems.json', import.meta.url), 'utf8'));
  const known = new Set(problems.flatMap((p) => p.topics));
  const listed = [...readFileSync(new URL('../src/topics.ts', import.meta.url), 'utf8').split('[')[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.equal(listed.length, 73);
  assert.deepEqual(listed.filter((t) => !known.has(t)), []);
});
