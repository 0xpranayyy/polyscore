# Backtest: does PolyScore predict subsequent trader performance?

**Run date:** 2026-07-17 · **Result: inconclusive — not statistically
significant either way.** This is a real, honest finding, not a placeholder.
Scripts and raw output are in this directory so anyone can reproduce or
extend it.

## Question

A reputation score is only useful for underwriting if a high score *today*
predicts *future* good behavior. Nothing before this had ever checked that —
the scoring engine was well-reasoned but unvalidated.

## Method

For each candidate wallet:

1. Split its trading history at `T = firstActivityTs + 60% × (now − firstActivityTs)`.
2. Compute **score-at-T** using only activity up to `T` — reusing the real
   production scoring engine (`buildProfile` from `src/lib/scoring.ts`), not
   a reimplementation.
3. Measure **actual subsequent performance** using only activity strictly
   after `T`: net realized cash flow, and win rate on markets that resolved
   after `T` (so no outcome used was knowable at scoring time).
4. Correlate score-at-T against both.

Two leakage traps were deliberately closed:

- **Price leakage**: the as-of-`T` score uses `portfolioValue = 0` and
  excludes any position whose market hadn't resolved by `T` yet, rather than
  using today's mark-to-market value or today's resolution outcome for a
  market that resolved after `T`.
- **Truncation leakage**: Polymarket's activity API caps pagination at 3,500
  events. For high-frequency wallets, the "first" event in a capped fetch is
  not the wallet's true first-ever trade — it's just the oldest event still
  inside the window. Any wallet whose fetch hit that cap was excluded
  entirely rather than scored against a wrong `firstTs`. **This eliminated
  13 of the top 14 wallets by lifetime PnL** — the leaderboard is dominated
  by wallets with more than 3,500 lifetime trades (bots or market makers),
  which is itself a useful thing to know.

## Wallet selection

Candidates need to be old enough to split meaningfully *and* low-enough
activity to avoid the truncation trap — the opposite profile from
"leaderboard whale." `find-wallets.mjs` funnels Polymarket's leaderboard
(paged past its 50-per-request cap) through a cheap single-page activity
check, then a first-activity-timestamp check, landing on wallets with
&ge;60 days of age and &ge;20 lifetime events. 38 qualified out of the top
600 leaderboard entries; 25 had enough events on both sides of the split to
compute both metrics.

## Results (n=25, single run)

| Metric | Pearson r | n | t-stat | Significant at p<0.05? |
|---|---|---|---|---|
| score-at-T vs. subsequent net cash flow | 0.111 | 25 | 0.54 | **No** (need \|t\|>2.07) |
| score-at-T vs. subsequent win rate | −0.233 | 20 | −1.02 | **No** (need \|t\|>2.10) |

Tier comparison (above vs. below median score-at-T, n=13 vs. n=12): the
above-median group averaged −$19,470 subsequent cash flow vs. −$106,843 for
the below-median group — directionally in the hoped-for direction, but with
this sample size that gap is well within noise.

**Conclusion: this run does not find statistically significant evidence
that PolyScore predicts subsequent performance. It also does not find
evidence that it doesn't.** n=25 is too small to detect anything but a very
large effect. Read this as "unvalidated, here's the honest attempt," not as
either a pass or a fail.

## Why the result is this noisy, and what would tighten it

- **Sample size.** 25–38 wallets is small for a correlation study. Getting
  to n=100+ needs either a much deeper leaderboard sweep or accepting
  shorter-history wallets (weakening the split further).
- **Test-window length varies wildly** (2–239 days across the sample) —
  short windows make "subsequent cash flow" mostly noise (a good trader
  holding unresolved positions at the end of a short window looks identical
  to a bad one in raw cash-flow terms).
- **Cash flow is a blunt instrument.** It doesn't distinguish "lost money"
  from "has money tied up in positions that haven't resolved yet." A metric
  based on resolved-market outcomes only (like the win-rate one) is cleaner
  but has a smaller usable sample (n=20, and many wallets have single-digit
  resolved counts in their test window).
- **One run, no cross-validation.** This is a single 60/40 split. A more
  rigorous version would do this across multiple split points per wallet
  and report the distribution, not one number.

## Do not p-hack this

The honest move here was to fix two real methodology bugs (leakage,
truncation) that were *biasing the result toward finding a signal that
wasn't there*, then report what was left — not to keep tuning the split
ratio or the metric until a correlation appeared. A future pass should add
sample size, not adjust the method until the answer looks better.

## Reproduce it

```bash
node research/find-wallets.mjs > research/candidates.json   # ~2 min, ~1300 requests
npx tsx research/backtest.mjs > research/backtest-results-$(date +%F).json
```
