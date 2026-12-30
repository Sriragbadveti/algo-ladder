// Tags problems by technique, using the write-ups in a checkout of github.com/doocs/leetcode.
// Usage: node scripts/build-techniques.mjs <path-to-that-checkout>
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CURATED } from './techniques-curated.mjs';

// Display order. Each pattern is matched against the solution headings and prose, never the code.
export const TECHNIQUES = [
  ['Dijkstra', /dijkstra/i],
  ['Bellman-Ford', /bellman[\s–-]*ford|\bSPFA\b/i],
  ['Floyd-Warshall', /floyd[\s–-]*warshall|floyd(?:'s)? algorithm/i],
  ['0-1 BFS', /\b0[\s-]1 BFS|deque BFS/i],
  ['Multi-source BFS', /multi[\s-]*source (?:BFS|breadth)/i],
  ['Topological sort (Kahn)', /topological sort|kahn/i],
  ['Kruskal / Prim (MST)', /kruskal|\bprim(?:'s)? algorithm|minimum spanning tree/i],
  ['Tarjan (bridges / SCC)', /tarjan/i],
  ['Difference array', /difference (?:array|matrix)|(?:2D|two-dimensional) difference/i],
  ['Sweep line', /sweep[\s-]*line|line[\s-]*sweep|scan(?:ning)? line/i],
  ['Contribution technique', /contribution (?:method|technique)|(?:calculat|count|comput|enumerat|consider)\w* (?:the )?contribution|contribution of each/i],
  ['Binary search on answer', /binary search(?: for| on)? (?:the )?(?:answer|result)|binary search the (?:minimum|maximum|smallest|largest)/i],
  ['Knapsack DP', /knapsack/i],
  ['Digit DP', /digit DP|digit dynamic programming/i],
  ['Bitmask DP', /state compression|bitmask (?:DP|dynamic)|bitwise DP/i],
  ['Interval DP', /interval (?:DP|dynamic programming)|range DP/i],
  ['Tree DP / rerooting', /tree DP|tree(?:[\s-]*shaped)? dynamic programming|re-?rooting|change (?:of )?root/i],
  ["Kadane's algorithm", /kadane/i],
  ['KMP', /\bKMP\b|knuth[\s–-]*morris/i],
  ['Z-function', /z[\s-](?:function|algorithm)|extended KMP/i],
  ["Manacher's algorithm", /manacher/i],
  ['Rolling hash', /rolling hash|string hash/i],
  ['Binary lifting', /binary lifting|binary (?:jumping|multiplication method)|doubling (?:method|algorithm)/i],
  ['Sparse table', /sparse table|\bST table\b/i],
  ['Coordinate compression', /coordinate compression|discreti[sz]/i],
  ['Fenwick tree', /binary indexed tree|fenwick/i],
  ['Segment tree', /segment tree/i],
  ['Matrix exponentiation', /matrix (?:fast )?(?:exponentiation|power)|matrix quick power/i],
  ['Fast exponentiation', /(?<!matrix )(?:fast|quick) (?:power|exponentiation)|binary exponentiation/i],
  ['Sieve of primes', /\bsieve\b/i],
  ['Meet in the middle', /meet[\s-]*in[\s-]*the[\s-]*middle/i],
];

export function techniquesOf(markdown) {
  const at = markdown.indexOf('## Solutions');
  if (at < 0) return [];
  const prose = markdown.slice(at).replace(/```[\s\S]*?```/g, '');
  return TECHNIQUES.filter(([, pattern]) => pattern.test(prose)).map(([name]) => name);
}

if (process.argv[1]?.endsWith('build-techniques.mjs')) {
  const byId = new Map(JSON.parse(readFileSync('public/problems.json', 'utf8')).map((p) => [String(p.id), p.slug]));
  const tags = {};
  const root = join(process.argv[2], 'solution');
  for (const file of readdirSync(root, { recursive: true })) {
    const id = /\/(\d{4})\.[^/]*\/README_EN\.md$/.exec(`/${file}`)?.[1];
    const slug = id && byId.get(String(Number(id)));
    if (!slug) continue;
    const found = techniquesOf(readFileSync(join(root, file), 'utf8'));
    if (found.length) tags[slug] = found;
  }
  if (Object.keys(tags).length < 300) throw new Error('Too few tagged problems; keeping the old file');
  const slugs = new Set(byId.values());
  for (const [name, list] of Object.entries(CURATED)) {
    for (const slug of list) {
      if (!slugs.has(slug)) console.warn('Unknown curated slug', slug);
      else if (!tags[slug]?.includes(name)) (tags[slug] ??= []).push(name);
    }
  }
  const names = TECHNIQUES.map(([name]) => name);
  writeFileSync('public/techniques.json', JSON.stringify({ names, tags }));
  console.log(`${Object.keys(tags).length} problems tagged`);
  for (const name of names) console.log(Object.values(tags).filter((t) => t.includes(name)).length, name);
}
