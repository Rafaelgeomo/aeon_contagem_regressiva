const eventTime = Date.parse(document.querySelector('time').dateTime);
const clockTitle = document.querySelector('#clock-title');
const units = [
  ['days', 86400, Infinity],
  ['hours', 3600, 24],
  ['minutes', 60, 60],
  ['seconds', 1, 60],
].map(([id, divisor, cycle]) => ({
  element: document.getElementById(id), divisor, cycle,
}));

let timer;

function updateCountdown() {
  const milliseconds = eventTime - Date.now();
  const remaining = Math.max(0, Math.ceil(milliseconds / 1000));
  for (const { element, divisor, cycle } of units) {
    const value = Math.floor(remaining / divisor) % cycle;
    const formatted = String(value).padStart(2, '0');
    if (element.textContent !== formatted) element.textContent = formatted;
  }

  if (remaining === 0) {
    clearTimeout(timer);
    clockTitle.textContent = 'CHEGOU A HORA DE CELEBRAR!';
    return;
  }

  clearTimeout(timer);
  timer = setTimeout(updateCountdown, milliseconds % 1000 || 1000);
}

updateCountdown();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateCountdown();
});

const cheers = document.querySelector('#cheers');
const status = document.querySelector('#cheers-status');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const colors = ['#6129bd', '#a452df', '#bee72e', '#25bfb9', '#fa9367'];

cheers.addEventListener('click', () => {
  status.textContent = 'À primeira de muitas!';
  cheers.firstChild.textContent = 'À primeira de muitas! ';
  if (reducedMotion.matches || !Element.prototype.animate) return;

  const { left, top, width } = cheers.getBoundingClientRect();
  for (let index = 0; index < 32; index += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti';
    piece.setAttribute('aria-hidden', 'true');
    piece.style.left = `${left + width / 2}px`;
    piece.style.top = `${top}px`;
    piece.style.background = colors[index % colors.length];
    document.body.append(piece);

    const x = (Math.random() - .5) * 320;
    const rise = 60 + Math.random() * 120;
    const animation = piece.animate([
      { transform: 'translate(0, 0)' },
      { transform: `translate(${x * .5}px, ${-rise}px) rotate(180deg)`, offset: .45 },
      { transform: `translate(${x}px, 100px) rotate(440deg)`, opacity: 0 },
    ], { duration: 780 + Math.random() * 420 });
    animation.onfinish = () => piece.remove();
  }
});
