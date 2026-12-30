// Passes accepted solutions to the background worker and shows what happened.
function toast(text, color = '#b3362f') {
  const el = document.createElement('div');
  el.textContent = text;
  el.style.cssText = `position:fixed;right:16px;bottom:16px;z-index:99999;padding:12px 16px;border-radius:8px;color:#fff;font:14px system-ui;background:${color}`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 6000);
}

// A 2-second launch card, shown as soon as LeetCode accepts. Shadow DOM keeps LeetCode's styles out.
function celebrate() {
  document.getElementById('algoladder-card')?.remove();
  const host = document.createElement('div');
  host.id = 'algoladder-card';
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;pointer-events:none';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    .dim { position:absolute; inset:0; background:rgba(8,10,18,.55); animation:dim 2s ease forwards; }
    @keyframes dim { 0%, 100% { opacity:0 } 12%, 88% { opacity:1 } }
    .card { position:relative; zoom:1.3; width:300px; border-radius:20px; background:#fff; color:#171717; text-align:center; overflow:hidden; pointer-events:auto;
      font:14px/1.5 system-ui, sans-serif; box-shadow:0 30px 70px -20px rgba(0,0,0,.45); animation:life 2s cubic-bezier(.22,1,.36,1) forwards; }
    @keyframes life { 0% { opacity:0; transform:translateY(16px) scale(.96) } 12%, 90% { opacity:1; transform:none } 100% { opacity:0; transform:translateY(-8px) } }
    .sky { position:relative; height:230px; background:linear-gradient(#070b1a, #17213f 65%, #3a3350); }
    canvas { position:absolute; inset:0; width:300px; height:230px; }
    svg { position:absolute; left:128px; top:96px; will-change:transform; }
    h2 { margin:14px 0 0; font-size:17px; font-weight:600; } p { margin:2px 0 16px; color:#737373; font-size:13px; }
    button { position:absolute; z-index:1; top:8px; right:10px; border:0; background:none; color:#aab; font-size:20px; line-height:1; cursor:pointer; padding:4px; }
    button:hover { color:#fff; }
    @media (prefers-reduced-motion:reduce) { .card, .dim { animation:none } }
  </style>
  <div class="dim"></div>
  <div class="card" role="status">
    <button aria-label="Close">×</button>
    <div class="sky"><canvas width="600" height="460"></canvas>
    <svg width="44" height="100" viewBox="0 0 44 100" aria-hidden="true">
      <defs>
        <linearGradient id="hull" x1="0" x2="1"><stop offset="0" stop-color="#8b93a3"/><stop offset=".35" stop-color="#fff"/><stop offset=".65" stop-color="#d9dde5"/><stop offset="1" stop-color="#6b7280"/></linearGradient>
        <linearGradient id="red" x1="0" x2="1"><stop offset="0" stop-color="#8f1d1d"/><stop offset=".4" stop-color="#ef4444"/><stop offset="1" stop-color="#7f1d1d"/></linearGradient>
        <radialGradient id="glass" cx=".35" cy=".3"><stop offset="0" stop-color="#e0f2fe"/><stop offset=".5" stop-color="#38bdf8"/><stop offset="1" stop-color="#0c4a6e"/></radialGradient>
      </defs>
      <path d="M11 58C4 65 2 75 2 90l11-9zM33 58c7 7 9 17 9 32l-11-9z" fill="url(#red)"/>
      <path d="M22 1C13 11 10 24 10 38v46h24V38C34 24 31 11 22 1z" fill="url(#hull)"/>
      <path d="M22 1c-5 5.500-8 12-9.700 19h19.400C30 13 27 6.500 22 1z" fill="url(#red)"/>
      <path d="M10 70h24v4H10z" fill="#374151"/>
      <circle cx="22" cy="37" r="7" fill="url(#glass)" stroke="#4b5563" stroke-width="2.500"/>
      <path d="M22 66c-1.500 6-2 14-1.500 22h3c.5-8 0-16-1.500-22z" fill="url(#red)"/>
      <path d="M15 84h14l3 9H12z" fill="#4b5563"/>
    </svg></div>
    <h2>Accepted</h2>
    <p>Pushing to GitHub…</p>
  </div>`;
  root.querySelector('button').addEventListener('click', () => host.remove());
  document.body.appendChild(host);
  launch(host, root.querySelector('canvas'), root.querySelector('svg'));
  setTimeout(() => host.remove(), 2000);
}

// Ignition on the pad, then lift-off, with particle fire and smoke following the nozzle.
function launch(host, canvas, rocket) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const g = canvas.getContext('2d');
  g.scale(2, 2);
  const stars = Array.from({ length: 34 }, () => [Math.random() * 300, Math.random() * 160, Math.random() * 1.1 + .3]);
  let fire = [], smoke = [], start, last;
  const rand = (spread) => (Math.random() - .5) * spread;
  const glow = (x, y, r, color) => {
    const fill = g.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, color);
    fill.addColorStop(1, 'transparent');
    g.fillStyle = fill;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  };
  function frame(now) {
    if (!host.isConnected) return;
    start ??= now;
    const t = (now - start) / 1000;
    const dt = Math.min(now - (last ?? now), 40) / 1000;
    last = now;
    const climb = Math.max(0, t - .45);
    const lift = 260 * climb * climb;
    const shake = climb ? rand(.8) : rand(2.4) * Math.min(1, t / .3);
    rocket.style.transform = `translate(${shake}px, ${-lift}px)`;
    const nozzle = 96 + 93 - lift;

    for (let i = 0; i < dt * 520; i++) fire.push({ x: 150 + shake + rand(9), y: nozzle, vx: rand(34), vy: 130 + Math.random() * 150, age: 0, ttl: .16 + Math.random() * .24 });
    if (nozzle > 140) for (let i = 0; i < dt * 90; i++) smoke.push({ x: 150 + rand(14), y: 214 + rand(10), vx: (Math.random() < .5 ? -1 : 1) * (25 + Math.random() * 90), vy: rand(20) - 6, age: 0, ttl: .8 + Math.random() * .8 });

    g.clearRect(0, 0, 300, 230);
    g.fillStyle = 'rgba(255,255,255,.7)';
    for (const [x, y, r] of stars) g.fillRect(x, y, r, r);
    g.fillStyle = '#0b0f1c';
    g.fillRect(0, 214, 300, 16);
    for (const s of smoke = smoke.filter((s) => (s.age += dt) < s.ttl)) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= .97;
      const k = s.age / s.ttl;
      glow(s.x, s.y, 8 + 22 * k, `rgba(190,190,205,${.34 * (1 - k)})`);
    }
    g.globalCompositeOperation = 'lighter';
    glow(150, Math.min(nozzle + 14, 214), 62, `rgba(255,140,40,${.28 + rand(.1)})`);
    for (const f of fire = fire.filter((f) => (f.age += dt) < f.ttl)) {
      f.x += (f.vx + rand(60)) * dt; f.y = Math.min(f.y + f.vy * dt, 214 + rand(6));
      const k = f.age / f.ttl;
      const color = k < .18 ? '255,250,220' : k < .42 ? '255,200,60' : k < .72 ? '255,110,20' : '190,40,20';
      glow(f.x, f.y, 8.5 * (1 - k) + 2.5, `rgba(${color},${.75 * (1 - k)})`);
    }
    g.globalCompositeOperation = 'source-over';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Updates the card if it is still up; otherwise confirms with a small message.
function pushed(repo) {
  const card = document.getElementById('algoladder-card')?.shadowRoot;
  if (!card) return toast(`Saved to ${repo}`, '#171717');
  card.querySelector('h2').textContent = 'Solution pushed';
  card.querySelector('p').textContent = `Saved to ${repo}`;
}

window.addEventListener('message', (event) => {
  if (event.source !== window || event.origin !== location.origin || event.data?.source !== 'algoladder') return;
  // After the extension is reloaded, this old copy can no longer reach it.
  if (!chrome.runtime?.id) return toast('AlgoLadder was reloaded: refresh this tab, then submit again');
  if (event.data.accepted) return celebrate();
  chrome.runtime.sendMessage({ type: 'solved', solution: event.data.solution }, (reply) => {
    if (reply?.ok) return pushed(reply.repo);
    document.getElementById('algoladder-card')?.remove();
    toast(`AlgoLadder push failed: ${reply?.error ?? chrome.runtime.lastError?.message}`);
  });
});
