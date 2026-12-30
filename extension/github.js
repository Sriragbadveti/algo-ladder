const EXTENSIONS = {
  java: 'java', cpp: 'cpp', c: 'c', python: 'py', python3: 'py', javascript: 'js', typescript: 'ts',
  csharp: 'cs', golang: 'go', rust: 'rs', kotlin: 'kt', swift: 'swift', ruby: 'rb', scala: 'scala',
  php: 'php', dart: 'dart', mysql: 'sql', mssql: 'sql', oraclesql: 'sql', postgresql: 'sql',
  pythondata: 'py', bash: 'sh', racket: 'rkt', erlang: 'erl', elixir: 'ex',
};

// Same layout LeetHub used: 0200-number-of-islands/0200-number-of-islands.java
export function filesFor(s) {
  if (!/^[a-z0-9-]+$/.test(s.slug) || !/^\d+$/.test(String(s.id))) throw new Error('Unexpected problem data');
  const ext = EXTENSIONS[s.lang];
  if (!ext) throw new Error(`Unsupported language: ${s.lang}`);
  const name = `${String(s.id).padStart(4, '0')}-${s.slug}`;
  const readme = `<h2><a href="https://leetcode.com/problems/${s.slug}">${s.id}. ${s.title}</a></h2><h3>${s.difficulty}</h3><hr>${s.content}`;
  return [
    { path: `${name}/README.md`, content: readme, message: `Create readme : ${name}` },
    { path: `${name}/${name}.${ext}`, content: s.code, message: s.message },
  ];
}

const toBase64 = (text) => btoa(Array.from(new TextEncoder().encode(text), (b) => String.fromCharCode(b)).join(''));

export async function push({ token, repo }, solution, fetchFn = fetch) {
  for (const file of filesFor(solution)) {
    const url = `https://api.github.com/repos/${repo}/contents/${file.path}`;
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' };
    const existing = await fetchFn(url, { headers, cache: 'no-store' });
    if (!existing.ok && existing.status !== 404) throw new Error(`GitHub ${existing.status}: check the token and repository`);
    const old = existing.ok ? await existing.json() : null;
    const content = toBase64(file.content);
    if (old?.content?.replace(/\n/g, '') === content) continue;
    const res = await fetchFn(url, { method: 'PUT', headers, body: JSON.stringify({ message: file.message, content, sha: old?.sha }) });
    if (res.status === 403) throw new Error('GitHub 403: give your token Contents: Read and write');
    if (!res.ok) throw new Error(`GitHub ${res.status}: could not write ${file.path}`);
  }
}
