// Shows each problem's contest rating next to its difficulty on leetcode.com.
(() => {
  const LEVEL = /^(Easy|Med\.|Medium|Hard)$/;
  let ratings = null;

  function badge(label, slug, before) {
    const side = before ? 'previousElementSibling' : 'nextElementSibling';
    let el = label[side]?.dataset.algoladder !== undefined ? label[side] : null;
    // Lists stay blank for unrated problems; the problem page says so.
    const rating = ratings[slug] ?? (before ? null : 'Unrated');
    // LeetCode reuses rows while scrolling, so an old badge may belong to another problem.
    if (!rating) return el?.remove();
    if (!el) {
      el = document.createElement('span');
      el.style.cssText = 'display:inline-block;margin:0 8px;padding:0 8px;border-radius:99px;font:600 12px/20px system-ui;background:rgba(128,128,128,.16);white-space:nowrap';
      el.title = 'Contest rating (zerotrac)';
      label[before ? 'before' : 'after'](el);
    }
    if (el.dataset.algoladder !== slug) el.dataset.algoladder = slug;
    if (el.textContent !== String(rating)) el.textContent = rating;
  }

  function paint() {
    // Problem lists: the row is a link that contains the difficulty.
    for (const row of document.querySelectorAll('a[href*="/problems/"]')) {
      const slug = /\/problems\/([a-z0-9-]+)/.exec(row.getAttribute('href'))?.[1];
      const label = [...row.querySelectorAll('p, div, span')].find((e) => !e.children.length && LEVEL.test(e.textContent.trim()));
      if (slug && label) badge(label, slug, true);
    }
    // Problem page: the difficulty pill under the title.
    const slug = /^\/problems\/([a-z0-9-]+)/.exec(location.pathname)?.[1];
    if (!slug) return;
    for (const pill of document.querySelectorAll('div[class*="text-difficulty-"]')) {
      if (!pill.closest('a') && LEVEL.test(pill.textContent.trim())) badge(pill, slug, false);
    }
  }

  chrome.runtime.sendMessage({ type: 'ratings' }, (reply) => {
    if (!reply?.ok) return console.warn('AlgoLadder Sync: no ratings', reply?.error);
    ratings = reply.ratings;
    let queued = false;
    const later = () => {
      if (queued) return;
      queued = true;
      setTimeout(() => { queued = false; paint(); }, 200);
    };
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true, characterData: true });
    later();
  });
})();
