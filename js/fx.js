// DOM effects: toasts, modals, canvas confetti/coins.
import { icon } from './art.js';

const $ = (s, root = document) => root.querySelector(s);
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ── toasts ────────────────────────────────────────────────────────────────
const TOAST_ICON = { success: 'check', info: 'info', error: 'close', gold: 'coin', rare: 'sparkle', trade: 'swap', pack: 'cards', binder: 'binder', box: 'box', market: 'trendUp' };
export function toast(title, opts = {}) {
  const root = $('#toastRoot');
  if (!root) return;
  const { sub = '', type = 'info', iconName = null, duration = 3800 } = opts;
  while (root.children.length >= 4) root.firstElementChild.remove();
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `<span class="toast-ico">${icon(iconName || TOAST_ICON[type] || 'info')}</span><div class="toast-copy"><strong>${title}</strong>${sub ? `<span>${sub}</span>` : ''}</div><button class="toast-x" aria-label="Dismiss">${icon('close')}</button>`;
  el.querySelector('.toast-x').addEventListener('click', () => dismissToast(el));
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => dismissToast(el), duration);
}
function dismissToast(el) {
  if (!el.isConnected || el.classList.contains('out')) return;
  el.classList.add('out');
  setTimeout(() => el.remove(), 280);
}

// ── modal ─────────────────────────────────────────────────────────────────
let modalCfg = { locked: false, dismissible: true, onClose: null, showClose: true, size: 'md', label: '' };

