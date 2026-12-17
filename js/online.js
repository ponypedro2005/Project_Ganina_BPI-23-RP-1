// Поиск рецептов во внешнем API и добавление найденных в свою книгу.
// Интерфейс в одном из состояний: подсказка → загрузка → результаты / ничего не найдено / ошибка.

import { searchMeals } from "./api.js";
import { addRecipe, hasRecipe } from "./recipes.js";
import { showToast } from "./render.js";
import { esc, debounce } from "./utils.js";

const dialog = document.getElementById("online-modal");
const input = document.getElementById("online-input");
const box = document.getElementById("online-results");
const searchForm = document.getElementById("online-form");

let controller = null; // для отмены устаревшего запроса
let found = new Map(); // id → рецепт из последнего ответа
let lastQuery = "";

const views = {
  idle: () => `<p class="online__hint">Введите название блюда <b>на английском</b>, например <i>chicken</i>, <i>pasta</i> или <i>cake</i>.</p>`,
  loading: () => `<p class="online__state" role="status"><span class="spinner" aria-hidden="true"></span> Загрузка…</p>`,
  empty: (q) => `<p class="online__state">Ничего не найдено по запросу «${esc(q)}». Попробуйте другое название.</p>`,
  error: (msg) => `<div class="online__state online__state--error" role="alert">
      <p>${esc(msg)}</p><button class="btn" data-retry>Повторить</button></div>`,
  results: (list) =>
    `<ul class="online__list">${list
      .map(
        (r) => `<li class="online__item">
          ${r.image ? `<img src="${esc(r.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" />` : ""}
          <div class="online__info"><strong>${esc(r.title)}</strong><span>${esc(r.desc)}</span></div>
          <button class="btn btn--primary" data-import="${esc(r.id)}" ${hasRecipe(r.id) ? "disabled" : ""}>
            ${hasRecipe(r.id) ? "Уже в книге" : "Добавить"}</button></li>`
      )
      .join("")}</ul>`,
};

const show = (name, arg) => (box.innerHTML = views[name](arg));

async function run(query) {
  lastQuery = query;
  controller?.abort(); // предыдущий запрос больше не нужен
  const mine = (controller = new AbortController());
  show("loading");
  try {
    const list = await searchMeals(query, mine.signal);
    if (controller !== mine) return; // пока ждали, запустили более новый запрос
    found = new Map(list.map((r) => [r.id, r]));
    list.length ? show("results", list) : show("empty", query);
  } catch (err) {
    if (err.name === "AbortError" || controller !== mine) return;
    show("error", err.message || "Не удалось получить данные.");
  }
}

function startSearch(immediate) {
  const q = input.value.trim();
  if (q.length < 2) {
    controller?.abort();
    show("idle");
    return;
  }
  immediate ? run(q) : debouncedRun(q);
}
const debouncedRun = debounce(run, 400); // не отправляем запрос на каждую набранную букву

export function openOnlineDialog() {
  if (!box.innerHTML.trim()) show("idle");
  dialog.showModal();
  input.focus();
}

export function initOnline() {
  input.addEventListener("input", () => startSearch(false));
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    debouncedRun.cancel();
    startSearch(true);
  });
  box.addEventListener("click", (e) => {
    if (e.target.closest("[data-retry]")) return run(lastQuery);
    const btn = e.target.closest("[data-import]");
    if (!btn) return;
    const recipe = found.get(btn.dataset.import);
    if (!recipe || hasRecipe(recipe.id)) return;
    addRecipe(structuredClone(recipe));
    btn.disabled = true;
    btn.textContent = "Уже в книге";
    showToast("Рецепт добавлен в вашу книгу.");
  });
}
