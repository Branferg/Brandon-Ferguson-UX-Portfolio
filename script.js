const EMAIL = 'Branferg017@gmail.com';

// ---- Copy email (nav, mobile menu, footer) ----
const toast = document.getElementById('toast');
let toastTimer;

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(EMAIL);
  } catch (e) {
    const input = document.createElement('input');
    input.value = EMAIL;
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    document.body.removeChild(input);
  }
  toast.textContent = 'Email copied: ' + EMAIL;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

['copyEmailNav', 'copyEmailMobile', 'copyEmailFooter'].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('click', copyEmail);
});

// ---- Mobile menu toggle ----
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');

function closeMenu() {
  mobileMenu.classList.remove('is-open');
  menuBtn.setAttribute('aria-expanded', 'false');
}

menuBtn.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('is-open');
  menuBtn.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('#mobileMenu a').forEach((a) => {
  a.addEventListener('click', closeMenu);
});

document.addEventListener('click', (e) => {
  if (!mobileMenu.contains(e.target) && !menuBtn.contains(e.target)) {
    closeMenu();
  }
});

// ---- Active nav link on scroll ----
const sections = ['home', 'work', 'about', 'contact']
  .map((id) => document.getElementById(id))
  .filter(Boolean);
const navLinks = document.querySelectorAll('[data-nav]');

function setActive(id) {
  navLinks.forEach((link) => {
    const match = link.getAttribute('href') === '#' + id;
    link.classList.toggle('is-active', match);
  });
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  },
  { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
);

sections.forEach((section) => observer.observe(section));

// ---- Scroll-linked reveal: elements with .reveal fade + rise into view ----
function initReveal() {
  const els = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (!els.length) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const parents = [];
  els.forEach((el) => {
    const p = el.parentElement;
    let idx = parents.indexOf(p);
    if (idx === -1) { parents.push(p); idx = parents.length - 1; }
    const siblingIndex = Array.prototype.indexOf.call(p.children, el);
    el.style.transitionDelay = Math.min(siblingIndex * 70, 280) + 'ms';
  });
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-visible', entry.isIntersecting);
      });
    },
    { threshold: 0.12, rootMargin: '-8% 0px -8% 0px' }
  );
  els.forEach((el) => revealObserver.observe(el));
}

initReveal();

// ---- Ask Ramsey thumbnail composer, typewriter loop ----
const arTyped = document.getElementById('arTyped');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (arTyped) {
  const arPrompts = [
    'How much do I need to retire comfortably?',
    'Should I pay off my mortgage or invest?',
    'How do I get out of debt as fast as possible?'
  ];

  if (reducedMotion) {
    arTyped.textContent = arPrompts[0];
  } else {
    let arIndex = 0;
    let arChar = 0;
    let arDeleting = false;

    function arTick() {
      const current = arPrompts[arIndex];

      if (!arDeleting) {
        arChar += 1;
        arTyped.textContent = current.slice(0, arChar);
        if (arChar === current.length) {
          setTimeout(() => {
            arDeleting = true;
            arTick();
          }, 1500);
          return;
        }
      } else {
        arChar -= 1;
        arTyped.textContent = current.slice(0, arChar);
        if (arChar === 0) {
          arDeleting = false;
          arIndex = (arIndex + 1) % arPrompts.length;
        }
      }

      setTimeout(arTick, arDeleting ? 26 : 42);
    }

    arTick();
  }
}
