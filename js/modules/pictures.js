/** Lazy loading cannot see pictures that are still covered, so fetch them together as the section nears. */
export function loadWhenNear(section, pictures) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      for (const image of pictures.querySelectorAll('img')) image.loading = 'eager';
      observer.disconnect();
    },
    { rootMargin: '100%' },
  );
  observer.observe(section);
}

/** cloneNode() makes the browser fetch a second file before the copy has its sources. Parsing does not. */
export function copyPicture(picture) {
  const copy = document.createElement('picture');
  copy.innerHTML = picture.innerHTML;
  return copy;
}
