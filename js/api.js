// Работа с внешним REST API — TheMealDB (https://www.themealdb.com/api.php).
// Публичный API без регистрации; ключ в коде не нужен (тестовый ключ «1» входит в URL документации).
//
// Меры против лишних запросов:
//  • кэш результатов по тексту запроса (повторный поиск не ходит в сеть);
//  • отмена предыдущего запроса через AbortSignal — это делает вызывающий код.

import { safeImageUrl } from "./utils.js";

const BASE_URL = "https://www.themealdb.com/api/json/v1/1";
const cache = new Map();

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Преобразует ответ API в формат рецептов нашего приложения. */
export function mealToRecipe(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = (meal[`strIngredient${i}`] ?? "").trim();
    const measure = (meal[`strMeasure${i}`] ?? "").trim();
    if (name) ingredients.push(`${name}${measure ? " — " + measure : ""}`);
  }
  const steps = String(meal.strInstructions ?? "")
    .split(/\r?\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    id: `api-${meal.idMeal}`,
    type: "other",
    title: String(meal.strMeal ?? "Без названия").trim(),
    emoji: "🍽️",
    image: safeImageUrl(meal.strMealThumb),
    desc: [meal.strCategory, meal.strArea].filter(Boolean).join(" · "),
    time: "",
    kcal: 0,
    ingredients,
    steps: steps.length ? steps : ["Инструкция не указана."],
    tip: meal.strTags ? `Теги: ${String(meal.strTags).split(",").join(", ")}` : "",
    source: "TheMealDB",
  };
}

/**
 * Ищет рецепты по названию.
 * @param {string} query
 * @param {AbortSignal} [signal]
 * @returns {Promise<object[]>} массив рецептов (пустой, если ничего не найдено)
 * @throws {ApiError} при сетевой ошибке, HTTP-ошибке или некорректном ответе
 */
export async function searchMeals(query, signal) {
  const key = query.trim().toLowerCase();
  if (cache.has(key)) return cache.get(key);

  let response;
  try {
    response = await fetch(`${BASE_URL}/search.php?s=${encodeURIComponent(key)}`, { signal });
  } catch (err) {
    if (err.name === "AbortError") throw err; // отмену не считаем ошибкой
    throw new ApiError("Нет соединения с сервером рецептов. Проверьте интернет и попробуйте снова.");
  }
  if (!response.ok) throw new ApiError(`Сервер рецептов вернул ошибку ${response.status}.`, response.status);

  let data;
  try {
    data = await response.json();
  } catch {
    throw new ApiError("Сервер рецептов вернул некорректный ответ.");
  }

  const result = Array.isArray(data?.meals) ? data.meals.map(mealToRecipe) : [];
  cache.set(key, result);
  return result;
}
