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
const revealTargets = document.querySelectorAll('.showcase, .stack-line, .entry-row');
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
const stackStatus = document.getElementById('stackStatus');
const stackPrev = document.getElementById('stackPrev');
const stackNext = document.getElementById('stackNext');
let currentStackIdx = 0;

function focusStackCard(activeIdx) {
  const total = stackCards.length;
  if (!total) return;
  const normalized = ((activeIdx % total) + total) % total;
  currentStackIdx = normalized;

  stackPicks.forEach((p) => {
    p.classList.toggle('active', Number(p.getAttribute('data-stack-pick')) === normalized);
  });

  stackCards.forEach((card) => {
    const idx = Number(card.getAttribute('data-stack-card'));
    const offset = (idx - normalized + total) % total;
    card.setAttribute('data-pos', String(offset));
  });

  if (stackStatus) {
    const activePick = [...stackPicks].find((p) => Number(p.getAttribute('data-stack-pick')) === normalized);
    const title = activePick?.querySelector('.index-main strong')?.textContent?.trim().toUpperCase() || '';
    const num = String(normalized + 1).padStart(2, '0');
    const padTotal = String(total).padStart(2, '0');
    stackStatus.textContent = title ? `${num} / ${padTotal} · ${title}` : `${num} / ${padTotal}`;
  }
}

stackPicks.forEach((pick) => {
  const idx = Number(pick.getAttribute('data-stack-pick'));
  pick.addEventListener('mouseenter', () => focusStackCard(idx));
  pick.addEventListener('focus', () => focusStackCard(idx));
});

stackCards.forEach((card) => {
  card.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    const pos = Number(card.getAttribute('data-pos'));
    if (pos === 0) {
      focusStackCard(currentStackIdx + 1);
    } else {
      focusStackCard(Number(card.getAttribute('data-stack-card')));
    }
  });
});

if (stackPrev) {
  stackPrev.addEventListener('click', () => focusStackCard(currentStackIdx - 1));
}
if (stackNext) {
  stackNext.addEventListener('click', () => focusStackCard(currentStackIdx + 1));
}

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

// SecureVault inline detail tabs with keyboard arrow support
const svTabs = [...document.querySelectorAll('[data-sv-view]')];
const svPanels = document.querySelectorAll('[data-sv-panel]');

function activateSvTab(tab, moveFocus = false) {
  const view = tab.getAttribute('data-sv-view');
  svTabs.forEach((t) => {
    const active = t === tab;
    t.classList.toggle('active', active);
    t.setAttribute('aria-selected', String(active));
    t.setAttribute('tabindex', active ? '0' : '-1');
  });
  svPanels.forEach((panel) => {
    panel.classList.toggle('active', panel.getAttribute('data-sv-panel') === view);
  });
  if (moveFocus) tab.focus();
}

svTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateSvTab(tab, false));
  tab.addEventListener('keydown', (e) => {
    if (!svTabs.length) return;
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (index + 1) % svTabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + svTabs.length) % svTabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = svTabs.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      activateSvTab(svTabs[nextIdx], true);
    }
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

// Command Palette & Lightbox shared scroll lock + focus restoration
const cmdTrigger = document.getElementById('cmdTrigger');
const cmdBackdrop = document.getElementById('cmdBackdrop');
const cmdInput = document.getElementById('cmdInput');
const cmdItems = [...document.querySelectorAll('.cmd-item')];
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');

let lastCmdFocus = null;
let activeCmdIndex = 0;
let lastLightboxTrigger = null;

function syncModalLock() {
  const open = Boolean((cmdBackdrop && !cmdBackdrop.hidden) || (lightbox && !lightbox.hidden));
  document.body.classList.toggle('modal-open', open);
}

