// Contest ratings from zerotrac, cached for a day.
const URL_ = 'https://raw.githubusercontent.com/zerotrac/leetcode_problem_rating/main/ratings.txt';
const DAY = 86400000;

export function parseRatings(text) {
  const ratings = {};
  for (const line of text.split('\n').slice(1)) {
    const [rating, , , , slug] = line.split('\t');
    if (slug && Number(rating) > 0) ratings[slug] = Math.round(Number(rating));
  }
  return ratings;
}

export async function getRatings(storage, fetchFn = fetch, now = Date.now()) {
  const saved = await storage.get(['ratings', 'ratingsAt']);
  if (saved.ratings && now - saved.ratingsAt < DAY) return saved.ratings;
  try {
    const res = await fetchFn(URL_, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Ratings: ${res.status}`);
    const ratings = parseRatings(await res.text());
    if (Object.keys(ratings).length < 1000) throw new Error('Ratings file looks wrong');
    await storage.set({ ratings, ratingsAt: now });
    return ratings;
  } catch (e) {
    if (saved.ratings) return saved.ratings; // an old copy is better than none
    throw e;
  }
}
