// Makes the Starter Kit installable as its own app. Only the /starter-kit
// pages carry the manifest, so adding the home page to a phone stays a plain
// bookmark and adding the kit gives the Starter Kit app.
let deferred = null;
const listeners = new Set();

export function isStandalone() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

export function platform() {
  const ua = navigator.userAgent || '';
  const iPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPod/.test(ua)) return 'iphone';
  if (/iPad/.test(ua) || iPadOS) return 'ipad';
  if (/Android/.test(ua)) return 'android';
  return 'desktop';
}

export function canPrompt() { return !!deferred; }
export function onPromptChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export async function promptInstall() {
  if (!deferred) return 'unavailable';
  deferred.prompt();
  const { outcome } = await deferred.userChoice;
  deferred = null;
  listeners.forEach((f) => f());
  return outcome;
}

export function setupStarterKitApp() {
  if (!location.pathname.startsWith('/starter-kit')) return;
  const head = document.head;
  const add = (tag, attrs) => { const el = document.createElement(tag); Object.assign(el, attrs); head.appendChild(el); return el; };
  if (!head.querySelector('link[rel="manifest"]')) add('link', { rel: 'manifest', href: '/starter-kit/manifest.webmanifest' });
  const touch = head.querySelector('link[rel="apple-touch-icon"]');
  if (touch) touch.href = '/brand/app/apple-touch-icon-180.png';
  const meta = document.createElement('meta');
  meta.name = 'apple-mobile-web-app-title'; meta.content = 'Starter Kit'; head.appendChild(meta);

  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; listeners.forEach((f) => f()); });
  window.addEventListener('appinstalled', () => { deferred = null; listeners.forEach((f) => f()); try { window.va && window.va('event', { name: 'Kit installed' }); } catch { /* never blocks */ } });
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    navigator.serviceWorker.register('/starter-kit-sw.js', { scope: '/starter-kit' }).catch(() => { /* the kit works without it */ });
  }
}
