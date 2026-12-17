// Форма добавления рецепта: проверка ввода, сообщения об ошибках, черновик в sessionStorage.

import { state, persistUi } from "./state.js";
import { KEYS, load, save, remove } from "./storage.js";
import { validateRecipe } from "./validation.js";
import { addRecipe } from "./recipes.js";
import { render, showToast } from "./render.js";

const form = document.getElementById("add-form");
const dialog = document.getElementById("add-modal");

const rawValues = () => Object.fromEntries(new FormData(form).entries());

function showErrors(errors) {
  for (const field of form.elements) {
    if (!field.name) continue;
    const message = errors[field.name] || "";
    const holder = form.querySelector(`[data-error-for="${field.name}"]`);
    if (holder) holder.textContent = message;
    field.setAttribute("aria-invalid", message ? "true" : "false");
  }
}

function restoreDraft() {
  const draft = load(sessionStorage, KEYS.draft, null);
  if (!draft) return;
  for (const [name, value] of Object.entries(draft)) {
    if (form.elements[name]) form.elements[name].value = value;
  }
}

export function openAddDialog() {
  restoreDraft();
  showErrors({});
  dialog.showModal();
}

export function initAddForm() {
  let currentErrors = {};

  // черновик сохраняется при каждом вводе
  form.addEventListener("input", (e) => {
    save(sessionStorage, KEYS.draft, rawValues());
    if (e.target.name && currentErrors[e.target.name]) {
      delete currentErrors[e.target.name]; // убираем сообщение у поля, которое правят
      showErrors(currentErrors);
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const { ok, errors, value } = validateRecipe(rawValues(), state.recipes.map((r) => r.title));
    currentErrors = errors;
    showErrors(errors);
    if (!ok) {
      form.elements[Object.keys(errors)[0]]?.focus();
      return;
    }
    addRecipe(value);
    remove(sessionStorage, KEYS.draft);
    form.reset();
    currentErrors = {};
    dialog.close();
    // показываем новый рецепт: сбрасываем фильтры
    Object.assign(state.ui, { filter: "all", query: "" });
    document.getElementById("search").value = "";
    persistUi();
    render();
    showToast("Рецепт добавлен.");
  });
}
