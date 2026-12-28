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
const phoneInput = document.getElementById('order-phone');
const successButton = successView.querySelector('button');

let lastFocusedElement = null;

// В поле телефона разрешаем только цифры и символы формата +7 (999) 123-45-67
if (phoneInput) {
  const disallowedPhoneChars = /[^\d+\-() ]/g;

  phoneInput.addEventListener('input', () => {
    const caret = phoneInput.selectionStart;
    const beforeCaret = phoneInput.value.slice(0, caret);
    const cleaned = phoneInput.value.replace(disallowedPhoneChars, '');

    if (cleaned !== phoneInput.value) {
      phoneInput.value = cleaned;
      const nextCaret = beforeCaret.replace(disallowedPhoneChars, '').length;
      phoneInput.setSelectionRange(nextCaret, nextCaret);
    }
  });
}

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

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-open-modal]');
  if (!trigger) return;
  // Элементы, которые только закрывают модалку, не должны открывать её
  if (trigger.hasAttribute('data-close-modal')) return;
  event.preventDefault();
  openModal(trigger);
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

/* ---------- Звуки интерфейса ---------- */

const soundToggle = document.querySelector('.sound-toggle');
const SOUND_KEY = 'tt-sound-enabled';

function readSoundPreference() {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch (error) {
    return true;
  }
}

function writeSoundPreference(enabled) {
  try {
    localStorage.setItem(SOUND_KEY, enabled ? 'on' : 'off');
  } catch (error) {
    // localStorage может быть недоступен (приватный режим) — настройка действует в рамках текущей сессии
  }
}

let soundEnabled = readSoundPreference();
let audioCtx = null;

function ensureAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  try {
    if (!audioCtx) audioCtx = new AudioContextClass();
    return audioCtx;
  } catch (error) {
    return null;
  }
}

function setSoundEnabled(enabled) {
  soundEnabled = enabled;
  writeSoundPreference(enabled);
  if (!soundToggle) return;
  soundToggle.setAttribute('aria-pressed', String(enabled));
  soundToggle.setAttribute('aria-label', enabled ? 'Выключить звук' : 'Включить звук');
  soundToggle.setAttribute('title', enabled ? 'Выключить звук' : 'Включить звук');
}

function playTone(ctx, { frequency, duration, type = 'sine', volume = 0.12, when = 0, slideTo = null }) {
  if (!ctx) return;

  try {
    const start = ctx.currentTime + when;
    const end = start + duration;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(slideTo, end);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(end + 0.02);
  } catch (error) {
    // Звук не критичен для работы интерфейса
  }
}

function playSound(name) {
  if (!soundEnabled) return;

  try {
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const play = () => {
      switch (name) {
        case 'order':
          // Тёплый подтверждающий звук для предзаказа
          playTone(ctx, { frequency: 523.25, duration: 0.16, type: 'sine', volume: 0.11, when: 0 });
          playTone(ctx, { frequency: 783.99, duration: 0.22, type: 'sine', volume: 0.1, when: 0.11 });
          break;
        case 'assortment':
          // Мягкий щелчок-переход к ассортименту
          playTone(ctx, { frequency: 420, duration: 0.09, type: 'triangle', volume: 0.09, when: 0, slideTo: 260 });
          playTone(ctx, { frequency: 660, duration: 0.08, type: 'sine', volume: 0.05, when: 0.04 });
          break;
        case 'reviews':
          // Лёгкий звонкий звук для отзывов
          playTone(ctx, { frequency: 880, duration: 0.18, type: 'sine', volume: 0.07, when: 0 });
          playTone(ctx, { frequency: 1174.66, duration: 0.2, type: 'sine', volume: 0.055, when: 0.07 });
          break;
        default:
          break;
      }
    };

    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      // На мобильных resume() должен запускаться внутри пользовательского жеста.
      ctx.resume().then(play).catch(() => {});
    } else {
      play();
    }
  } catch (error) {
    // Звук не критичен для работы интерфейса
  }
}

function unlockAudio() {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
    ctx.resume().catch(() => {});
  }
}

['pointerdown', 'touchstart', 'keydown'].forEach((eventName) => {
  document.addEventListener(eventName, unlockAudio, { passive: true });
});

setSoundEnabled(soundEnabled);

if (soundToggle) {
  soundToggle.addEventListener('click', () => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    if (nextState) playSound('order');
  });
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-sound]');
  if (!trigger) return;
  // Кнопка переключения звука обрабатывается отдельно
  if (trigger.classList.contains('sound-toggle')) return;
  playSound(trigger.dataset.sound);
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
