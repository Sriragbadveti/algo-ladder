import { useEffect, useMemo, useState } from 'react';
import { Problem, fetchCommitDates, fetchSolved, linkTo, pickProblem, ratingOf, startingRating, streak } from './lib';
import Practice, { Attempt, Result } from './Practice';
import { useStored } from './useStored';

const PAGE = 50;

export default function App() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [synced, setSynced] = useStored<string[]>('synced', []);
  const [manual, setManual] = useStored<string[]>('manual', []);
  const [dates, setDates] = useStored<string[]>('dates', []);
  const [saved, setRating] = useStored<number | null>('rating', null);
  const [attempt, setAttempt] = useStored<Attempt | null>('attempt', null);
  const [history, setHistory] = useStored<Result[]>('history', []);
  const [topics, setTopics] = useStored<string[]>('topics', []);
  const [matchAll, setMatchAll] = useStored('matchAll', false);
  const [difficulty, setDifficulty] = useState('All');
  const [status, setStatus] = useState('All');
  const [premium, setPremium] = useState(false);
  const [sort, setSort] = useState('id');
  const [query, setQuery] = useState('');
  const [topicQuery, setTopicQuery] = useState('');
  const [allTopics, setAllTopics] = useState(false);
  const [page, setPage] = useState(0);
  const [error, setError] = useState('');

  async function sync() {
    setError('');
    try {
      setSynced(await fetchSolved());
      setDates(await fetchCommitDates());
    } catch (e) { setError((e as Error).message); }
  }

  useEffect(() => {
    fetch('/problems.json').then((r) => r.json()).then(setProblems).catch(() => setError('Could not load problems'));
    sync();
  }, []);

  const solved = useMemo(() => new Set([...synced, ...manual]), [synced, manual]);
  const rating = saved ?? startingRating(problems.filter((p) => solved.has(p.slug)));

  const topicStats = useMemo(() => {
    const stats = new Map<string, { total: number; done: number }>();
    for (const p of problems) for (const t of p.topics) {
      const s = stats.get(t) ?? { total: 0, done: 0 };
      s.total++;
      if (solved.has(p.slug)) s.done++;
      stats.set(t, s);
    }
    return [...stats].sort((a, b) => b[1].total - a[1].total);
  }, [problems, solved]);

  const inTopics = useMemo(() => problems.filter((p) =>
    !topics.length || (matchAll ? topics.every((t) => p.topics.includes(t)) : topics.some((t) => p.topics.includes(t))),
  ), [problems, topics, matchAll]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = inTopics.filter((p) =>
      (difficulty === 'All' || p.difficulty === difficulty) &&
      (status === 'All' || (status === 'Solved') === solved.has(p.slug)) &&
      (premium || !p.premium) &&
      (!q || p.title.toLowerCase().includes(q) || String(p.id) === q));
    return list.sort((a, b) =>
      sort === 'easiest' ? ratingOf(a) - ratingOf(b)
        : sort === 'hardest' ? ratingOf(b) - ratingOf(a)
        : sort === 'acceptance' ? b.acceptance - a.acceptance
        : a.id - b.id);
  }, [inTopics, difficulty, status, premium, query, sort, solved]);

  useEffect(() => setPage(0), [topics, matchAll, difficulty, status, premium, query, sort]);

  const current = attempt && problems.find((p) => p.slug === attempt.slug);
  const toggle = (list: string[], item: string) => list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

  function start(problem: Problem | null) {
    if (!problem) return setError('No unsolved problem left in these topics.');
    setRating(rating);
    setAttempt({ slug: problem.slug, startedAt: Date.now() });
  }

  const pool = difficulty === 'All' ? inTopics : inTopics.filter((p) => p.difficulty === difficulty);

  return (
    <main>
      <header>
        <h1>Algo<span>Ladder</span></h1>
        <dl>
          <div><dt>Rating</dt><dd>{rating}</dd></div>
          <div><dt>Solved</dt><dd>{solved.size}</dd></div>
          <div><dt>Streak</dt><dd>{streak(dates)}d</dd></div>
        </dl>
        <button onClick={sync}>Sync</button>
      </header>
      {error && <p className="note">{error}</p>}

      {current ? (
        <Practice key={attempt!.slug} problem={current} attempt={attempt!} rating={rating} onSynced={setSynced}
          onSkip={() => setAttempt(null)}
          onDone={(score, after) => {
            setHistory([{ slug: current.slug, at: Date.now(), score, before: rating, after }, ...history].slice(0, 200));
            setRating(after);
            if (score > 0 && !solved.has(current.slug)) setManual([...manual, current.slug]);
            setAttempt(null);
          }} />
      ) : (
        <button className="primary pick" onClick={() => start(pickProblem(pool, solved, rating))}>
          Pick one for me{topics.length ? ` from ${topics.join(', ')}` : ''}
        </button>
      )}
      {!current && history[0] && (
        <p className="muted">Last: {history[0].slug} · rating {history[0].before} → {history[0].after}</p>
      )}

      <section>
        <div className="row">
          <h2>Topics ({topicStats.length})</h2>
          <input placeholder="Find a topic" value={topicQuery} onChange={(e) => setTopicQuery(e.target.value)} />
          <label><input type="checkbox" checked={matchAll} onChange={(e) => setMatchAll(e.target.checked)} /> Must match all selected</label>
          {topics.length > 0 && <button onClick={() => setTopics([])}>Reset</button>}
        </div>
        <div className="chips">
          {topicStats.filter(([name], i) => topics.includes(name) ||
            (topicQuery ? name.toLowerCase().includes(topicQuery.toLowerCase()) : allTopics || i < 30)).map(([name, s]) => (
            <button key={name} className={topics.includes(name) ? 'chip on' : 'chip'} aria-pressed={topics.includes(name)} onClick={() => setTopics(toggle(topics, name))}>
              {name} <small>{s.done}/{s.total}</small>
            </button>
          ))}
          {!topicQuery && (
            <button className="chip" onClick={() => setAllTopics(!allTopics)}>{allTopics ? 'Show fewer' : 'Show all topics'}</button>
          )}
        </div>
      </section>

      <div className="row filters">
        <input placeholder="Search title or number" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          {['All', 'Easy', 'Medium', 'Hard'].map((v) => <option key={v} value={v}>{v === 'All' ? 'Any difficulty' : v}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {['All', 'Unsolved', 'Solved'].map((v) => <option key={v} value={v}>{v === 'All' ? 'Any status' : v}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="id">By number</option>
          <option value="easiest">Easiest first</option>
          <option value="hardest">Hardest first</option>
          <option value="acceptance">By acceptance</option>
        </select>
        <label><input type="checkbox" checked={premium} onChange={(e) => setPremium(e.target.checked)} /> Show Premium</label>
      </div>

      <p className="muted">{rows.length} problems</p>
      <table>
        <tbody>
          {rows.slice(page * PAGE, (page + 1) * PAGE).map((p) => (
            <tr key={p.slug}>
              <td>
                <input type="checkbox" aria-label={`Solved: ${p.title}`} checked={solved.has(p.slug)} disabled={synced.includes(p.slug)}
                  onChange={() => setManual(toggle(manual, p.slug))} />
              </td>
              <td>
                <a href={linkTo(p)} target="_blank" rel="noreferrer">{p.id}. {p.title}</a>{p.premium && ' 🔒'}
                <div className="muted">{p.topics.join(' · ')}</div>
              </td>
              <td className={p.difficulty}>{p.difficulty}</td>
              <td>{p.rating ?? `~${ratingOf(p)}`}</td>
              <td className="acc">{p.acceptance}%</td>
              <td><button onClick={() => { start(p); window.scrollTo(0, 0); }}>Time me</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="row">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
        <span className="muted">Page {page + 1} of {Math.max(1, Math.ceil(rows.length / PAGE))}</span>
        <button disabled={(page + 1) * PAGE >= rows.length} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </main>
  );
}
