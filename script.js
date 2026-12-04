document.documentElement.classList.add('js-reveal');

const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Live local IST clock in hero strip
const clockEl = document.getElementById('localClock');
function updateClock() {
  if (!clockEl) return;
  try {
    const time = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(new Date());
    clockEl.textContent = `NOIDA · ${time} IST`;
  } catch {
    clockEl.textContent = 'NOIDA · IST';
  }
}
updateClock();
setInterval(updateClock, 30000);

// Theme toggle
const themeToggle = document.getElementById('themeToggle');
const themeColorMeta = document.getElementById('themeColorMeta');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('portfolio_theme_v6', theme);
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', theme === 'light' ? '#f6f6f3' : '#0a0a0c');
  }
}

applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  applyTheme(current === 'light' ? 'dark' : 'light');
}

if (themeToggle) {
  themeToggle.addEventListener('click', toggleTheme);
}

// Scroll progress line & active nav
const scrollLine = document.getElementById('scrollLine');
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav a[href^="#"]');

window.addEventListener(
  'scroll',
  () => {
    if (!scrollLine) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    scrollLine.style.width = `${pct}%`;
  },
  { passive: true }
);

if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { rootMargin: '-25% 0px -60% 0px' }
  );

  sections.forEach((section) => navObserver.observe(section));
}

// Smooth reveal
const revealTargets = document.querySelectorAll('.showcase, .stack-line, .bg-col');
if (revealTargets.length && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.02, rootMargin: '120px 0px -10px 0px' }
  );
  revealTargets.forEach((el) => revealObserver.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add('is-visible'));
}

// Interactive 3D Fanned Stack Deck in Hero
const stackStage = document.getElementById('stackStage');
const stackCards = document.querySelectorAll('[data-stack-card]');
const stackPicks = document.querySelectorAll('[data-stack-pick]');

function focusStackCard(activeIdx) {
  stackPicks.forEach((p) => {
    p.classList.toggle('active', Number(p.getAttribute('data-stack-pick')) === activeIdx);
  });

  stackCards.forEach((card) => {
    const idx = Number(card.getAttribute('data-stack-card'));
    const offset = (idx - activeIdx + stackCards.length) % stackCards.length;
    card.setAttribute('data-pos', String(offset));
  });
}

stackPicks.forEach((pick) => {
  const idx = Number(pick.getAttribute('data-stack-pick'));
  pick.addEventListener('mouseenter', () => focusStackCard(idx));
  pick.addEventListener('focus', () => focusStackCard(idx));
});

// Subtle 3D tilt parallax on hero stack & showcase windows (desktop pointer only)
const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reducedMotion && window.matchMedia('(hover: hover)').matches) {
  if (stackStage) {
    stackStage.addEventListener('pointermove', (e) => {
      const rect = stackStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      stackStage.style.transform = `rotateX(${(-ny * 5).toFixed(2)}deg) rotateY(${(nx * 6).toFixed(2)}deg)`;
    });
    stackStage.addEventListener('pointerleave', () => {
      stackStage.style.transform = '';
    });
  }

  document.querySelectorAll('.showcase-media').forEach((media) => {
    const win = media.querySelector('.tilt-target');
    if (!win) return;
    media.addEventListener('pointermove', (e) => {
      const rect = media.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      win.style.transform = `translateY(-4px) rotateX(${(-ny * 4).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg)`;
    });
    media.addEventListener('pointerleave', () => {
      win.style.transform = '';
    });
  });

  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
      el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}

// Pointer spotlight on stages
document.querySelectorAll('.spotlight-stage').forEach((stage) => {
  stage.addEventListener('pointermove', (e) => {
    const rect = stage.getBoundingClientRect();
    stage.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    stage.style.setProperty('--my', `${e.clientY - rect.top}px`);
  });
});

// Mobile menu
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('primaryNav');

function closeMenu() {
  if (!nav || !menuToggle) return;
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}

if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !menuToggle.contains(e.target)) {
      closeMenu();
    }
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });
}

// SecureVault inline detail tabs
const svTabs = document.querySelectorAll('[data-sv-view]');
const svPanels = document.querySelectorAll('[data-sv-panel]');

svTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const view = tab.getAttribute('data-sv-view');
    svTabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    svPanels.forEach((panel) => {
      panel.classList.toggle('active', panel.getAttribute('data-sv-panel') === view);
    });
  });
});

// Copy email & toast feedback
const toastEl = document.getElementById('toast');
let toastTimer;

function showToast(msg) {
  if (!toastEl) return;
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.hidden = false;
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2200);
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'absolute';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(ta);
  return ok;
}

document.querySelectorAll('.copy-trigger').forEach((btn) => {
  let timer;
  btn.addEventListener('click', async () => {
    const email = btn.getAttribute('data-copy-email') || 'rishidhama26@gmail.com';
    const label = btn.querySelector('.copy-label');
    const original = label ? label.textContent : '';
    const copied = await copyText(email);
    if (copied) showToast(`Copied ${email} to clipboard`);
    if (label) {
      clearTimeout(timer);
      label.textContent = copied ? 'Copied!' : email;
      timer = setTimeout(() => {
        label.textContent = original;
      }, 2000);
    }
  });
});

// Command Palette
const cmdTrigger = document.getElementById('cmdTrigger');
const cmdBackdrop = document.getElementById('cmdBackdrop');
const cmdInput = document.getElementById('cmdInput');
const cmdItems = document.querySelectorAll('.cmd-item');

function openCmd() {
  if (!cmdBackdrop || !cmdInput) return;
  cmdBackdrop.hidden = false;
  cmdInput.value = '';
  cmdItems.forEach((item) => (item.hidden = false));
  cmdInput.focus();
}

function closeCmd() {
  if (cmdBackdrop) cmdBackdrop.hidden = true;
}

if (cmdTrigger && cmdBackdrop && cmdInput) {
  cmdTrigger.addEventListener('click', openCmd);
  cmdBackdrop.addEventListener('click', (e) => {
    if (e.target === cmdBackdrop) closeCmd();
  });

  cmdInput.addEventListener('input', () => {
    const q = cmdInput.value.trim().toLowerCase();
    cmdItems.forEach((item) => {
      item.hidden = q.length > 0 && !item.textContent.toLowerCase().includes(q);
    });
  });

  cmdItems.forEach((item) => {
    item.addEventListener('click', async () => {
      const cmd = item.getAttribute('data-cmd');
      if (cmd === 'scroll') {
        const target = document.querySelector(item.getAttribute('data-target'));
        closeCmd();
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      } else if (cmd === 'copy') {
        const ok = await copyText('rishidhama26@gmail.com');
        if (ok) showToast('Copied rishidhama26@gmail.com to clipboard');
        closeCmd();
      } else if (cmd === 'theme') {
        toggleTheme();
        closeCmd();
      } else {
        closeCmd();
      }
    });
  });
}

// Lightbox
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');

function closeLightbox() {
  if (!lightbox) return;
  lightbox.hidden = true;
  if (lightboxImg) lightboxImg.src = '';
}

document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    lightboxImg.src = btn.getAttribute('data-lightbox-src') || '';
    lightboxImg.alt = btn.getAttribute('data-lightbox-alt') || '';
    lightboxCaption.textContent = btn.getAttribute('data-lightbox-alt') || '';
    lightbox.hidden = false;
    if (lightboxClose) lightboxClose.focus();
  });
});

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightbox) {
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (cmdBackdrop && cmdBackdrop.hidden) openCmd();
    else closeCmd();
  } else if (e.key === 'Escape') {
    closeMenu();
    closeCmd();
    closeLightbox();
  }
});
