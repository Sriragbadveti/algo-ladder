// Runs inside leetcode.com. Watches the site's own submit and result requests.
(() => {
  console.info('AlgoLadder Sync 1.4.0 is watching this tab');
  const originalFetch = window.fetch;
  const pending = new Map(); // submission id -> what was submitted

  window.fetch = async function (input, init) {
    // Copy a Request body before the real fetch consumes it.
    const copy = input instanceof Request && /\/submit\/?/.test(input.url) ? input.clone() : null;
    const response = await originalFetch.apply(this, arguments);
    try {
      const url = typeof input === 'string' ? input : input.url ?? String(input);
      const submit = /\/problems\/([a-z0-9-]+)\/submit\/?/.exec(url);
      // LeetCode currently polls .../v2/check/; the unversioned path is the older one.
      const check = /\/submissions\/detail\/(\d+)\/(?:v\d+\/)?check\/?/.exec(url);
      if (submit) {
        const raw = typeof init?.body === 'string' ? Promise.resolve(init.body) : copy.text();
        const body = JSON.parse(await raw);
        response.clone().json().then((data) => {
          console.info('AlgoLadder Sync: saw submission', data.submission_id);
          pending.set(String(data.submission_id), { slug: submit[1], code: body.typed_code, lang: body.lang });
        }).catch(() => {});
      } else if (check && pending.has(check[1])) {
        response.clone().json().then((result) => {
          if (result.state !== 'SUCCESS') return;
          const sent = pending.get(check[1]);
          pending.delete(check[1]);
          console.info('AlgoLadder Sync: result', result.status_code, result.status_msg);
          if (sent && (result.status_code === 10 || result.status_msg === 'Accepted')) {
            // Tell the card to launch now; fetching details and pushing take a few seconds.
            window.postMessage({ source: 'algoladder', accepted: true }, location.origin);
            report(sent, result).catch((e) => console.warn('AlgoLadder Sync: could not report', e));
          }
        }).catch(() => {});
      }
    } catch (e) {
      console.warn('AlgoLadder Sync:', e);
    }
    return response;
  };

  async function report(sent, result) {
    const res = await originalFetch('/graphql/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        query: 'query q($titleSlug: String!) { question(titleSlug: $titleSlug) { questionFrontendId title difficulty content } }',
        variables: { titleSlug: sent.slug },
      }),
    });
    const question = (await res.json()).data.question;
    const pct = (n) => (typeof n === 'number' ? ` (${n.toFixed(2)}%)` : '');
    window.postMessage({
      source: 'algoladder',
      solution: {
        ...sent,
        id: question.questionFrontendId,
        title: question.title,
        difficulty: question.difficulty,
        content: question.content ?? '',
        message: result.status_runtime
          ? `Time: ${result.status_runtime}${pct(result.runtime_percentile)}, Space: ${result.status_memory}${pct(result.memory_percentile)} - AlgoLadder`
          : `Solve ${question.questionFrontendId}. ${question.title} - AlgoLadder`,
      },
    }, location.origin);
  }
})();
