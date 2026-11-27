// Renders deal cards and the board into the page. No network, no templates
// from elsewhere: every card is built from one deal object.

import { VERDICT_LABELS } from "./deals.js";
import { discountPct, dollarsSaved, formatUSD, formatUSDExact } from "./money.js";

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderDealCard(deal) {
  const pct = discountPct(deal);
  const saved = dollarsSaved(deal);
  const verdictLabel = VERDICT_LABELS[deal.verdict] || deal.verdict;
  return (
    '<article class="card" data-id="' +
    escapeHtml(deal.id) +
    '">' +
    '<div class="card-top"><span class="store-chip">' +
    escapeHtml(deal.store) +
    '</span><span class="discount-badge">-' +
    pct +
    '%</span></div>' +
    '<p class="card-category">' +
    escapeHtml(deal.category) +
    "</p>" +
    '<h3 class="card-name">' +
    escapeHtml(deal.name) +
    "</h3>" +
    '<p class="card-price"><span class="sale-price">' +
    formatUSDExact(deal.sale) +
    '</span> <span class="usual-price"><s>' +
    formatUSDExact(deal.usual) +
    "</s></span></p>" +
    '<p class="card-save">You save ' +
    formatUSD(saved) +
    "</p>" +
    '<p class="verdict verdict-' +
    escapeHtml(deal.verdict) +
    '">' +
    escapeHtml(verdictLabel) +
    "</p>" +
    '<p class="card-evidence">' +
    escapeHtml(deal.evidence) +
    "</p>" +
    '<p class="card-checked">Checked ' +
    escapeHtml(deal.checked) +
    " · Source: " +
    escapeHtml(deal.source) +
    "</p>" +
    '<a class="card-link" href="' +
    escapeHtml(deal.url) +
    '" target="_blank" rel="noopener">View at ' +
    escapeHtml(deal.store) +
    " &rarr;</a>" +
    "</article>"
  );
}

export function renderBoard(container, deals) {
  if (deals.length === 0) {
    container.innerHTML =
      '<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>';
    return;
  }
  container.innerHTML = deals.map(renderDealCard).join("");
}

export function renderCount(element, shown, total, savedTotal) {
  element.textContent =
    shown +
    " of " +
    total +
    " deals · " +
    formatUSD(savedTotal) +
    " total savings if you bought one of each";
}
