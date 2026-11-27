// Money and discount math. Every percentage on the site comes from these two
// functions, so a discount can never disagree with its two prices.

export function formatUSD(amount) {
  return "$" + amount.toFixed(2).replace(/\.00$/, "");
}

export function formatUSDExact(amount) {
  return "$" + amount.toFixed(2);
}

export function dollarsSaved(deal) {
  return Math.max(0, deal.usual - deal.sale);
}

export function discountPct(deal) {
  if (deal.usual <= 0) return 0;
  return Math.round((1 - deal.sale / deal.usual) * 100);
}
