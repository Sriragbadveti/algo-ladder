import { push } from './github.js';

let queue = Promise.resolve(); // one push at a time, so commits don't collide

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.type !== 'solved' || sender.id !== chrome.runtime.id) return;
  queue = queue.then(async () => {
    try {
      const settings = await chrome.storage.local.get(['token', 'repo']);
      if (!settings.token || !settings.repo) throw new Error('Open the extension settings and save your token');
      await push(settings, msg.solution);
      reply({ ok: true, repo: settings.repo });
    } catch (e) {
      reply({ ok: false, error: e.message });
    }
  });
  return true;
});

chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());
