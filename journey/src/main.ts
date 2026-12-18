import './style.css';
import { view } from './view';
import type { JourneyScene, JourneyState } from './scene/JourneyScene';

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Journey mount element is missing.');
app.innerHTML = view;
const legacy3d = new URLSearchParams(location.search).get('experience') === '3d';
app.classList.toggle('pes-legacy-3d', legacy3d);
const legacyWorld = app.querySelector<HTMLElement>('.world');
if (legacy3d) legacyWorld?.removeAttribute('hidden');

const film = app.querySelector<HTMLVideoElement>('.pes-animatic-film video');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const syncFilmPlayback = (): void => {
  if (!film) return;
  film.defaultPlaybackRate = 1.25;
  film.playbackRate = 1.25;
  film.autoplay = !motionPreference.matches && !legacy3d;
  if (film.autoplay) void film.play().catch(() => { /* The poster remains available when autoplay is restricted. */ });
  else film.pause();
};
motionPreference.addEventListener('change', syncFilmPlayback);
syncFilmPlayback();

const required = <T extends HTMLElement | SVGElement>(selector: string): T => {
  const element = app.querySelector<T>(selector);
  if (!element) throw new Error(`Missing journey element: ${selector}`);
  return element;
};
const container = required<HTMLDivElement>('#scene');
const experience = required<HTMLDivElement>('#experience');
const error = required<HTMLDivElement>('#scene-error');
const loading = required<HTMLDivElement>('#scene-loading');
const caption = required<HTMLDivElement>('#stage-caption');
const menuToggle = required<HTMLButtonElement>('.menu-toggle');
const mobileMenu = required<HTMLElement>('#mobile-menu');
let disposed = false;
let failed = false;
let journey: JourneyScene | undefined;

function showError(message: string): void {
  failed = true;
  console.error(message);
  loading.hidden = true;
  container.setAttribute('aria-busy', 'false');
  required<HTMLElement>('#error-message').textContent = message;
  error.hidden = false;
  experience.classList.add('has-error');
}

function update(_state: JourneyState): void {
  if (failed || disposed) return;
  if (!loading.hidden) {
    loading.hidden = true;
    container.setAttribute('aria-busy', 'false');
  }
  if (!caption.classList.contains('is-ready')) caption.classList.add('is-ready');
}

menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!open));
  menuToggle.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
  mobileMenu.hidden = open;
});
mobileMenu.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('a')) {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    mobileMenu.hidden = true;
  }
});

const keydown = (event: KeyboardEvent): void => {
  if (event.target instanceof HTMLElement && event.target.closest('button, a, input, select, canvas')) return;
  if (event.code === 'Space') { event.preventDefault(); journey?.toggle(); }
  if (event.key === 'ArrowRight') journey?.next();
  if (event.key === 'ArrowLeft') journey?.previous();
};
window.addEventListener('keydown', keydown);

async function initialize(): Promise<void> {
  try {
    const { JourneyScene } = await import('./scene/JourneyScene');
    if (disposed) return;
    await new Promise<void>((resolve) => requestAnimationFrame(() => { requestAnimationFrame(() => resolve()); }));
    if (disposed) return;
    journey = new JourneyScene(container, update, showError);
  } catch (cause) {
    console.error('Unable to initialize the electricity journey:', cause);
    showError('The 3D experience is unavailable on this device or could not be downloaded. Reload to try again, or visit the original PES site.');
  }
}

const observer = new IntersectionObserver((entries) => {
  if (!entries.some((entry) => entry.isIntersecting)) return;
  observer.disconnect();
  void initialize();
});
observer.observe(container);
window.addEventListener('pagehide', (event) => {
  if (event.persisted) return;
  disposed = true;
  observer.disconnect();
  window.removeEventListener('keydown', keydown);
  journey?.dispose();
});
