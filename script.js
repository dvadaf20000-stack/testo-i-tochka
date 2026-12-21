/* ============================================================
   Тесто & Точка — интерактив лендинга
   ============================================================ */

document.documentElement.classList.add('js');

/* ---------- Тень шапки при прокрутке ---------- */

const header = document.querySelector('.site-header');

function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 20);
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

/* ---------- Мобильное меню ---------- */

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

function closeMenu() {
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Открыть меню');
}

menuToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
});

nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

document.addEventListener('click', (event) => {
  if (!nav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 900) closeMenu();
});

/* ---------- Модальное окно предзаказа ---------- */

const modal = document.getElementById('order-modal');
const dialog = modal.querySelector('.modal-dialog');
const formView = document.getElementById('form-view');
const successView = document.getElementById('success-view');
const orderForm = document.getElementById('order-form');
const productSelect = document.getElementById('order-product');
const successButton = successView.querySelector('button');

let lastFocusedElement = null;

function openModal(trigger) {
  lastFocusedElement = trigger || document.activeElement;

  const product = trigger && trigger.dataset.product;
  if (product) productSelect.value = product;

  formView.hidden = false;
  successView.hidden = true;

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');

  const firstField = formView.querySelector('input');
  if (firstField) firstField.focus();
}

function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');

  orderForm.reset();
  formView.hidden = false;
  successView.hidden = true;

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

document.querySelectorAll('[data-open-modal]').forEach((button) => {
  button.addEventListener('click', () => openModal(button));
});

document.querySelectorAll('[data-close-modal]').forEach((button) => {
  button.addEventListener('click', closeModal);
});

document.addEventListener('keydown', (event) => {
  if (!modal.classList.contains('open')) return;

  if (event.key === 'Escape') {
    closeModal();
    return;
  }

  if (event.key === 'Tab') {
    const focusable = Array.from(
      dialog.querySelectorAll('button, input, select, textarea, a[href]')
    ).filter((element) => !element.disabled && element.offsetParent !== null);

    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

orderForm.addEventListener('submit', (event) => {
  event.preventDefault();

  // Здесь заявка отправляется на сервер или в CRM.
  // Демо-версия показывает подтверждение без прямых контактов.
  formView.hidden = true;
  successView.hidden = false;
  successButton.focus();
});

/* ---------- Появление блоков при прокрутке ---------- */

const reveals = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  reveals.forEach((element) => observer.observe(element));
} else {
  reveals.forEach((element) => element.classList.add('is-visible'));
}
