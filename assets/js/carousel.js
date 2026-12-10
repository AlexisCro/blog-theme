// Carrousel : amélioration progressive d'une piste à défilement horizontal (scroll-snap).
// Ajoute les boutons précédent/suivant, le compteur « 2 / 5 » et les flèches du clavier.

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setupCarousel(root) {
  const track = root.querySelector("[data-carousel-track]");
  const controls = root.querySelector("[data-carousel-controls]");
  if (!track || !controls) return;

  const slides = Array.from(track.children);
  const prev = controls.querySelector("[data-carousel-prev]");
  const next = controls.querySelector("[data-carousel-next]");
  const counter = controls.querySelector("[data-carousel-counter]");
  let current = 0;

  const goTo = (index) => {
    const target = Math.max(0, Math.min(slides.length - 1, index));
    track.scrollTo({
      left: slides[target].offsetLeft - track.offsetLeft,
      behavior: reducedMotion() ? "auto" : "smooth",
    });
  };

  const update = () => {
    const index = Math.round(track.scrollLeft / track.clientWidth);
    current = Math.max(0, Math.min(slides.length - 1, index));
    counter.textContent = `${current + 1} / ${slides.length}`;
    prev.disabled = current === 0;
    next.disabled = current === slides.length - 1;
  };

  prev.addEventListener("click", () => goTo(current - 1));
  next.addEventListener("click", () => goTo(current + 1));

  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(current - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(current + 1);
    }
  });

  let frame = 0;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }, { passive: true });

  controls.hidden = false;
  update();
}

export function initCarousels() {
  document.querySelectorAll("[data-carousel]").forEach(setupCarousel);
}
