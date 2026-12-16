const KEY = 'signup-closed';
const REST = 30 * 24 * 60 * 60 * 1000; // a closed card stays away for 30 days
const SETTLE = 5000; // never in the first five seconds on a page

/** The email signup. It appears once, halfway down a page, and any [data-signup] button opens it. */
export function initSignup() {
  const card = document.querySelector('.signup');
  const form = card.querySelector('.signup__form');
  let opener = null;

  function open() {
    card.hidden = false;
    window.removeEventListener('scroll', onScroll);
  }

  function close() {
    const hadFocus = card.contains(document.activeElement);
    card.hidden = true;
    remember();
    if (hadFocus) opener?.focus({ preventScroll: true });
  }

  function onScroll() {
    const seen = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
    const busy = document.querySelector('dialog[open]') || document.activeElement.matches('input');
    if (seen > 0.5 && !busy && performance.now() > SETTLE) open();
  }

  for (const button of document.querySelectorAll('[data-signup]')) {
    button.addEventListener('click', () => {
      opener = button;
      open();
      (form.offsetParent ? form.elements.email : card.querySelector('.signup__close')).focus();
    });
  }

  card.querySelector('.signup__close').addEventListener('click', close);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !card.hidden) close();
  });

  // There is no mailing list behind this sample site. Send form.elements.email.value to yours here.
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    card.classList.add('is-done');
    card.querySelector('.signup__done').textContent =
      'Thanks. This is a sample site, so nothing was sent and your email wasn\u2019t saved.';
    card.querySelector('.signup__close').focus();
    remember();
  });

  // The contact page has its own form, so the card waits there until it is asked for.
  if (!document.querySelector('.brief') && !closedLately()) {
    window.addEventListener('scroll', onScroll, { passive: true });
  }
}

/* Storage can be blocked. Then the card may simply appear again. */
function remember() {
  try {
    localStorage.setItem(KEY, Date.now());
  } catch {}
}

function closedLately() {
  try {
    return Date.now() - Number(localStorage.getItem(KEY)) < REST;
  } catch {
    return false;
  }
}
