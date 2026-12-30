import { useEffect, useMemo, useState } from 'react';
import { Difficulty, EMPTY, FilterState, Problem, fetchCommitDates, fetchSolved, linkTo, matches, pickProblem, ratingOf, startingRating, streak } from './lib';
import Filters from './Filters';
import Practice, { Attempt, Result } from './Practice';
import { TOPICS } from './topics';
import { useStored } from './useStored';

const PAGE = 20;
const LEVELS = ['Any', 'Easy', 'Medium', 'Hard'] as const;

export default function App() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [synced, setSynced] = useStored<string[]>('synced', []);
  const [manual, setManual] = useStored<string[]>('manual', []);
  const [dates, setDates] = useStored<string[]>('dates', []);
  const [saved, setRating] = useStored<number | null>('rating', null);
  const [attempt, setAttempt] = useStored<Attempt | null>('attempt', null);
  const [history, setHistory] = useStored<Result[]>('history', []);
  const [stored, setFilters] = useStored<FilterState>('filters', EMPTY);
  const [tab, setTab] = useStored<'topics' | 'random'>('tab', 'topics');
  const [level, setLevel] = useStored<'Any' | Difficulty>('level', 'Any');
  const [listing, setListing] = useState(location.hash === '#problems');
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [error, setError] = useState('');
  // Filters saved by an earlier version may lack newer fields.
  const filters = useMemo(() => ({ ...EMPTY, ...stored }), [stored]);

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
    // The hash makes the browser's Back button return from the problem list.
    const onHash = () => setListing(location.hash === '#problems');
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  const solved = useMemo(() => new Set([...synced, ...manual]), [synced, manual]);
  const rating = saved ?? startingRating(problems.filter((p) => solved.has(p.slug)));
  const matched = useMemo(
    () => problems.filter((p) => matches(p, filters, solved) && (filters.premium || !p.premium)),
    [problems, filters, solved]);
  const current = attempt && problems.find((p) => p.slug === attempt.slug);
  const toggle = (list: string[], item: string) => list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

  function start(problem: Problem | null) {
    if (!problem) return setError('No unsolved problem matches that.');
    setError('');
    setRating(rating);
    setAttempt({ slug: problem.slug, startedAt: Date.now() });
    scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openList() {
    setLimit(PAGE);
    location.hash = 'problems';
    scrollTo({ top: 0 });
  }

  const randomPool = level === 'Any' ? problems : problems.filter((p) => p.difficulty === level);

  return (
    <main>
      <header>
        <h1>AlgoLadder</h1>
        <button className="stats" onClick={sync} title="Sync with GitHub">
          <span><b>{rating}</b> rating</span><span><b>{solved.size}</b> solved</span><span><b>{streak(dates)}</b> day streak</span>
        </button>
      </header>
      {error && <p className="note">{error}</p>}

      {current && (
        <Practice key={attempt!.slug} problem={current} attempt={attempt!} rating={rating} onSynced={setSynced}
          onSkip={() => setAttempt(null)}
          onDone={(score, after) => {
            setHistory([{ slug: current.slug, at: Date.now(), score, before: rating, after }, ...history].slice(0, 200));
            setRating(after);
            if (score > 0 && !solved.has(current.slug)) setManual([...manual, current.slug]);
            setAttempt(null);
          }} />
      )}

      {listing ? (
        <div className="view" key="list">
          <button className="link" onClick={() => { location.hash = ''; }}>← Back</button>
          <h2>{filters.topics.length ? `${filters.topicsNot ? 'Not ' : ''}${filters.topics.join(', ')}` : 'All problems'}</h2>
          <p className="muted">{matched.length} problems · {matched.filter((p) => solved.has(p.slug)).length} solved</p>
          <ul className="list">
            {matched.slice(0, limit).map((p, i) => (
              <li key={p.slug} style={{ animationDelay: `${(i % PAGE) * 25}ms` }}>
                <input type="checkbox" aria-label={`Solved: ${p.title}`} checked={solved.has(p.slug)} disabled={synced.includes(p.slug)}
                  onChange={() => setManual(toggle(manual, p.slug))} />
                <a href={linkTo(p)} target="_blank" rel="noreferrer">{p.id}. {p.title}</a>
                <span className={p.difficulty}>{p.difficulty}</span>
                <button className="link" onClick={() => start(p)}>Time me</button>
              </li>
            ))}
          </ul>
          {limit < matched.length && <button className="ghost" onClick={() => setLimit(limit + PAGE)}>Show more</button>}
        </div>
      ) : (
        <div className="view" key="home">
          <nav className={`on-${tab}`}>
            <button aria-pressed={tab === 'topics'} onClick={() => setTab('topics')}>Topics</button>
            <button aria-pressed={tab === 'random'} onClick={() => setTab('random')}>Random</button>
          </nav>

          {tab === 'topics' ? (
            <div className="view" key="topics">
              <input className="search" placeholder="Search topics" value={search} onChange={(e) => setSearch(e.target.value)} />
              <div className="chips">
                {TOPICS.filter((t) => t.toLowerCase().includes(search.toLowerCase())).map((t) => (
                  <button key={t} className="chip" aria-pressed={filters.topics.includes(t)}
                    onClick={() => setFilters({ ...filters, topics: toggle(filters.topics, t) })}>{t}</button>
                ))}
              </div>
              <button className="link" aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}>
                {showFilters ? 'Hide filters' : 'More filters'}
              </button>
              {showFilters && <Filters value={filters} onChange={setFilters} />}
              <div className="bar">
                {filters.topics.length > 0 && <button className="link" onClick={() => setFilters({ ...filters, topics: [] })}>Clear {filters.topics.length}</button>}
                <button className="ghost" onClick={() => start(pickProblem(matched, solved, rating))}>Random from these</button>
                <button className="primary" onClick={openList}>View {matched.length} problems</button>
              </div>
            </div>
          ) : (
            <div className="view random" key="random">
              <p className="muted">An unsolved problem close to your rating.</p>
              <div className="levels">
                {LEVELS.map((l) => <button key={l} aria-pressed={level === l} onClick={() => setLevel(l)}>{l}</button>)}
              </div>
              <button className="primary big" onClick={() => start(pickProblem(randomPool, solved, rating, attempt?.slug))}>
                {current ? 'Try another' : 'Give me a problem'}
              </button>
              {history[0] && <p className="muted">Last: {history[0].slug} · {history[0].before} → {history[0].after}</p>}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
