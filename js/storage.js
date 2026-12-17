// Низкоуровневая работа с Web Storage.
// localStorage   — данные, которые должны жить долго (рецепты, избранное);
// sessionStorage — состояние интерфейса и черновик формы (до закрытия вкладки).

export const KEYS = {
  recipes: "recipebook.recipes",
  favs: "recipebook.favs",
  ui: "recipebook.ui",
  draft: "recipebook.draft",
};

/** Читает и разбирает JSON. При ошибке или отсутствии значения возвращает fallback. */
export function load(storage, key, fallback) {
  try {
    const raw = storage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/** Записывает значение как JSON. Возвращает false, если сохранить не удалось. */
export function save(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function remove(storage, key) {
  try {
    storage.removeItem(key);
  } catch {
    /* хранилище недоступно — удалять нечего */
  }
}
