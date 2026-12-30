import languages from './languages.json';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export interface Problem {
  id: number; title: string; slug: string; difficulty: Difficulty;
  rating: number | null; acceptance: number; premium: boolean; topics: string[]; langs: number; techniques?: string[];
}

export const REPO = 'Sriragbadveti/Daily-DSA';

const ESTIMATE: Record<Difficulty, number> = { Easy: 1250, Medium: 1650, Hard: 2100 };
export const MINUTES: Record<Difficulty, number> = { Easy: 15, Medium: 30, Hard: 50 };
export const ratingOf = (p: Problem) => p.rating ?? ESTIMATE[p.difficulty];
export const linkTo = (p: Problem) => `https://leetcode.com/problems/${p.slug}/`;

/** score: 1 solved in time, 0.5 solved late, 0 gave up */
export function nextRating(mine: number, theirs: number, score: number) {
  const expected = 1 / (1 + 10 ** ((theirs - mine) / 400));
  return Math.round(mine + 40 * (score - expected));
}

export function startingRating(solved: Problem[]) {
  if (solved.length < 10) return 1400;
  const sorted = solved.map(ratingOf).sort((a, b) => a - b);
  return Math.min(2200, Math.max(1200, sorted[Math.floor(sorted.length * 0.7)]));
}

/** Random unsolved free problem close to my rating; widens the window until something fits. */
export function pickProblem(pool: Problem[], solved: Set<string>, mine: number, avoid?: string) {
  const open = pool.filter((p) => !solved.has(p.slug) && !p.premium && p.slug !== avoid);
  for (const width of [100, 200, 400, 5000]) {
    const near = open.filter((p) => Math.abs(ratingOf(p) - (mine + 50)) <= width);
    if (near.length) return near[Math.floor(Math.random() * near.length)];
  }
  return null;
}

/** A folder counts as solved only if it holds a code file, not just a README. */
export function solvedFromPaths(paths: string[]) {
  const slugs = new Set<string>();
  for (const path of paths) {
    const m = /^\d+-([a-z0-9-]+)\/[^/]+\.(?!md$)[a-z]+$/i.exec(path);
    if (m) slugs.add(m[1]);
  }
  return [...slugs];
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** Consecutive days with a commit, ending today or yesterday. */
export function streak(dates: string[], now = new Date()) {
  const days = new Set(dates.map((d) => dayKey(new Date(d))));
  const cursor = new Date(now);
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (days.has(dayKey(cursor))) { count++; cursor.setDate(cursor.getDate() - 1); }
  return count;
}

async function github(path: string) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/${path}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(res.status === 403 ? 'GitHub hourly limit reached, try later' : `GitHub error ${res.status}`);
  return res.json();
}

export async function fetchSolved(): Promise<string[]> {
  const tree = await github('git/trees/HEAD?recursive=1');
  return solvedFromPaths(tree.tree.map((t: { path: string }) => t.path));
}

export async function fetchCommitDates(): Promise<string[]> {
  const dates: string[] = [];
  for (let page = 1; page <= 3; page++) {
    const commits = await github(`commits?per_page=100&page=${page}`);
    dates.push(...commits.map((c: { commit: { author: { date: string } } }) => c.commit.author.date));
    if (commits.length < 100 || streak(dates) === 0) break;
  }
  return dates;
}

export interface FilterState {
  all: boolean;
  status: string; statusNot: boolean;
  difficulty: string; difficultyNot: boolean;
  topics: string[]; topicsNot: boolean; techniques: string[];
  language: string; languageNot: boolean;
  premium: boolean;
}

export const EMPTY: FilterState = {
  all: true, status: '', statusNot: false, difficulty: '', difficultyNot: false,
  topics: [], topicsNot: false, techniques: [], language: '', languageNot: false, premium: false,
};

const LANGUAGE_BIT = new Map(languages.map(([slug], i) => [slug, 1 << i]));

/** As on LeetCode: "Match All/Any" joins the filter rows that are set; each row can be "is" or "is not". */
export function matches(problem: Problem, f: FilterState, solved: Set<string>) {
  const rows: boolean[] = [];
  if (f.status) rows.push(((f.status === 'Solved') === solved.has(problem.slug)) !== f.statusNot);
  if (f.difficulty) rows.push((problem.difficulty === f.difficulty) !== f.difficultyNot);
  if (f.techniques?.length) rows.push(f.techniques.some((t) => problem.techniques?.includes(t)));
  if (f.topics.length) {
    const has = (t: string) => problem.topics.includes(t);
    rows.push((f.all ? f.topics.every(has) : f.topics.some(has)) !== f.topicsNot);
  }
  if (f.language) rows.push(Boolean(problem.langs & (LANGUAGE_BIT.get(f.language) ?? 0)) !== f.languageNot);
  if (!rows.length) return true;
  return f.all ? rows.every(Boolean) : rows.some(Boolean);
}
