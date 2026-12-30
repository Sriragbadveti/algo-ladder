const $ = (id) => document.getElementById(id);

chrome.storage.local.get(['repo', 'token']).then(({ repo, token }) => {
  if (repo) $('repo').value = repo;
  if (token) $('token').placeholder = 'Saved. Paste a new one to replace it.';
});

$('save').onclick = async () => {
  const repo = $('repo').value.trim();
  const token = $('token').value.trim() || (await chrome.storage.local.get('token')).token;
  const res = await fetch(`https://api.github.com/repos/${repo}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) return ($('status').textContent = `GitHub said ${res.status}. Check the repository name and token.`);
  await chrome.storage.local.set({ repo, token });
  $('token').value = '';
  $('status').textContent = 'Saved. Submit a solution on LeetCode to test the push.';
};
