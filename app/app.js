// Wires the Bargain Beacon page: reads the filter state from the address
// hash (so a filtered view is a shareable link), keeps the controls, the
// count line and the board in sync, and writes the state back to the hash.

import { CATEGORIES, DEALS, STORES } from "./deals.js";
import { DEFAULT_STATE, visibleDeals } from "./filters.js";
import { dollarsSaved } from "./money.js";
import { renderBoard, renderCount } from "./render.js";

const board = document.getElementById("board");
const countLine = document.getElementById("count-line");
const searchInput = document.getElementById("search");
const categoryRow = document.getElementById("category-row");
const storeSelect = document.getElementById("store-filter");
const discountSelect = document.getElementById("discount-filter");
const sortSelect = document.getElementById("sort");
const clearButton = document.getElementById("clear-filters");

const state = { ...DEFAULT_STATE };

function readHash() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  if (params.has("q")) state.query = params.get("q") || "";
  if (params.has("cat") && (params.get("cat") === "All" || CATEGORIES.includes(params.get("cat")))) {
    state.category = params.get("cat");
  }
  if (params.has("store") && (params.get("store") === "All" || STORES.includes(params.get("store")))) {
    state.store = params.get("store");
  }
  if (params.has("min")) {
    const min = Number(params.get("min"));
    if ([0, 20, 30, 50].includes(min)) state.minDiscount = min;
  }
  if (params.has("sort") && ["best", "save", "price-asc", "discount"].includes(params.get("sort"))) {
    state.sort = params.get("sort");
  }
}

function writeHash() {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minDiscount) params.set("min", String(state.minDiscount));
  if (state.sort !== "best") params.set("sort", state.sort);
  const hash = params.toString();
  history.replaceState(null, "", hash ? "#" + hash : window.location.pathname);
}

function buildCategoryChips() {
  const all = ["All", ...CATEGORIES];
  categoryRow.innerHTML = all
    .map(
      (cat) =>
        '<button type="button" class="chip" data-category="' +
        cat +
        '" aria-pressed="' +
        (cat === state.category) +
        '">' +
        cat +
        "</button>",
    )
    .join("");
}

function buildStoreOptions() {
  storeSelect.innerHTML = ["All", ...STORES]
    .map((store) => '<option value="' + store + '"' + (store === state.store ? " selected" : "") + ">" + (store === "All" ? "All stores" : store) + "</option>")
    .join("");
}

function syncControls() {
  searchInput.value = state.query;
  storeSelect.value = state.store;
  discountSelect.value = String(state.minDiscount);
  sortSelect.value = state.sort;
  categoryRow.querySelectorAll(".chip").forEach((chip) => {
    chip.setAttribute("aria-pressed", String(chip.dataset.category === state.category));
  });
}

function refresh(pushHash) {
  const shown = visibleDeals(DEALS, state);
  const savedTotal = shown.reduce((sum, deal) => sum + dollarsSaved(deal), 0);
  renderBoard(board, shown);
  renderCount(countLine, shown.length, DEALS.length, savedTotal);
  syncControls();
  if (pushHash) writeHash();
}

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  refresh(true);
});

categoryRow.addEventListener("click", (event) => {
  const chip = event.target.closest("[data-category]");
  if (!chip) return;
  state.category = chip.dataset.category;
  refresh(true);
});

storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  refresh(true);
});

discountSelect.addEventListener("change", () => {
  state.minDiscount = Number(discountSelect.value);
  refresh(true);
});

sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  refresh(true);
});

clearButton.addEventListener("click", () => {
  Object.assign(state, DEFAULT_STATE);
  refresh(true);
});

window.addEventListener("hashchange", () => {
  Object.assign(state, DEFAULT_STATE);
  readHash();
  refresh(false);
});

readHash();
buildCategoryChips();
buildStoreOptions();
refresh(false);
