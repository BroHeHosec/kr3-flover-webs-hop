// =========================================
// ПЗ №15. Переменные, типы, функции, безопасный вывод
// =========================================

// 1. Переменные разных типов
const shopName = "Flora";              // string
const deliveryFreeFrom = 5000;         // number
const isShopOpen = true;               // boolean
const workingHours = { open: "09:00", close: "21:00" }; // object

// 2. Демонстрационный товар (объект)
const product = {
  id: 1,
  title: "Нежность",
  price: 3500,
  quantity: 15,
  discountPercent: 10,
  description: "15 пионовидных роз в пастельной упаковке с зеленью и фирменной лентой."
};

// =========================================
// 3. Функции
// =========================================

/** Форматирование цены: 3500 -> "3 500 ₽" */
function formatPrice(value) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "—";
  }
  return value.toLocaleString("ru-RU") + " ₽";
}

/** Расчёт скидки: возвращает итоговую цену и размер скидки */
function calculateDiscount(price, percent) {
  const safePrice = Number(price);
  const safePercent = Number(percent);
  if (safePrice <= 0 || safePercent < 0 || safePercent > 100) {
    return { finalPrice: safePrice, discountAmount: 0 };
  }
  const discountAmount = (safePrice * safePercent) / 100;
  const finalPrice = safePrice - discountAmount;
  return { finalPrice, discountAmount };
}

/** Статус товара по количеству (логические операторы) */
function getProductStatus(quantity) {
  const qty = Number(quantity);
  if (qty <= 0) return "Нет в наличии";
  if (qty < 10) return "Мало на складе";
  return "В наличии";
}

/** Краткое описание (строковые операции) */
function getShortDescription(text, maxLength = 50) {
  const safeText = String(text || "").trim();
  if (safeText.length <= maxLength) return safeText;
  return safeText.slice(0, maxLength).trimEnd() + "…";
}

/** Безопасный вывод: экранирование HTML (защита от XSS) */
function escapeHtml(str) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  };
  return String(str).replace(/[&<>"']/g, (ch) => map[ch]);
}

// =========================================
// 4. Демонстрация работы: операторы + console.log
// =========================================

// Арифметические операторы
const total = product.price * product.quantity; // 3500 * 15
const withDiscount = calculateDiscount(product.price, product.discountPercent);

// Сравнительные операторы
const isFreeDelivery = total >= deliveryFreeFrom;
const hasDiscount = product.discountPercent > 0;

// Логические операторы
const canOrder = product.quantity > 0 && isShopOpen;

// Вывод результатов в консоль
console.log("=== ПЗ №15: отчёт по товару ===");
console.log("Магазин:", shopName);
console.log("Товар:", product.title);
console.log("Цена:", formatPrice(product.price));
console.log("Скидка:", product.discountPercent + "%");
console.log("Цена со скидкой:", formatPrice(withDiscount.finalPrice));
console.log("Сумма скидки:", formatPrice(withDiscount.discountAmount));
console.log("Статус:", getProductStatus(product.quantity));
console.log("Краткое описание:", getShortDescription(product.description, 40));
console.log("Бесплатная доставка:", isFreeDelivery ? "да" : "нет");
console.log("Есть скидка:", hasDiscount);
console.log("Можно заказать:", canOrder);
console.log("Безопасный вывод:", escapeHtml("<script>alert('xss')</script>"));

// Экспорт для использования в других файлах
window.FloraProducts = {
  formatPrice,
  calculateDiscount,
  getProductStatus,
  getShortDescription,
  escapeHtml,
  product
};