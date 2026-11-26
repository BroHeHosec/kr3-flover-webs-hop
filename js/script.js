document.addEventListener('DOMContentLoaded', () => {
  // 1. Находим все нужные элементы на странице
  const searchInput = document.getElementById('searchInput');
  const sortPrice = document.getElementById('sortPrice');
  const sortQuantity = document.getElementById('sortQuantity');
  const sortType = document.getElementById('sortType');
  const productGrid = document.getElementById('productGrid');
  
  // Получаем массив всех карточек товаров
  const originalCards = Array.from(productGrid.querySelectorAll('.product-card'));

  // Функция, которая применяет все фильтры и сортировку
  function applyFilters() {
    // Получаем текущие значения фильтров
    const searchText = searchInput.value.toLowerCase().trim();
    const priceVal = sortPrice.value;
    const quantityVal = sortQuantity.value;
    const typeVal = sortType.value;

    // 1. ФИЛЬТРАЦИЯ (Поиск и тип цветка)
    originalCards.forEach(card => {
      const name = card.getAttribute('data-name').toLowerCase();
      const type = card.getAttribute('data-type');

      // Проверяем, совпадает ли текст поиска
      const matchesSearch = name.includes(searchText);
      // Проверяем, совпадает ли тип цветка (если выбрано не "все")
      const matchesType = (typeVal === 'all') || (type === typeVal);

      // Показываем или скрываем карточку
      if (matchesSearch && matchesType) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });

    // 2. СОРТИРОВКА (Применяем только к видимым карточкам)
    const visibleCards = originalCards.filter(card => !card.classList.contains('hidden'));

    // Сортировка по цене
    if (priceVal !== 'default') {
      visibleCards.sort((a, b) => {
        const priceA = parseInt(a.getAttribute('data-price'));
        const priceB = parseInt(b.getAttribute('data-price'));
        return priceVal === 'asc' ? priceA - priceB : priceB - priceA;
      });
    } 
    // Сортировка по количеству (если цена не выбрана)
    else if (quantityVal !== 'default') {
      visibleCards.sort((a, b) => {
        const qA = parseInt(a.getAttribute('data-quantity'));
        const qB = parseInt(b.getAttribute('data-quantity'));
        return quantityVal === 'asc' ? qA - qB : qB - qA;
      });
    }

    // 3. ПЕРЕРИСОВЫВАЕМ СЕТКУ В НУЖНОМ ПОРЯДКЕ
    // Очищаем контейнер и вставляем видимые карточки в новом порядке
    productGrid.innerHTML = '';
    visibleCards.forEach(card => productGrid.appendChild(card));
  }

  // 3. Вешаем обработчики событий на все элементы управления
  searchInput.addEventListener('input', applyFilters); // Срабатывает при каждом вводе буквы
  sortPrice.addEventListener('change', () => {
    // Если выбрали сортировку по цене, сбрасываем сортировку по количеству
    if (sortPrice.value !== 'default') sortQuantity.value = 'default';
    applyFilters();
  });
  sortQuantity.addEventListener('change', () => {
    // Если выбрали сортировку по количеству, сбрасываем сортировку по цене
    if (sortQuantity.value !== 'default') sortPrice.value = 'default';
    applyFilters();
  });
  sortType.addEventListener('change', applyFilters);
});

// =========================================
// ЛОГИКА ДЛЯ АККОРДЕОНА (Страница контактов)
// =========================================
document.addEventListener('DOMContentLoaded', () => {
  const faqItems = document.querySelectorAll('.faq-item');

  // Проверяем, есть ли на странице аккордеон, чтобы не было ошибок
  if (faqItems.length > 0) {
    faqItems.forEach(item => {
      const question = item.querySelector('.faq-question');
      
      question.addEventListener('click', () => {
        // Если нужно, чтобы открыт был только ОДИН вопрос одновременно, раскомментируйте код ниже:
        
        faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
          }
        });

        // Переключаем класс active у текущего вопроса
        item.classList.toggle('active');
      });
    });
  }
});

// =========================================
// 3. ЛОГИКА ВАЛИДАЦИИ ФОРМЫ ДОСТАВКИ
// =========================================
const deliveryForm = document.getElementById('deliveryForm');

if (deliveryForm) {
  deliveryForm.addEventListener('submit', function(e) {
    e.preventDefault(); // Останавливаем стандартную отправку
    
    let isValid = true;
    
    // Функция для проверки поля
    const validateField = (id, errorMessage) => {
      const field = document.getElementById(id);
      // Удаляем старую ошибку, если есть
      const existingError = field.parentElement.querySelector('.error-text');
      if (existingError) existingError.remove();
      
      if (!field.value.trim()) {
        field.classList.add('error');
        const errorEl = document.createElement('div');
        errorEl.className = 'error-text';
        errorEl.textContent = errorMessage;
        field.parentElement.appendChild(errorEl);
        isValid = false;
      } else {
        field.classList.remove('error');
      }
    };

    // Проверяем обязательные поля
    validateField('senderName', 'Пожалуйста, укажите ваше имя');
    validateField('senderPhone', 'Пожалуйста, укажите ваш телефон');
    validateField('recipientName', 'Пожалуйста, укажите имя получателя');
    validateField('recipientPhone', 'Пожалуйста, укажите телефон получателя');
    validateField('address', 'Пожалуйста, укажите адрес доставки');
    validateField('deliveryDate', 'Пожалуйста, выберите дату');
    validateField('deliveryTime', 'Пожалуйста, выберите время');

    // Дополнительная проверка даты (нельзя выбрать вчерашний день)
    const dateField = document.getElementById('deliveryDate');
    if (dateField.value) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selectedDate = new Date(dateField.value);
      
      if (selectedDate < today) {
        dateField.classList.add('error');
        const errorEl = document.createElement('div');
        errorEl.className = 'error-text';
        errorEl.textContent = 'Дата не может быть в прошлом';
        dateField.parentElement.appendChild(errorEl);
        isValid = false;
      }
    }

    // Если все поля заполнены верно
    if (isValid) {
      // Показываем сообщение об успехе
      document.getElementById('successMessage').style.display = 'block';
      
      // Очищаем форму
      deliveryForm.reset();
      
      // Скрываем сообщение через 5 секунд (опционально)
      setTimeout(() => {
        document.getElementById('successMessage').style.display = 'none';
      }, 5000);
    }
  });

  // Убираем ошибку при вводе текста
  const inputs = deliveryForm.querySelectorAll('.form-control');
  inputs.forEach(input => {
    input.addEventListener('input', function() {
      this.classList.remove('error');
      const existingError = this.parentElement.querySelector('.error-text');
      if (existingError) existingError.remove();
    });
  });
}