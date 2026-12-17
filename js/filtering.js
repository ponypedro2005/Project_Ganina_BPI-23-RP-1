// Фильтрация, поиск и сортировка списка рецептов (чистая функция, без DOM).

const byKcal = (dir) => (a, b) => {
  // рецепты без указанных калорий (0) всегда внизу списка
  if (!a.kcal && !b.kcal) return 0;
  if (!a.kcal) return 1;
  if (!b.kcal) return -1;
  return dir * (a.kcal - b.kcal);
};

const SORTERS = {
  new: null, // порядок добавления: новые первыми
  title: (a, b) => a.title.localeCompare(b.title, "ru"),
  "kcal-asc": byKcal(1),
  "kcal-desc": byKcal(-1),
};

export function filterAndSort(recipes, favs, ui) {
  const q = (ui.query ?? "").trim().toLowerCase();
  const list = recipes.filter((r) => {
    if (ui.filter === "fav" && !favs.has(r.id)) return false;
    if (["smoothie", "poke", "other"].includes(ui.filter) && r.type !== ui.filter) return false;
    if (!q) return true;
    return [r.title, r.desc, ...r.ingredients].join(" ").toLowerCase().includes(q);
  });
  const sorter = SORTERS[ui.sort];
  return sorter ? [...list].sort(sorter) : list;
}
