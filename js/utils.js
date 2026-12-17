// Небольшие чистые функции без обращения к DOM и хранилищам.

/** Экранирует символы, опасные для вставки в HTML (защита от XSS). */
export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** Разбивает многострочный текст на непустые строки без лишних пробелов. */
export const lines = (text) =>
  String(text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);

/** Откладывает вызов функции, пока пользователь не перестанет вводить текст. */
export function debounce(fn, delay = 300) {
  let timer;
  const wrapped = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
  wrapped.cancel = () => clearTimeout(timer);
  return wrapped;
}

/** Пропускает только безопасные https-ссылки на изображения. */
export function safeImageUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}

export const TYPE_LABEL = { smoothie: "Смузи", poke: "Покебоул", other: "Другое" };
export const DEFAULT_EMOJI = { smoothie: "🥤", poke: "🍣", other: "🍽️" };
