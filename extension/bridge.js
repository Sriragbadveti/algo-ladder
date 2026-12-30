// Passes accepted solutions to the background worker and shows what happened.
function toast(text) {
  const el = document.createElement('div');
  el.textContent = text;
  el.style.cssText = `position:fixed;right:16px;bottom:16px;z-index:99999;padding:12px 16px;border-radius:8px;color:#fff;font:14px system-ui;background:#b3362f`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 6000);
}

// A 2-second card for a successful push. Shadow DOM keeps LeetCode's styles out.
function celebrate(repo) {
  document.getElementById('algoladder-card')?.remove();
  const host = document.createElement('div');
  host.id = 'algoladder-card';
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;pointer-events:none';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    .card { position:relative; width:300px; padding:32px 24px 26px; border-radius:18px; background:#fff; color:#171717; text-align:center; overflow:hidden;
      font:14px/1.5 system-ui, sans-serif; border:1px solid #e8e8e8; box-shadow:0 24px 60px -20px rgba(0,0,0,.35); pointer-events:auto;
      animation:life 2s cubic-bezier(.22,1,.36,1) forwards; }
    @keyframes life { 0% { opacity:0; transform:translateY(16px) scale(.96) } 15%, 88% { opacity:1; transform:none } 100% { opacity:0; transform:translateY(-8px) } }
    .sky { height:84px; position:relative; }
    svg { position:absolute; left:50%; top:10px; margin-left:-24px; animation:launch 2s cubic-bezier(.6,0,.3,1) forwards; }
    @keyframes launch { 0% { transform:translateY(30px) } 30%, 55% { transform:translateY(0) } 100% { transform:translateY(-120px) } }
    .flame { transform-origin:24px 46px; animation:flicker .18s ease-in-out infinite alternate; }
    @keyframes flicker { to { transform:scaleY(1.45) } }
    h2 { margin:8px 0 2px; font-size:18px; font-weight:600; } p { margin:0; color:#737373; font-size:13px; }
    button { position:absolute; top:8px; right:10px; border:0; background:none; color:#999; font-size:20px; line-height:1; cursor:pointer; padding:4px; }
    button:hover { color:#171717; }
    @media (prefers-reduced-motion:reduce) { .card, svg, .flame { animation:none } }
  </style>
  <div class="card" role="status">
    <button aria-label="Close">×</button>
    <div class="sky"><svg width="48" height="68" viewBox="0 0 48 68" fill="none" aria-hidden="true">
      <path class="flame" d="M18 46c0 8 3 13 6 18 3-5 6-10 6-18z" fill="#f97316"/>
      <path d="M24 2C16 9 13 20 14 34l1 12h18l1-12C35 20 32 9 24 2z" fill="#171717"/>
      <path d="M14 30 5 42v8l10-6zM34 30l9 12v8l-10-6z" fill="#525252"/>
      <circle cx="24" cy="21" r="5" fill="#fff"/>
    </svg></div>
    <h2>Solution pushed</h2>
    <p></p>
  </div>`;
  root.querySelector('p').textContent = `Saved to ${repo}`;
  root.querySelector('button').addEventListener('click', () => host.remove());
  document.body.appendChild(host);
  setTimeout(() => host.remove(), 2000);
}

window.addEventListener('message', (event) => {
  if (event.source !== window || event.origin !== location.origin || event.data?.source !== 'algoladder') return;
  chrome.runtime.sendMessage({ type: 'solved', solution: event.data.solution }, (reply) => {
    if (reply?.ok) celebrate(reply.repo);
    else toast(`AlgoLadder push failed: ${reply?.error ?? chrome.runtime.lastError?.message}`);
  });
});
