// Filtering and sorting for the deal board. Pure functions over the deal
// list and a plain state object, so the board, the count line and the share
// link all agree with each other.

import { discountPct, dollarsSaved } from "./money.js";

export const DEFAULT_STATE = {
  query: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  sort: "best",
};

const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2 };

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  return deals.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountPct(deal) < state.minDiscount) return false;
    if (q) {
      const haystack = (deal.name + " " + deal.store + " " + deal.category).toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function sortDeals(deals, sort) {
  const list = deals.slice();
  if (sort === "save") {
    list.sort((a, b) => dollarsSaved(b) - dollarsSaved(a));
  } else if (sort === "price-asc") {
    list.sort((a, b) => a.sale - b.sale);
  } else if (sort === "discount") {
    list.sort((a, b) => discountPct(b) - discountPct(a) || dollarsSaved(b) - dollarsSaved(a));
  } else {
    // "best": real lows first, then biggest percentage, then biggest saving.
    list.sort(
      (a, b) =>
        VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] ||
        discountPct(b) - discountPct(a) ||
        dollarsSaved(b) - dollarsSaved(a),
    );
  }
  return list;
}

export function visibleDeals(deals, state) {
  return sortDeals(applyFilters(deals, state), state.sort);
}
