// Проверка данных формы. Чистая функция: ничего не знает о DOM,
// поэтому её легко тестировать отдельно.

import { lines } from "./utils.js";

export const LIMITS = { title: 60, desc: 120, time: 20, tip: 160, kcalMax: 5000 };
const TYPES = ["smoothie", "poke", "other"];

/**
 * @param {Record<string,string>} raw      значения полей формы
 * @param {string[]} existingTitles        названия уже имеющихся рецептов
 * @returns {{ok: boolean, errors: Record<string,string>, value: object}}
 */
export function validateRecipe(raw, existingTitles = []) {
  const errors = {};
  const title = (raw.title ?? "").trim();
  const desc = (raw.desc ?? "").trim();
  const time = (raw.time ?? "").trim();
  const tip = (raw.tip ?? "").trim();
  const emoji = (raw.emoji ?? "").trim();
  const kcalRaw = String(raw.kcal ?? "").trim();
  const ingredients = lines(raw.ingredients);
  const steps = lines(raw.steps);
  const type = TYPES.includes(raw.type) ? raw.type : "other";

  if (!title) errors.title = "Введите название рецепта.";
  else if (title.length < 2) errors.title = "Название слишком короткое: нужно минимум 2 символа.";
  else if (title.length > LIMITS.title) errors.title = `Название слишком длинное: максимум ${LIMITS.title} символов.`;
  else if (existingTitles.some((t) => t.trim().toLowerCase() === title.toLowerCase()))
    errors.title = "Рецепт с таким названием уже есть.";

  let kcal = 0;
  if (kcalRaw) {
    kcal = Number(kcalRaw);
    if (!Number.isInteger(kcal) || kcal < 0 || kcal > LIMITS.kcalMax)
      errors.kcal = `Калории: целое число от 0 до ${LIMITS.kcalMax}.`;
  }

  if (time.length > LIMITS.time) errors.time = `Время: не больше ${LIMITS.time} символов.`;
  if (desc.length > LIMITS.desc) errors.desc = `Описание: не больше ${LIMITS.desc} символов.`;
  if (tip.length > LIMITS.tip) errors.tip = `Совет: не больше ${LIMITS.tip} символов.`;

  if (!ingredients.length) errors.ingredients = "Добавьте хотя бы один ингредиент (каждый с новой строки).";
  if (!steps.length) errors.steps = "Добавьте хотя бы один шаг приготовления (каждый с новой строки).";

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    value: { type, title, emoji, desc, time, kcal, ingredients, steps, tip },
  };
}
