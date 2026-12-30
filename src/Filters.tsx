import { useState } from 'react';
import { TOPICS } from './topics';
import { EMPTY, FilterState } from './lib';
import languages from './languages.json';

function IsNot({ label, not, onChange }: { label: string; not: boolean; onChange: (not: boolean) => void }) {
  return (
    <select aria-label={`${label}: is or is not`} value={not ? 'not' : 'is'} onChange={(e) => onChange(e.target.value === 'not')}>
      <option value="is">is</option>
      <option value="not">is not</option>
    </select>
  );
}

export default function Filters({ value, onChange }: { value: FilterState; onChange: (v: FilterState) => void }) {
  const [search, setSearch] = useState('');
  const [openTopics, setOpenTopics] = useState(true);
  const set = (patch: Partial<FilterState>) => onChange({ ...value, ...patch });
  const toggle = (t: string) =>
    set({ topics: value.topics.includes(t) ? value.topics.filter((x) => x !== t) : [...value.topics, t] });

  return (
    <section className="panel filterpanel">
      <div className="frow">
        <span>Match</span>
        <select aria-label="Match" value={value.all ? 'all' : 'any'} onChange={(e) => set({ all: e.target.value === 'all' })}>
          <option value="all">All</option>
          <option value="any">Any</option>
        </select>
        <span>filters below</span>
      </div>
      <div className="frow">
        <label>Status</label>
        <IsNot label="Status" not={value.statusNot} onChange={(statusNot) => set({ statusNot })} />
        <select aria-label="Status" value={value.status} onChange={(e) => set({ status: e.target.value })}>
          <option value="">Anything</option>
          <option>Solved</option>
          <option>Unsolved</option>
        </select>
      </div>
      <div className="frow">
        <label>Difficulty</label>
        <IsNot label="Difficulty" not={value.difficultyNot} onChange={(difficultyNot) => set({ difficultyNot })} />
        <select aria-label="Difficulty" value={value.difficulty} onChange={(e) => set({ difficulty: e.target.value })}>
          <option value="">Anything</option>
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>
      </div>
      <div className="frow">
        <label>Topics</label>
        <IsNot label="Topics" not={value.topicsNot} onChange={(topicsNot) => set({ topicsNot })} />
        <button className="topictoggle" aria-expanded={openTopics} onClick={() => setOpenTopics(!openTopics)}>
          {value.topics.length ? `${value.topics.length} selected` : 'Choose topics'} <i className={openTopics ? 'chev up' : 'chev'} />
        </button>
      </div>
      {openTopics && (
        <div className="topicbox">
          <input placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="chips">
            {TOPICS.filter((t) => t.toLowerCase().includes(search.toLowerCase())).map((t, i) => (
              <button key={t} style={{ animationDelay: `${Math.min(i, 30) * 12}ms` }} aria-pressed={value.topics.includes(t)}
                className={value.topics.includes(t) ? 'chip on' : 'chip'} onClick={() => toggle(t)}>{t}</button>
            ))}
          </div>
        </div>
      )}
      <div className="frow">
        <label>Language</label>
        <IsNot label="Language" not={value.languageNot} onChange={(languageNot) => set({ languageNot })} />
        <select aria-label="Language" value={value.language} onChange={(e) => set({ language: e.target.value })}>
          <option value="">Anything</option>
          {languages.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
        </select>
      </div>
      <div className="frow">
        <label className="check"><input type="checkbox" checked={value.premium} onChange={(e) => set({ premium: e.target.checked })} /> Show Premium</label>
        <button className="reset" onClick={() => onChange(EMPTY)}>↺ Reset</button>
      </div>
    </section>
  );
}
