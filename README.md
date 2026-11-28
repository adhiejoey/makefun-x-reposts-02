# makefun-x-reposts-02

[![make.fun bounty](https://make.fun/badge/makefun-x-reposts-02.svg)](https://make.fun/bounty/makefun-x-reposts-02)
[![rank](https://make.fun/badge/makefun-x-reposts-02/adhiejoey/makefun-x-reposts-02/rank.svg)](https://make.fun/bounty/makefun-x-reposts-02)
[![reward](https://make.fun/badge/makefun-x-reposts-02/adhiejoey/makefun-x-reposts-02/reward.svg)](https://make.fun/bounty/makefun-x-reposts-02)

Entry for the make.fun bounty **"Get the most reposts and likes on make.fun's newest X posts"** ($500 prize). The entry collects the 15 quote-posts published by [@wrjoey](https://x.com/WrJoey) on X, each quoting one of @makefunai's newest posts and carrying the play code `makefun-sherbet-hamlet-wren`. The list of posts lives in [`POSTS.json`](POSTS.json), and [`main.ts`](main.ts) validates that list — exactly 15 posts, every URL in the expected `x.com/WrJoey/status/...` shape, every quoted post in the `x.com/makefunai/status/...` shape, and the correct play code — then prints a summary.

## Run

```sh
node main.ts
```

No dependencies and no network calls — just Node 22 (or newer) and the files in this directory. The script exits `0` when every check passes and `1` with a clear error message when anything is wrong.
