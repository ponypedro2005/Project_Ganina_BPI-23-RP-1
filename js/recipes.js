// Операции над коллекцией рецептов: добавить, удалить, избранное, сброс.
// Каждая операция меняет state, сохраняет его в localStorage и перерисовывает список.

import { state, persistRecipes, persistFavs, resetState } from "./state.js";
import { render, showToast } from "./render.js";

function commit() {
  const ok = persistRecipes() && persistFavs();
  if (!ok) showToast("Не удалось сохранить данные: хранилище браузера недоступно или переполнено.");
  render();
}

export const hasRecipe = (id) => state.recipes.some((r) => r.id === id);

export function addRecipe(recipe) {
  const full = { id: "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...recipe };
  state.recipes.unshift(full);
  commit();
  return full;
}

export function deleteRecipe(id) {
  const r = state.recipes.find((x) => x.id === id);
  if (!r) return false;
  if (!confirm(`Удалить рецепт «${r.title}»? Это действие нельзя отменить.`)) return false;
  state.recipes = state.recipes.filter((x) => x.id !== id);
  state.favs.delete(id);
  commit();
  showToast("Рецепт удалён.");
  return true;
}

export function toggleFav(id) {
  state.favs.has(id) ? state.favs.delete(id) : state.favs.add(id);
  commit();
}

export function resetToDefaults() {
  if (!confirm("Заменить все рецепты стандартными? Добавленные вами рецепты будут удалены.")) return;
  resetState();
  commit();
  showToast("Стандартные рецепты восстановлены.");
}
