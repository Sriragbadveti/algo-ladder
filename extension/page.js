// Runs inside leetcode.com. Watches the site's own submit and result requests.
(() => {
  const originalFetch = window.fetch;
  const pending = new Map(); // submission id -> what was submitted

  window.fetch = async function (input, init) {
    const response = await originalFetch.apply(this, arguments);
    try {
      const url = typeof input === 'string' ? input : input.url ?? String(input);
      const submit = /\/problems\/([a-z0-9-]+)\/submit\/?/.exec(url);
      const check = /\/submissions\/detail\/(\d+)\/check\/?/.exec(url);
      if (submit) {
        const body = JSON.parse(init.body);
        response.clone().json().then((data) => {
          pending.set(String(data.submission_id), { slug: submit[1], code: body.typed_code, lang: body.lang });
        }).catch(() => {});
      } else if (check && pending.has(check[1])) {
        response.clone().json().then((result) => {
          if (result.state !== 'SUCCESS') return;
          const sent = pending.get(check[1]);
          pending.delete(check[1]);
          if (sent && result.status_msg === 'Accepted') report(sent, result);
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
        message: `Time: ${result.status_runtime}${pct(result.runtime_percentile)}, Space: ${result.status_memory}${pct(result.memory_percentile)} - AlgoLadder`,
      },
    }, location.origin);
  }
})();