function trapDialogFocus(container, e) {
  if (!container || e.key !== 'Tab') return;
  const focusable = [
    ...container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
  ].filter((el) => !el.hidden && el.offsetParent !== null);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

function getVisibleCmdItems() {
  return cmdItems.filter((item) => !item.hidden);
}

function setCmdActive(index) {
  const visible = getVisibleCmdItems();
  cmdItems.forEach((item) => item.classList.remove('is-selected'));
  if (!visible.length) {
    activeCmdIndex = -1;
    return;
  }
  activeCmdIndex = ((index % visible.length) + visible.length) % visible.length;
  const target = visible[activeCmdIndex];
  target.classList.add('is-selected');
  target.scrollIntoView({ block: 'nearest' });
}

function openCmd() {
  if (!cmdBackdrop || !cmdInput) return;
  lastCmdFocus = document.activeElement;
  cmdBackdrop.hidden = false;
  syncModalLock();
  cmdInput.value = '';
  cmdItems.forEach((item) => (item.hidden = false));
  setCmdActive(0);
  cmdInput.focus();
}

function closeCmd(restoreFocus = true) {
  if (!cmdBackdrop || cmdBackdrop.hidden) return;
  cmdBackdrop.hidden = true;
  syncModalLock();
  if (restoreFocus && lastCmdFocus && typeof lastCmdFocus.focus === 'function') {
    lastCmdFocus.focus();
  }
  lastCmdFocus = null;
}

if (cmdTrigger && cmdBackdrop && cmdInput) {
  cmdTrigger.addEventListener('click', openCmd);
  cmdBackdrop.addEventListener('click', (e) => {
    if (e.target === cmdBackdrop) closeCmd(true);
  });

  cmdBackdrop.addEventListener('keydown', (e) => {
    if (cmdBackdrop.hidden) return;
    if (e.key === 'Tab') {
      trapDialogFocus(cmdBackdrop, e);
      return;
    }
    const visible = getVisibleCmdItems();
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCmdActive(activeCmdIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCmdActive(activeCmdIndex - 1);
    } else if (e.key === 'Enter' && visible.length && activeCmdIndex >= 0) {
      if (document.activeElement === cmdInput) {
        e.preventDefault();
        visible[activeCmdIndex].click();
      }
    }
  });

  cmdInput.addEventListener('input', () => {
    const q = cmdInput.value.trim().toLowerCase();
    cmdItems.forEach((item) => {
      item.hidden = q.length > 0 && !item.textContent.toLowerCase().includes(q);
    });
    setCmdActive(0);
  });

  cmdItems.forEach((item) => {
    item.addEventListener('mouseenter', () => {
      const idx = getVisibleCmdItems().indexOf(item);
      if (idx >= 0) setCmdActive(idx);
    });

    item.addEventListener('click', async () => {
      const cmd = item.getAttribute('data-cmd');
      if (cmd === 'scroll') {
        const target = document.querySelector(item.getAttribute('data-target'));
        closeCmd(false);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      } else if (cmd === 'copy') {
        const ok = await copyText('rishidhama26@gmail.com');
        if (ok) showToast('Copied rishidhama26@gmail.com to clipboard');
        closeCmd(true);
      } else if (cmd === 'theme') {
        toggleTheme();
        closeCmd(true);
      } else {
        closeCmd(false);
      }
    });
  });
}

function closeLightbox() {
  if (!lightbox || lightbox.hidden) return;
  lightbox.hidden = true;
  if (lightboxImg) lightboxImg.src = '';
  syncModalLock();
  if (lastLightboxTrigger && typeof lastLightboxTrigger.focus === 'function') {
    lastLightboxTrigger.focus();
  }
  lastLightboxTrigger = null;
}

document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    lastLightboxTrigger = btn;
    lightboxImg.src = btn.getAttribute('data-lightbox-src') || '';
    lightboxImg.alt = btn.getAttribute('data-lightbox-alt') || '';
    lightboxCaption.textContent = btn.getAttribute('data-lightbox-alt') || '';
    lightbox.hidden = false;
    syncModalLock();
    if (lightboxClose) lightboxClose.focus();
  });
});

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightbox) {
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  lightbox.addEventListener('keydown', (e) => {
    if (!lightbox.hidden && e.key === 'Tab') {
      trapDialogFocus(lightbox, e);
    }
  });
}

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (cmdBackdrop && cmdBackdrop.hidden) openCmd();
    else closeCmd(true);
  } else if (e.key === 'Escape') {
    closeMenu();
    closeCmd(true);
    closeLightbox();
  }
});
