/** Photographs marked .develops fill in their drawing the first time they are seen. */
export function initDevelop() {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-seen');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.35 },
  );
  for (const picture of document.querySelectorAll('.develops')) observer.observe(picture);
}
