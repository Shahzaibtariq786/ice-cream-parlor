/* Pauses page scrolling while the full-screen menu is open.
   SmoothScroll registers the Lenis instance here; if Lenis is not running
   (for example with reduced motion) the page is locked with overflow instead. */

let lenis = null;

export function registerLenis(instance) {
  lenis = instance;
}

export function lockScroll() {
  lenis?.stop();
  document.documentElement.style.overflow = "hidden";
}

export function unlockScroll() {
  document.documentElement.style.overflow = "";
  lenis?.start();
}