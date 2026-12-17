// Отрисовка интерфейса: список карточек, окно рецепта, всплывающие сообщения.

import { state } from "./state.js";
import { filterAndSort } from "./filtering.js";
import { esc, TYPE_LABEL, DEFAULT_EMOJI } from "./utils.js";

const $ = (id) => document.getElementById(id);
const grid = $("grid");
const empty = $("empty");
const counter = $("counter");
const viewModal = $("view-modal");
const viewBody = $("view-body");
const toast = $("toast");

const meta = (r) => `
  ${r.time ? `<span>${esc(r.time)}</span>` : ""}
  ${r.kcal ? `<span>${esc(r.kcal)} ккал</span>` : ""}`;

const picture = (r) =>
  r.image
    ? `<img class="card__img" src="${esc(r.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`
    : `<div class="card__emoji">${esc(r.emoji || DEFAULT_EMOJI[r.type])}</div>`;

function cardHtml(r) {
  const fav = state.favs.has(r.id);
  return `
    <article class="card" data-id="${esc(r.id)}">
      <button class="fav-btn ${fav ? "is-on" : ""}" data-fav="${esc(r.id)}"
              aria-label="${fav ? "Убрать из избранного" : "В избранное"}">${fav ? "★" : "☆"}</button>
      ${picture(r)}
      <div class="card__tag">${TYPE_LABEL[r.type] || ""}</div>
      <h2 class="card__title">${esc(r.title)}</h2>
      <p class="card__desc">${esc(r.desc)}</p>
      <div class="card__meta">${meta(r)}</div>
    </article>`;
}

function emptyText() {
  if (state.ui.filter === "fav" && !state.ui.query.trim()) return "В избранном пока ничего нет. Нажмите ☆ на карточке рецепта.";
  if (state.ui.query.trim()) return `Ничего не найдено по запросу «${state.ui.query.trim()}».`;
  return "В этой категории пока нет рецептов.";
}

let lastHtml = null; // защита от лишних перерисовок: DOM трогаем, только если разметка изменилась

export function render() {
  const list = filterAndSort(state.recipes, state.favs, state.ui);
  const html = list.map(cardHtml).join("");
  if (html !== lastHtml) {
    grid.innerHTML = html;
    lastHtml = html;
  }
  empty.hidden = list.length > 0;
  empty.textContent = emptyText(); // textContent — запрос пользователя не интерпретируется как HTML
  counter.textContent = `Рецептов: ${list.length} из ${state.recipes.length}`;
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("is-active", t.dataset.filter === state.ui.filter));
  $("sort").value = state.ui.sort;
}

export function openRecipe(id) {
  const r = state.recipes.find((x) => x.id === id);
  if (!r) return;
  viewBody.innerHTML = `
    <div class="view__head">
      ${picture(r)}
      <h2>${esc(r.title)}</h2>
      <div class="card__meta" style="justify-content:center">
        <span>${TYPE_LABEL[r.type] || ""}</span>${meta(r)}
      </div>
    </div>
    <h3>Ингредиенты</h3>
    <ul>${r.ingredients.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    <h3>Приготовление</h3>
    <ol>${r.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
    ${r.tip ? `<p class="view__tip">${esc(r.tip)}</p>` : ""}
    ${r.source ? `<p class="view__source">Источник: ${esc(r.source)}</p>` : ""}
    <div class="view__actions">
      <button class="btn btn--danger" data-delete="${esc(r.id)}">Удалить рецепт</button>
      <button class="btn" data-close>Закрыть</button>
    </div>`;
  viewModal.showModal();
}

let toastTimer;
export function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2800);
}
