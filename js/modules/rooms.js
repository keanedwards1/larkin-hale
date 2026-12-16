/** Pointing at, tapping or tabbing to a room on the plan shows its photograph. */
export function initRooms() {
  const section = document.querySelector('.rooms');
  const rooms = [...section.querySelectorAll('[data-room]')];
  const photos = [...section.querySelectorAll('[data-photo-of]')];
  const notes = [...section.querySelectorAll('[data-note-of]')];
  let chosen = false;

  function show(id) {
    for (const room of rooms) room.setAttribute('aria-pressed', String(room.dataset.room === id));
    for (const photo of photos) photo.classList.toggle('is-shown', photo.dataset.photoOf === id);
    for (const note of notes) note.classList.toggle('is-shown', note.dataset.noteOf === id);
  }

  for (const room of rooms) {
    for (const type of ['pointerenter', 'focus', 'click']) {
      room.addEventListener(type, () => {
        chosen = true;
        show(room.dataset.room);
      });
    }
  }

  // On arrival the plan moves on one room by itself, to show what it does.
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setTimeout(() => chosen || show('kitchen'), 900);
    },
    { threshold: 0.6 },
  );
  observer.observe(section.querySelector('.plan'));
}
