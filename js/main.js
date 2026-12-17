// Точка входа: подключает модули и навешивает обработчики событий.

import { state, persistUi } from "./state.js";
import { render, openRecipe } from "./render.js";
import { deleteRecipe, toggleFav, resetToDefaults } from "./recipes.js";
import { initAddForm, openAddDialog } from "./add-form.js";
import { initOnline, openOnlineDialog } from "./online.js";
import { debounce } from "./utils.js";

const $ = (id) => document.getElementById(id);

function updateUi(patch) {
  Object.assign(state.ui, patch);
  persistUi();
  render();
}

// Клики по карточкам — делегирование: один обработчик на весь список.
$("grid").addEventListener("click", (e) => {
  const fav = e.target.closest("[data-fav]");
  if (fav) return toggleFav(fav.dataset.fav);
  const card = e.target.closest(".card");
  if (card) openRecipe(card.dataset.id);
});

$("view-body").addEventListener("click", (e) => {
  const del = e.target.closest("[data-delete]");
  if (del && deleteRecipe(del.dataset.delete)) $("view-modal").close();
});

document.querySelectorAll(".tab").forEach((tab) =>
  tab.addEventListener("click", () => updateUi({ filter: tab.dataset.filter }))
);

$("sort").addEventListener("change", (e) => updateUi({ sort: e.target.value }));

// Поиск: перерисовка не на каждую букву, а когда пользователь сделал паузу.
$("search").value = state.ui.query;
const applySearch = debounce((value) => updateUi({ query: value }), 200);
$("search").addEventListener("input", (e) => applySearch(e.target.value));

$("add-btn").addEventListener("click", openAddDialog);
$("online-btn").addEventListener("click", openOnlineDialog);
$("reset-btn").addEventListener("click", resetToDefaults);

// Закрытие окон: кнопки с data-close и клик по затемнённому фону.
document.addEventListener("click", (e) => {
  const closer = e.target.closest("[data-close]");
  if (closer) return closer.closest("dialog").close();
  if (e.target.tagName === "DIALOG") {
    const r = e.target.getBoundingClientRect();
    const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (outside) e.target.close();
  }
});

initAddForm();
initOnline();
render();
