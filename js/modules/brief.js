const ADDRESS = 'hello@larkinhale.example';

/** Every choice on the page rewrites the letter. Sending opens it in the visitor's own email. */
export function initBrief() {
  const form = document.querySelector('.brief__form');
  const words = form.querySelector('.brief__words');
  const copy = form.querySelector('.brief__copy');
  let last = [];

  // A link such as /contact?rooms=kitchen,bath arrives with those rooms chosen.
  const asked = new URLSearchParams(window.location.search).get('rooms')?.split(',') ?? [];
  for (const box of form.querySelectorAll('[name="room"]')) {
    if (asked.includes('all') || asked.includes(box.value.split(' ')[0])) box.checked = true;
  }

  /** The letter as a list of parts. Parts that came from a choice are marked. */
  function letter() {
    const data = new FormData(form);
    const where = data.get('where').trim();
    const name = data.get('name').trim();
    const rooms = data.getAll('room').map((room) => `the ${room}`);
    const picked = (text) => ({ text, picked: true });
    return [
      { text: 'Hello,\n\nI have ' },
      picked(data.get('kind')),
      ...(where ? [{ text: ' in ' }, picked(where)] : []),
      { text: ' and I’d like help with ' },
      picked(rooms.length === 4 ? 'all of it' : listed(rooms) || 'some of the rooms'),
      { text: '. I’d like to start ' },
      picked(data.get('when')),
      { text: '.' },
      ...(name ? [{ text: '\n\n' }, picked(name)] : []),
    ];
  }

  function write() {
    const parts = letter();
    const known = new Set(last.map((part) => part.text));
    words.replaceChildren(
      ...parts.map(({ text, picked }) => {
        if (!picked) return document.createTextNode(text);
        const mark = document.createElement('mark');
        mark.textContent = text;
        mark.classList.toggle('is-new', last.length > 0 && !known.has(text));
        return mark;
      }),
    );
    last = parts;
    copy.firstElementChild.textContent = 'Copy the letter';
  }

  const plainText = () => letter().map((part) => part.text).join('');

  form.addEventListener('input', write);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const query = `subject=${encodeURIComponent('A new project')}&body=${encodeURIComponent(plainText())}`;
    window.location.href = `mailto:${ADDRESS}?${query}`;
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(plainText());
      copy.firstElementChild.textContent = 'Copied';
    } catch {
      copy.firstElementChild.textContent = 'Select the text to copy it';
    }
  });

  write();
}

function listed(items) {
  if (items.length < 2) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}
