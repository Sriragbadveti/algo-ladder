import { useEffect, useState } from 'react';
import { MINUTES, Problem, fetchSolved, linkTo, nextRating, ratingOf } from './lib';

export interface Attempt { slug: string; startedAt: number }
export interface Result { slug: string; at: number; score: number; before: number; after: number }

interface Props {
  problem: Problem; attempt: Attempt; rating: number;
  onDone: (score: number, after: number) => void;
  onSkip: () => void;
  onSynced: (slugs: string[]) => void;
}

export default function Practice({ problem, attempt, rating, onDone, onSkip, onSynced }: Props) {
  const [now, setNow] = useState(Date.now());
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const left = MINUTES[problem.difficulty] * 60 - Math.floor((now - attempt.startedAt) / 1000);
  const clock = `${left < 0 ? '+' : ''}${Math.floor(Math.abs(left) / 60)}:${String(Math.abs(left) % 60).padStart(2, '0')}`;
  const finish = (score: number) => onDone(score, nextRating(rating, ratingOf(problem), score));

  async function check() {
    setBusy(true);
    setMessage('');
    try {
      const slugs = await fetchSolved();
      onSynced(slugs);
      if (slugs.includes(problem.slug)) finish(left >= 0 ? 1 : 0.5);
      else setMessage('Not in your repo yet. Submit on LeetCode, wait a few seconds, then check again.');
    } catch (e) { setMessage((e as Error).message); }
    setBusy(false);
  }

  return (
    <section className="practice">
      <div>
        <a href={linkTo(problem)} target="_blank" rel="noreferrer">{problem.id}. {problem.title} ↗</a>
        <p className={problem.difficulty}>{problem.difficulty} · {problem.rating ?? `~${ratingOf(problem)}`}</p>
      </div>
      <span className={left < 0 ? 'clock over' : 'clock'}>{clock}</span>
      <div className="actions">
        <button className="primary" onClick={check} disabled={busy}>{busy ? 'Checking…' : 'Check solve'}</button>
        <button onClick={() => finish(left >= 0 ? 1 : 0.5)}>I solved it</button>
        <button onClick={() => finish(0)}>Give up</button>
        <button onClick={onSkip}>Skip (no penalty)</button>
      </div>
      {message && <p className="note">{message}</p>}
    </section>
  );
}
