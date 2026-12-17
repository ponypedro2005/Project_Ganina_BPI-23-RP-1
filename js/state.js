// Состояние приложения и его сохранение в браузере.
// Все модули импортируют один и тот же объект state, поэтому видят актуальные данные.

import { DEFAULT_RECIPES } from "./data.js";
import { KEYS, load, save } from "./storage.js";

const storedRecipes = load(localStorage, KEYS.recipes, null);

export const state = {
  recipes: Array.isArray(storedRecipes) ? storedRecipes : structuredClone(DEFAULT_RECIPES),
  favs: new Set(load(localStorage, KEYS.favs, [])),
  ui: { filter: "all", query: "", sort: "new", ...load(sessionStorage, KEYS.ui, {}) },
};

// Каждая функция возвращает true, если данные удалось записать.
export const persistRecipes = () => save(localStorage, KEYS.recipes, state.recipes);
export const persistFavs = () => save(localStorage, KEYS.favs, [...state.favs]);
export const persistUi = () => save(sessionStorage, KEYS.ui, state.ui);

if (!Array.isArray(storedRecipes)) persistRecipes(); // первый запуск: кладём стандартные рецепты

export function resetState() {
  state.recipes = structuredClone(DEFAULT_RECIPES);
  state.favs = new Set();
}
