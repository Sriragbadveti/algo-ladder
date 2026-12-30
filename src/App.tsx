import { useEffect, useMemo, useState } from 'react';
import { Problem, fetchCommitDates, fetchSolved, linkTo, matchesTopics, pickProblem, ratingOf, startingRating, streak } from './lib';
import Practice, { Attempt, Result } from './Practice';
import { useStored } from './useStored';
import { useCountUp } from './useCountUp';
import Filters, { EMPTY, FilterState } from './Filters';
import { TOPICS } from './topics';

const PAGE = 50;

export default function App() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [synced, setSynced] = useStored<string[]>('synced', []);
  const [manual, setManual] = useStored<string[]>('manual', []);
  const [dates, setDates] = useStored<string[]>('dates', []);
  const [saved, setRating] = useStored<number | null>('rating', null);
  const [attempt, setAttempt] = useStored<Attempt | null>('attempt', null);
  const [history, setHistory] = useStored<Result[]>('history', []);
  const [filters, setFilters] = useStored<FilterState>('filters', EMPTY);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [sort, setSort] = useState('id');
  const [query, setQuery] = useState('');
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

  const topicStats = useMemo(() => TOPICS.map((name) => {
    const list = problems.filter((p) => p.topics.includes(name));
    return { name, total: list.length, done: list.filter((p) => solved.has(p.slug)).length };
  }), [problems, solved]);

  const inTopics = useMemo(
    () => problems.filter((p) => matchesTopics(p, filters.topics, filters.all, filters.topicsNot)),
    [problems, filters]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const { difficulty, difficultyNot, status, statusNot, premium } = filters;
    const list = inTopics.filter((p) =>
      (!difficulty || (p.difficulty === difficulty) !== difficultyNot) &&
      (!status || ((status === 'Solved') === solved.has(p.slug)) !== statusNot) &&
      (premium || !p.premium) &&
      (!q || p.title.toLowerCase().includes(q) || String(p.id) === q));
    return list.sort((a, b) =>
      sort === 'easiest' ? ratingOf(a) - ratingOf(b)
        : sort === 'hardest' ? ratingOf(b) - ratingOf(a)
        : sort === 'acceptance' ? b.acceptance - a.acceptance
        : a.id - b.id);
  }, [inTopics, filters, query, sort, solved]);

  useEffect(() => setPage(0), [filters, query, sort]);

  const current = attempt && problems.find((p) => p.slug === attempt.slug);
  const toggle = (list: string[], item: string) => list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
  const pickTopic = (t: string) => setFilters({ ...filters, topics: toggle(filters.topics, t), topicsNot: false });

  function start(problem: Problem | null) {
    if (!problem) return setError('No unsolved problem left with these filters.');
    setError('');
    setRating(rating);
    setAttempt({ slug: problem.slug, startedAt: Date.now() });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const pool = inTopics.filter((p) => !filters.difficulty || (p.difficulty === filters.difficulty) !== filters.difficultyNot);
  const shownRating = useCountUp(rating);
  const shownSolved = useCountUp(solved.size);
  const shownStreak = useCountUp(streak(dates));
  const active = (filters.topics.length ? 1 : 0) + (filters.status ? 1 : 0) + (filters.difficulty ? 1 : 0);

  return (
    <main>
      <header>
        <h1><span className="logo" aria-hidden="true"><b /><b /><b /></span>AlgoLadder</h1>
        <button className="sync" onClick={sync}>↻ Sync</button>
      </header>

      <dl className="stats">
        <div className="stat violet"><dt>Rating</dt><dd>{shownRating}</dd></div>
        <div className="stat green"><dt>Solved</dt><dd>{shownSolved}</dd></div>
        <div className="stat orange"><dt>Day streak</dt><dd>{shownStreak}</dd></div>
      </dl>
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
          Pick one for me <span>→</span>
        </button>
      )}
      {!current && history[0] && (
        <p className="muted">Last: {history[0].slug} · rating {history[0].before} → {history[0].after}</p>
      )}

      <div className={expanded ? 'strip open' : 'strip'}>
        <div className="strip-items">
          {topicStats.map((t) => (
            <button key={t.name} aria-pressed={filters.topics.includes(t.name)} title={`${t.done} of ${t.total} solved`}
              className={filters.topics.includes(t.name) ? 'topic on' : 'topic'} onClick={() => pickTopic(t.name)}>
              {t.name} <small>{t.total}</small>
              <i style={{ width: `${t.total ? (t.done / t.total) * 100 : 0}%` }} />
            </button>
          ))}
        </div>
        <button className="expand" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Collapse' : 'Expand'} <i className={expanded ? 'chev up' : 'chev'} />
        </button>
      </div>

      <div className="row toolbar">
        <input placeholder="Search questions" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="id">By number</option>
          <option value="easiest">Easiest first</option>
          <option value="hardest">Hardest first</option>
          <option value="acceptance">By acceptance</option>
        </select>
        <button className={open || active ? 'filterbtn on' : 'filterbtn'} aria-expanded={open} onClick={() => setOpen(!open)}>
          Filters{active ? ` (${active})` : ''}
        </button>
      </div>
      {open && <Filters value={filters} onChange={setFilters} />}

      <p className="muted">{rows.length} problems</p>
      <ul className="list" key={`${page}-${sort}-${JSON.stringify(filters)}`}>
        {rows.slice(page * PAGE, (page + 1) * PAGE).map((p, i) => (
          <li key={p.slug} style={{ animationDelay: `${Math.min(i, 15) * 30}ms` }} className={solved.has(p.slug) ? 'done' : ''}>
            <input type="checkbox" aria-label={`Solved: ${p.title}`} checked={solved.has(p.slug)} disabled={synced.includes(p.slug)}
              onChange={() => setManual(toggle(manual, p.slug))} />
            <div className="name">
              <a href={linkTo(p)} target="_blank" rel="noreferrer">{p.id}. {p.title}</a>{p.premium && ' 🔒'}
              <div className="muted">{p.topics.filter((t) => TOPICS.includes(t)).join(' · ')}</div>
            </div>
            <span className={`badge ${p.difficulty}`}>{p.difficulty}</span>
            <span className="num">{p.rating ?? `~${ratingOf(p)}`}</span>
            <span className="num acc">{p.acceptance}%</span>
            <button onClick={() => start(p)}>Time me</button>
          </li>
        ))}
      </ul>
      <div className="row pager">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>← Previous</button>
        <span className="muted">Page {page + 1} of {Math.max(1, Math.ceil(rows.length / PAGE))}</span>
        <button disabled={(page + 1) * PAGE >= rows.length} onClick={() => setPage(page + 1)}>Next →</button>
      </div>
    </main>
  );
}
