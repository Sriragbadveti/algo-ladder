import { EMPTY, FilterState } from './lib';
import languages from './languages.json';

interface Props { value: FilterState; onChange: (v: FilterState) => void; topicRow: boolean }

function Row({ label, not, onNot, value, onValue, options }: {
  label: string; not: boolean; onNot: (not: boolean) => void;
  value: string; onValue: (v: string) => void; options: string[][];
}) {
  return (
    <div className="frow">
      <span>{label}</span>
      <select aria-label={`${label}: is or is not`} value={not ? 'not' : 'is'} onChange={(e) => onNot(e.target.value === 'not')}>
        <option value="is">is</option>
        <option value="not">is not</option>
      </select>
      <select aria-label={label} value={value} onChange={(e) => onValue(e.target.value)}>
        <option value="">Anything</option>
        {options.map(([v, name]) => <option key={v} value={v}>{name}</option>)}
      </select>
    </div>
  );
}

export default function Filters({ value, onChange, topicRow }: Props) {
  const set = (patch: Partial<FilterState>) => onChange({ ...value, ...patch });
  return (
    <div className="filters">
      <div className="frow">
        <span>Match</span>
        <select aria-label="Match" value={value.all ? 'all' : 'any'} onChange={(e) => set({ all: e.target.value === 'all' })}>
          <option value="all">All</option>
          <option value="any">Any</option>
        </select>
      </div>
      <Row label="Status" not={value.statusNot} onNot={(statusNot) => set({ statusNot })}
        value={value.status} onValue={(status) => set({ status })} options={[['Solved', 'Solved'], ['Unsolved', 'Unsolved']]} />
      <Row label="Difficulty" not={value.difficultyNot} onNot={(difficultyNot) => set({ difficultyNot })}
        value={value.difficulty} onValue={(difficulty) => set({ difficulty })} options={['Easy', 'Medium', 'Hard'].map((d) => [d, d])} />
      <Row label="Language" not={value.languageNot} onNot={(languageNot) => set({ languageNot })}
        value={value.language} onValue={(language) => set({ language })} options={languages} />
      {topicRow && <div className="frow">
        <span>Topics</span>
        <select aria-label="Topics: is or is not" value={value.topicsNot ? 'not' : 'is'} onChange={(e) => set({ topicsNot: e.target.value === 'not' })}>
          <option value="is">is</option>
          <option value="not">is not</option>
        </select>
        <em>the ones selected above</em>
      </div>}
      <div className="frow">
        <label><input type="checkbox" checked={value.premium} onChange={(e) => set({ premium: e.target.checked })} /> Show Premium</label>
        <button className="link" onClick={() => onChange(EMPTY)}>Reset all</button>
      </div>
    </div>
  );
}