export function openModal(content, opts = {}) {
  modalCfg = { locked: false, dismissible: true, onClose: null, showClose: true, size: 'md', label: 'Dialog', ...opts };
  const root = $('#modalRoot');
  root.innerHTML = modalShell(content);
  document.body.classList.add('modal-open');
  bindModal();
  focusModal();
}
export function updateModal(content, opts = {}) {
  const prev = { ...modalCfg };
  modalCfg = { ...prev, ...opts };
  const root = $('#modalRoot');
  root.innerHTML = modalShell(content);
  document.body.classList.add('modal-open');
  bindModal();
  focusModal();
}
function modalShell(content) {
  const { showClose, size, label } = modalCfg;
  return `<div class="modal-backdrop" data-modal-backdrop>
    <div class="modal modal-${size}" role="dialog" aria-modal="true" aria-label="${esc(label)}">
      ${showClose ? `<button class="modal-x" type="button" data-action="modal-close" aria-label="Close dialog">${icon('close')}</button>` : ''}
      ${content}
    </div>
  </div>`;
}
function bindModal() {
  const backdrop = $('[data-modal-backdrop]');
  if (!backdrop) return;
  backdrop.addEventListener('mousedown', e => {
    if (e.target === backdrop && !modalCfg.locked && modalCfg.dismissible) closeModal();
  });
}
let lastFocus = null;
export function focusModal() {
  const modal = $('.modal');
  if (!modal) return;
  lastFocus = lastFocus || document.activeElement;
  const target = modal.querySelector('[autofocus]') || modal.querySelector('button:not([disabled]), select, [tabindex="0"]');
  if (target) setTimeout(() => { try { target.focus({ preventScroll: true }); } catch {} }, 30);
}
export function closeModal() {
  if (modalCfg.locked) return false;
  const root = $('#modalRoot');
  if (!root) return false;
  root.innerHTML = '';
  document.body.classList.remove('modal-open');
  const cb = modalCfg.onClose;
  modalCfg = { locked: false, dismissible: true, onClose: null, showClose: true, size: 'md', label: '' };
  if (cb) { try { cb(); } catch {} }
  return true;
}
export const modalOpen = () => !!$('#modalRoot .modal');
export const modalLocked = () => modalCfg.locked;
export function setModalLock(locked, dismissible = true) { modalCfg.locked = locked; modalCfg.dismissible = dismissible; }
export function trapModalFocus(e) {
  if (e.key !== 'Tab') return;
  const modal = $('.modal');
  if (!modal) return;
  const nodes = [...modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex="0"]')].filter(n => n.offsetParent !== null);
  if (!nodes.length) return;
  const first = nodes[0], last = nodes[nodes.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

// ── particles ─────────────────────────────────────────────────────────────
const particles = [];
let canvas = null, ctx2d = null, raf = 0, dpr = 1;

export function initFX() {
  canvas = $('#fx');
  if (!canvas) return;
  ctx2d = canvas.getContext('2d');
  resizeFX();
  window.addEventListener('resize', resizeFX);
}
function resizeFX() {
  if (!canvas) return;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
}

const RARITY_CONFETTI = {
  common: ['#cbd5e1', '#94a3b8', '#ffffff'],
  rare: ['#58a6ff', '#8bd3ff', '#ffffff', '#3c7df5'],
  sr: ['#c17bff', '#ff9ef2', '#7df9ff', '#ffffff', '#8b5cf6'],
  ur: ['#ffc24b', '#ffe66d', '#ff8a3d', '#fff3b0', '#ffffff'],
  sh: ['#ff6ad5', '#ffe66d', '#5cf2ff', '#b388ff', '#7dffb2', '#ffffff'],
};

export function confettiBurst({ x = window.innerWidth / 2, y = window.innerHeight * 0.42, count = 50, colors = RARITY_CONFETTI.rare, angle = -Math.PI / 2, spread = Math.PI * 2, power = 12, gravity = 0.34, shapes = ['rect', 'circle', 'strip'], scalar = 1 } = {}) {
  if (!ctx2d) return;
  for (let i = 0; i < count; i++) {
    const a = angle + (Math.random() - 0.5) * spread;
    const p = power * (0.35 + Math.random() * 0.9) * scalar;
    particles.push({
      x, y, vx: Math.cos(a) * p, vy: Math.sin(a) * p - Math.random() * 2.5 * scalar,
      g: gravity * (0.7 + Math.random() * 0.7) * scalar,
      w: (4 + Math.random() * 7) * scalar, h: (5 + Math.random() * 9) * scalar,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.35,
      shape: shapes[Math.floor(Math.random() * shapes.length)],
      life: 0, ttl: 70 + Math.random() * 75, sway: Math.random() * Math.PI * 2, drag: 0.985,
    });
  }
  if (particles.length > 1100) particles.splice(0, particles.length - 1100);
  if (!raf) raf = requestAnimationFrame(drawFX);
}

export function coinBurst({ x = window.innerWidth / 2, y = window.innerHeight * 0.38, count = 28, power = 13 } = {}) {
  confettiBurst({ x, y, count, colors: ['#ffd166', '#ffc24b', '#fff1a8', '#f4a900', '#ffe66d'], power, gravity: 0.42, shapes: ['coin'], scalar: 1.15, spread: Math.PI * 2 });
}

export function celebrateRarity(rarity, x, y) {
  const colors = RARITY_CONFETTI[rarity] || RARITY_CONFETTI.rare;
  const counts = { common: 8, rare: 22, sr: 54, ur: 95, sh: 150 };
  const count = counts[rarity] ?? 20;
  if (rarity === 'common') {
    confettiBurst({ x, y, count, colors, power: 7, gravity: 0.28, scalar: 0.8, spread: Math.PI * 1.4 });
    return;
  }
  confettiBurst({ x, y, count, colors, power: rarity === 'sh' ? 17 : 14, gravity: 0.34, spread: Math.PI * 2 });
  if (rarity === 'sr' || rarity === 'ur' || rarity === 'sh') {
    setTimeout(() => {
      const cx = x - 180, cy = y + 30;
      confettiBurst({ x: cx, y: cy, count: Math.round(count * 0.45), colors, angle: -Math.PI / 2 - 0.35, spread: 1.1, power: rarity === 'sh' ? 22 : 17, gravity: 0.4, shapes: ['rect', 'strip', 'circle'] });
    }, 130);
    setTimeout(() => {
      const cx = x + 180, cy = y + 30;
      confettiBurst({ x: cx, y: cy, count: Math.round(count * 0.45), colors, angle: -Math.PI / 2 + 0.35, spread: 1.1, power: rarity === 'sh' ? 22 : 17, gravity: 0.4, shapes: ['rect', 'strip', 'circle'] });
    }, 210);
  }
}

function drawFX() {
  raf = 0;
  if (!ctx2d) return;
  ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx2d.clearRect(0, 0, window.innerWidth, window.innerHeight);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life++;
    if (p.life > p.ttl) { particles.splice(i, 1); continue; }
    p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx + Math.sin(p.life * 0.09 + p.sway) * 0.55; p.y += p.vy; p.rot += p.vr;
    const fade = p.life > p.ttl - 18 ? (p.ttl - p.life) / 18 : 1;
    ctx2d.save();
    ctx2d.globalAlpha = Math.max(0, fade);
    ctx2d.translate(p.x, p.y);
    ctx2d.rotate(p.rot);
    ctx2d.fillStyle = p.color;
    if (p.shape === 'circle') {
      ctx2d.beginPath(); ctx2d.arc(0, 0, p.w * 0.42, 0, Math.PI * 2); ctx2d.fill();
    } else if (p.shape === 'coin') {
      ctx2d.beginPath(); ctx2d.arc(0, 0, p.w * 0.62, 0, Math.PI * 2); ctx2d.fill();
      ctx2d.lineWidth = 1.3; ctx2d.strokeStyle = 'rgba(120,72,0,.55)'; ctx2d.stroke();
      ctx2d.fillStyle = 'rgba(120,72,0,.45)';
      ctx2d.beginPath(); ctx2d.arc(0, 0, p.w * 0.3, 0, Math.PI * 2); ctx2d.fill();
    } else if (p.shape === 'strip') {
      ctx2d.fillRect(-p.w * 0.2, -p.h * 0.85, p.w * 0.4, p.h * 1.7);
    } else {
      const flip = Math.cos(p.life * 0.16 + p.sway);
      ctx2d.fillRect(-p.w / 2, -p.h / 2, p.w * (0.35 + Math.abs(flip) * 0.65), p.h);
    }
    ctx2d.restore();
  }
  if (particles.length) raf = requestAnimationFrame(drawFX);
  else ctx2d.clearRect(0, 0, window.innerWidth, window.innerHeight);
}

export function pulseClass(el, cls, ms = 500) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}
