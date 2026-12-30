// Passes accepted solutions to the background worker and shows what happened.
function toast(text, ok) {
  const el = document.createElement('div');
  el.textContent = text;
  el.style.cssText = `position:fixed;right:16px;bottom:16px;z-index:99999;padding:12px 16px;border-radius:8px;color:#fff;font:14px system-ui;background:${ok ? '#1f8a4c' : '#b3362f'}`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 6000);
}

window.addEventListener('message', (event) => {
  if (event.source !== window || event.origin !== location.origin || event.data?.source !== 'algoladder') return;
  chrome.runtime.sendMessage({ type: 'solved', solution: event.data.solution }, (reply) => {
    if (reply?.ok) toast(`Pushed to ${reply.repo}`, true);
    else toast(`AlgoLadder push failed: ${reply?.error ?? chrome.runtime.lastError?.message}`, false);
  });
});
