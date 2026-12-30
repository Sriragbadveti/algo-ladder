// Builds public/problems.json from two public GitHub datasets.
import { readFileSync, writeFileSync } from 'node:fs';

const QUESTIONS = 'https://raw.githubusercontent.com/Zanger67/leetcode-question-data/main/data/leetcode.json';
const RATINGS = 'https://raw.githubusercontent.com/zerotrac/leetcode_problem_rating/main/ratings.txt';

// Which languages each problem accepts, stored as one bit per entry in src/languages.json.
const DETAILS = 'https://raw.githubusercontent.com/noworneverev/leetcode-api/main/data/leetcode_questions.json';
const LANGUAGES = JSON.parse(readFileSync('src/languages.json', 'utf8')).map(([slug]) => slug);

const get = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.text();
};

const questions = JSON.parse(await get(QUESTIONS)).data.problemsetQuestionList.questions;
const ratings = new Map(
  (await get(RATINGS)).trim().split('\n').slice(1).map((line) => {
    const cols = line.split('\t');
    return [cols[4], Math.round(Number(cols[0]))];
  }),
);

const languages = new Map(
  JSON.parse(await get(DETAILS)).map(({ data: { question: q } }) => [
    Number(q.questionFrontendId),
    (q.codeSnippets ?? []).reduce((mask, s) => {
      const bit = LANGUAGES.indexOf(s.langSlug);
      return bit < 0 ? mask : mask | (1 << bit);
    }, 0),
  ]),
);

const problems = questions.map((q) => ({
  id: Number(q.frontendQuestionId),
  title: q.title,
  slug: q.titleSlug,
  difficulty: q.difficulty,
  rating: ratings.get(q.titleSlug) ?? null,
  acceptance: Math.round(q.acRate * 10) / 10,
  premium: q.paidOnly,
  langs: languages.get(Number(q.frontendQuestionId)) ?? 0,
  topics: q.topicTags.map((t) => t.name),
}));

if (problems.length < 3000) throw new Error(`Only ${problems.length} problems, refusing to overwrite`);
writeFileSync('public/problems.json', JSON.stringify(problems));
console.log(`${problems.length} problems, ${problems.filter((p) => p.rating).length} rated`);
