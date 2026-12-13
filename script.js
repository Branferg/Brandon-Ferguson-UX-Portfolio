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
// The active link is the last section whose top has passed 40% of the
// viewport, so long sections stay active the whole
// time you're reading them, and nothing depends on a thin IO band.
const sections = ['home', 'work', 'about', 'resume', 'contact']
  .map((id) => document.getElementById(id))
  .filter(Boolean);
const navLinks = document.querySelectorAll('[data-nav]');

function setActive(id) {
  navLinks.forEach((link) => {
    const match = link.getAttribute('href') === '#' + id;
    link.classList.toggle('is-active', match);
  });
}

let navTicking = false;
function updateActive() {
  navTicking = false;
  const line = window.innerHeight * 0.4;
  let current = sections[0];
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= line) current = section;
  });
  // At the very bottom the footer is too short to reach the line.
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    current = sections[sections.length - 1];
  }
  if (current) setActive(current.id);
}
window.addEventListener('scroll', () => {
  if (!navTicking) { navTicking = true; requestAnimationFrame(updateActive); }
}, { passive: true });
window.addEventListener('resize', updateActive);
updateActive();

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

// ---- True Market Insiders thumbnail: play the logo entrance once on screen ----
const tmThumb = document.getElementById('tmThumb');

if (tmThumb && !reducedMotion && 'IntersectionObserver' in window) {
  tmThumb.classList.add('is-wait');
  const tmIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      tmThumb.classList.remove('is-wait');
      tmThumb.classList.add('is-in');
      tmIO.disconnect();
    });
  }, { threshold: 0.35 });
  tmIO.observe(tmThumb);
}

// ---- Entryways thumbnail: only animate while on screen ----
const ewThumb = document.getElementById('ewThumb');
if (ewThumb && 'IntersectionObserver' in window) {
  new IntersectionObserver((entries) => {
    entries.forEach((entry) => ewThumb.classList.toggle('is-live', entry.isIntersecting));
  }, { threshold: 0.2 }).observe(ewThumb);
} else if (ewThumb) {
  ewThumb.classList.add('is-live');
}
