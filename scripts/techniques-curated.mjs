// Well-known problems whose write-ups don't name the technique. Add slugs here to extend a filter.
const list = (s) => s.trim().split(/\s+/);

export const CURATED = {
  'Dijkstra': list('network-delay-time path-with-minimum-effort swim-in-rising-water path-with-maximum-probability number-of-ways-to-arrive-at-destination find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance'),
  'Bellman-Ford': list('cheapest-flights-within-k-stops network-delay-time path-with-maximum-probability find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance'),
  'Floyd-Warshall': list('find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance course-schedule-iv evaluate-division'),
  'Multi-source BFS': list('rotting-oranges 01-matrix as-far-from-land-as-possible walls-and-gates map-of-highest-peak shortest-bridge'),
  'Topological sort (Kahn)': list('course-schedule course-schedule-ii alien-dictionary minimum-height-trees find-eventual-safe-states parallel-courses'),
  'Difference array': list('range-addition car-pooling corporate-flight-bookings shifting-letters-ii zero-array-transformation-i zero-array-transformation-ii'),
  'Sweep line': list('the-skyline-problem my-calendar-i my-calendar-ii my-calendar-iii meeting-rooms-ii rectangle-area-ii number-of-flowers-in-full-bloom perfect-rectangle'),
  'Contribution technique': list('sum-of-subarray-minimums sum-of-subarray-ranges sum-of-total-strength-of-wizards count-unique-characters-of-all-substrings-of-a-given-string total-appeal-of-a-string vowels-of-all-substrings number-of-submatrices-that-sum-to-target sum-of-all-odd-length-subarrays sum-of-subsequence-widths number-of-subsequences-that-satisfy-the-given-sum-condition sum-of-all-subset-xor-totals'),
  'Binary search on answer': list('koko-eating-bananas capacity-to-ship-packages-within-d-days split-array-largest-sum minimum-number-of-days-to-make-m-bouquets find-the-smallest-divisor-given-a-threshold magnetic-force-between-two-balls minimize-max-distance-to-gas-station find-k-th-smallest-pair-distance minimum-time-to-complete-trips maximum-candies-allocated-to-k-children minimum-limit-of-balls-in-a-bag kth-smallest-element-in-a-sorted-matrix minimize-maximum-of-array'),
  'Knapsack DP': list('partition-equal-subset-sum coin-change coin-change-ii target-sum last-stone-weight-ii ones-and-zeroes combination-sum-iv perfect-squares profitable-schemes'),
  'Tree DP / rerooting': list('house-robber-iii binary-tree-maximum-path-sum diameter-of-binary-tree sum-of-distances-in-tree minimum-height-trees binary-tree-cameras'),
  "Kadane's algorithm": list('maximum-subarray maximum-sum-circular-subarray maximum-product-subarray maximum-absolute-sum-of-any-subarray best-time-to-buy-and-sell-stock k-concatenation-maximum-sum'),
  'KMP': list('find-the-index-of-the-first-occurrence-in-a-string repeated-substring-pattern shortest-palindrome longest-happy-prefix'),
};
