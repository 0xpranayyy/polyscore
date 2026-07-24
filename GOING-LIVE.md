# Going live for real: entity formation & finding a lending partner

Neither of these is something code can do — they're decisions and
relationships. This is a plain explanation of what each actually involves,
not a recommendation to do either right now.

## 1. Forming a legal entity

**Do you need one yet?** Not to keep running this as-is. You need one the
moment: someone pays you (API billing, a "Pro" tier), you want liability
separated from your personal assets, or a real counterparty (a lending
protocol, an investor) wants to sign a contract with an entity, not a person.

### The options, roughly cheapest to most involved

| Option | What it is | Cost (US, ballpark) | When it fits |
|---|---|---|---|
| **Stay informal** | You, as an individual, operating a website | $0 | Exactly where this is today. Fine until money or contracts are involved. |
| **Single-member LLC** | Limited liability, minimal paperwork, "pass-through" taxes (profit/loss flows to your personal return) | $50–500 state filing + ~$100–300/yr registered agent | The standard choice for a solo or small-team project that wants liability protection without VC ambitions. |
| **Delaware C-Corp** | The standard structure for anything that will raise investment or issue equity to cofounders/employees | $500–2,000+ to set up properly, ongoing franchise tax and compliance | Only worth it once you're actually raising money or bringing on cofounders with equity. Premature before that. |

**Practical path if you go the LLC route:** a formation service (Stripe
Atlas, Clerky, or your state's own online filing — cheapest but more manual)
handles the paperwork; you'll also want an EIN (free, directly from the
IRS) and a business bank account. A lawyer isn't strictly required to form
an LLC, but is worth it once real Terms of Service enforceability or
liability exposure matters.

### The regulatory question nobody's answered yet

"Credit scoring" language is not neutral in the US — the Fair Credit
Reporting Act (FCRA) regulates "consumer reports" used to make credit
decisions about *individuals*. Whether a public-wallet reputation score
counts is genuinely untested; wallets aren't identified people, but if a
protocol used this score to gate a loan to a person, that line gets blurry
fast. **This needs an actual lawyer's read before any real lending
integration** — not a guess from me. Flagging it honestly is the right
amount of action to take on it right now; hiring counsel is the right next
action, not something to skip.

## 2. Finding a real lending-protocol partner

This is business development, not engineering. What it actually takes:

1. **Evidence the score means something.** [research/BACKTEST.md](research/BACKTEST.md)
   is a start, not a finish — it currently shows no statistically
   significant predictive power at n=25. A protocol integrating an external
   trust signal will ask "does this work?" before "can we integrate it?" —
   growing that backtest sample is the highest-leverage thing to do before
   approaching anyone.
2. **A protocol with a reason to want this.** Established lending protocols
   (Aave, Morpho, etc.) have their own risk models and little incentive to
   bolt on an unproven external score. Realistic first targets are smaller,
   newer, or Polymarket-adjacent protocols looking for a differentiator —
   or building a demo integration yourself (a reference lending calculator,
   already sketched as illustrative UI on the landing page) to show rather
   than pitch.
3. **A relationship, found the normal way** — DeFi lending protocol
   Discords/forums, Polygon or Polymarket-ecosystem hackathons, direct
   outreach to a protocol's team. There's no shortcut here I can execute
   for you; this is networking and pitching, done by a person.

**Honest sequencing:** step 1 (grow the backtest, find real signal or
confirm there isn't one) is worth doing before step 2 — walking into a
partner conversation with "here's proof this predicts behavior" is a
different pitch than "here's a score we built."
