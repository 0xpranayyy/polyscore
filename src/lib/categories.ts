const RULES: Array<[string, RegExp]> = [
  [
    "Sports",
    /nba|nfl|mlb|nhl|soccer|football|premier-league|la-liga|serie-a|bundesliga|champions-league|world-cup|fifa|uefa|tennis|ufc|mma|boxing|golf|f1|formula|olympic|cricket|goalscorer|super-bowl|grand-slam|wimbledon|epl-|ncaa|match|-vs-/i,
  ],
  [
    "Politics",
    /election|president|senate|congress|governor|primary|nominee|trump|biden|harris|parliament|minister|impeach|cabinet|mayor|vote|ballot|democrat|republican|geopolit|ceasefire|nato|sanction|\bwar\b|invade|invasion|military|missile|nuclear|\biran\b|israel|gaza|hamas|hezbollah|russia|ukraine|putin|zelensky|taiwan|khamenei|troops|airstrike|treaty|border/i,
  ],
  [
    "Crypto",
    /bitcoin|btc|ethereum|eth-|solana|crypto|token|airdrop|defi|nft|dogecoin|xrp|binance|coinbase|halving|satoshi|stablecoin/i,
  ],
  [
    "Economy",
    /fed|interest-rate|rate-cut|rate-hike|inflation|cpi|gdp|recession|unemployment|treasury|bank-of-england|ecb|jobs-report|tariff|stock|s-and-p|nasdaq|dow|earnings|ipo/i,
  ],
  [
    "Weather & Science",
    /temperature|weather|hurricane|earthquake|climate|rainfall|snow|heat|spacex|nasa|launch|rocket|asteroid|eclipse|pandemic|virus|vaccine/i,
  ],
  [
    "Entertainment",
    /oscar|grammy|emmy|box-office|movie|album|billboard|taylor-swift|celebrity|tv-show|bachelor|eurovision|time-person|spotify|youtube|mrbeast|game-award/i,
  ],
  [
    "Tech & AI",
    /openai|gpt|claude|anthropic|google|apple|tesla|twitter|-x-|meta|microsoft|nvidia|ai-|artificial-intelligence|iphone|chip|semiconductor|model-release/i,
  ],
];

export function categorize(slugOrTitle: string): string {
  for (const [category, re] of RULES) {
    if (re.test(slugOrTitle)) return category;
  }
  return "Other";
}
