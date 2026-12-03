document.addEventListener('DOMContentLoaded', () => {
  // =========================================
  // 1. КАТАЛОГ: поиск, сортировка, фильтрация
  // =========================================
  const searchInput = document.getElementById('searchInput');
  const sortPrice = document.getElementById('sortPrice');
  const sortQuantity = document.getElementById('sortQuantity');
  const sortType = document.getElementById('sortType');
  const productGrid = document.getElementById('productGrid');

  if (productGrid) {
    const originalCards = Array.from(productGrid.querySelectorAll('.product-card'));

    function applyFilters() {
      const searchText = (searchInput?.value || '').toLowerCase().trim();
      const priceVal = sortPrice?.value || 'default';
      const quantityVal = sortQuantity?.value || 'default';
      const typeVal = sortType?.value || 'all';

      originalCards.forEach(card => {
        const name = (card.getAttribute('data-name') || '').toLowerCase();
        const type = card.getAttribute('data-type') || '';
        const matchesSearch = name.includes(searchText);
        const matchesType = (typeVal === 'all') || (type === typeVal);
        card.classList.toggle('hidden', !(matchesSearch && matchesType));
      });

      const visibleCards = originalCards.filter(card => !card.classList.contains('hidden'));

      if (priceVal !== 'default') {
        visibleCards.sort((a, b) => {
          const priceA = parseInt(a.getAttribute('data-price'), 10);
          const priceB = parseInt(b.getAttribute('data-price'), 10);
          return priceVal === 'asc' ? priceA - priceB : priceB - priceA;
        });
      } else if (quantityVal !== 'default') {
        visibleCards.sort((a, b) => {
          const qA = parseInt(a.getAttribute('data-quantity'), 10);
          const qB = parseInt(b.getAttribute('data-quantity'), 10);
          return quantityVal === 'asc' ? qA - qB : qB - qA;
        });
      }

      productGrid.innerHTML = '';
      visibleCards.forEach(card => productGrid.appendChild(card));
    }

    searchInput?.addEventListener('input', applyFilters);
    sortPrice?.addEventListener('change', () => {
      if (sortPrice.value !== 'default') sortQuantity.value = 'default';
      applyFilters();
    });
    sortQuantity?.addEventListener('change', () => {
      if (sortQuantity.value !== 'default') sortPrice.value = 'default';
      applyFilters();
    });
    sortType?.addEventListener('change', applyFilters);
  }

  // =========================================
  // 2. АККОРДЕОН FAQ (aria-expanded + hidden)
  // =========================================
  const faqItems = document.querySelectorAll('.faq-item');
  if (faqItems.length > 0) {
    faqItems.forEach(item => {
      const question = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');
      if (!question || !answer) return;

      question.addEventListener('click', () => {
        const isOpen = item.classList.contains('active');

        // Закрываем все вопросы
        faqItems.forEach(otherItem => {
          otherItem.classList.remove('active');
          const q = otherItem.querySelector('.faq-question');
          const a = otherItem.querySelector('.faq-answer');
          if (q) q.setAttribute('aria-expanded', 'false');
          if (a) a.hidden = true;
        });

        // Открываем текущий, если он был закрыт
        if (!isOpen) {
          item.classList.add('active');
          question.setAttribute('aria-expanded', 'true');
          answer.hidden = false;
        }
      });
    });
  }

  // =========================================
  // 3. ВАЛИДАЦИЯ ФОРМЫ ДОСТАВКИ (с ARIA)
  // =========================================
  const deliveryForm = document.getElementById('deliveryForm');

  if (deliveryForm) {
    const validateField = (id, errorMessage) => {
      const field = document.getElementById(id);
      if (!field) return true;

      // Удаляем старую ошибку
      const existingError = field.parentElement.querySelector('.error-text');
      if (existingError) existingError.remove();
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');

      if (!field.value.trim()) {
        field.classList.add('error');
        field.setAttribute('aria-invalid', 'true');

        const errorEl = document.createElement('div');
        const errorId = `${id}-error`;
        errorEl.className = 'error-text';
        errorEl.id = errorId;
        errorEl.setAttribute('role', 'alert');
        errorEl.textContent = errorMessage;
        field.parentElement.appendChild(errorEl);

        field.setAttribute('aria-describedby', errorId);
        return false;
      }

      field.classList.remove('error');
      return true;
    };

    deliveryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      let isValid = true;

      isValid = validateField('senderName', 'Пожалуйста, укажите ваше имя') && isValid;
      isValid = validateField('senderPhone', 'Пожалуйста, укажите ваш телефон') && isValid;
      isValid = validateField('recipientName', 'Пожалуйста, укажите имя получателя') && isValid;
      isValid = validateField('recipientPhone', 'Пожалуйста, укажите телефон получателя') && isValid;
      isValid = validateField('address', 'Пожалуйста, укажите адрес доставки') && isValid;
      isValid = validateField('deliveryDate', 'Пожалуйста, выберите дату') && isValid;
      isValid = validateField('deliveryTime', 'Пожалуйста, выберите время') && isValid;

      // Проверка даты в прошлом
      const dateField = document.getElementById('deliveryDate');
      if (dateField && dateField.value) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const selectedDate = new Date(dateField.value);
        if (selectedDate < today) {
          dateField.classList.add('error');
          dateField.setAttribute('aria-invalid', 'true');

          let errorEl = dateField.parentElement.querySelector('.error-text');
          if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.className = 'error-text';
            errorEl.id = 'deliveryDate-error';
            errorEl.setAttribute('role', 'alert');
            dateField.parentElement.appendChild(errorEl);
          }
          errorEl.textContent = 'Дата не может быть в прошлом';
          dateField.setAttribute('aria-describedby', 'deliveryDate-error');
          isValid = false;
        }
      }

      if (isValid) {
        const success = document.getElementById('successMessage');
        if (success) {
          success.style.display = 'block';
          setTimeout(() => { success.style.display = 'none'; }, 5000);
        }
        deliveryForm.reset();
      }
    });

    // Сброс ошибки при вводе
    const inputs = deliveryForm.querySelectorAll('.form-control');
    inputs.forEach(input => {
      input.addEventListener('input', function () {
        this.classList.remove('error');
        this.removeAttribute('aria-invalid');
        const existingError = this.parentElement.querySelector('.error-text');
        if (existingError) existingError.remove();
        this.removeAttribute('aria-describedby');
      });
    });
  }
});