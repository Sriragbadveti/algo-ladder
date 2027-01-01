# AlgoLadder

Personal rated LeetCode practice, plus a Chrome extension that pushes accepted solutions to
[Daily-DSA](https://github.com/Sriragbadveti/Daily-DSA).

- The extension shows each contest problem's rating on leetcode.com.
- Pick techniques or topics (with LeetCode-style filters), or get a random problem. Technique tags come from the write-ups in [doocs/leetcode](https://github.com/doocs/leetcode) (CC BY-SA 4.0) plus a short hand-made list, so they are not exhaustive.
- "Pick one for me": timed, Elo-rated practice near your level.
- Solved problems and streak come from the Daily-DSA repo. No login or database.

Rating, timer and manual ticks are stored in your browser only.

## Install the extension

1. Disable LeetHub in `chrome://extensions` (or `brave://extensions`), otherwise both push.
2. Download this repo (Code → Download ZIP) and unzip it somewhere permanent.
3. On the extensions page turn on **Developer mode**, click **Load unpacked**, choose the `extension` folder.
4. Create a token: GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token.
   Repository access: **Only select repositories → Daily-DSA**. Permissions: **Contents → Read and write**.
5. Click the extension's icon, paste the token, **Save and test**.
6. Refresh any open LeetCode tab, then submit. A green "Pushed" message appears on success.

## Develop

    npm install
    npm run dev
    npm test
    npm run data   # refresh problem list (also runs weekly in GitHub Actions)

## Credits

Problem data: [Zanger67/leetcode-question-data](https://github.com/Zanger67/leetcode-question-data).
Ratings: [zerotrac/leetcode_problem_rating](https://github.com/zerotrac/leetcode_problem_rating).
