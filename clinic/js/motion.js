/**
 * Plays an element's entrance once.
 *
 * The stylesheet animates only inside ".play", and every animation ends at the element's normal
 * look. Without this script, or with reduced motion, the page is simply already finished.
 */
export class Motion {
  static LENGTH = 6000;

  static play(element) {
    clearTimeout(element.motionTimer);
    element.classList.remove("play");
    void element.offsetWidth; // Restarts the animation.
    element.classList.add("play");
    element.motionTimer = setTimeout(() => element.classList.remove("play"), Motion.LENGTH);
  }

  static playWhenSeen(element) {
    if (!("IntersectionObserver" in globalThis)) return;
    const watcher = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      watcher.disconnect();
      Motion.play(element);
    });
    watcher.observe(element);
  }
}
