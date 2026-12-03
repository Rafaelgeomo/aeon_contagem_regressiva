const eventTime = Date.parse(document.querySelector('time').dateTime);
const clockTitle = document.querySelector('#clock-title');
const headlineStart = document.querySelector('#headline-start');
const headlineEnd = document.querySelector('#headline-end');
const dedication = document.querySelector('#dedication');
const heroMessage = document.querySelector('.hero-message');
const partyBurst = document.querySelector('#party-burst');
const partyReaction = document.querySelector('#party-reaction');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const brasiliaDate = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo', year: 'numeric', month: 'numeric', day: 'numeric',
});

function calendarDay(timestamp) {
  const parts = Object.fromEntries(brasiliaDate.formatToParts(timestamp).map(({ type, value }) => [type, value]));
  return Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
}

const eventDay = calendarDay(eventTime);
const countdownCopy = {
  theme: 'countdown', start: headlineStart.textContent, end: headlineEnd.textContent,
  message: dedication.textContent, clock: clockTitle.textContent,
};
const finalDays = [
  {
    theme: 'today', start: 'É', end: 'hoje!',
    message: 'Ao meio-dia, a gente brinda à primeira Confra da Aeon. O resto vai parar no grupo em forma de figurinha.',
    clock: 'O PRIMEIRO BRINDE É AO MEIO-DIA',
  },
  {
    theme: 'tomorrow', start: 'É', end: 'amanhã!',
    message: 'O sonho que virou equipe vai virar festa. Amanhã, até o briefing vem de roupa de piscina.',
    clock: 'ÚLTIMAS HORAS ATÉ A ESTREIA',
  },
  {
    theme: 'two-days', start: 'Faltam', end: '2 dias.',
    message: 'Há sonhos que a gente guarda. Esse cresceu, virou equipe e merece um brinde.',
    clock: 'CONTAGEM ATÉ O PRIMEIRO BRINDE',
  },
];
const celebration = {
  theme: 'celebration', start: 'Começou', end: 'a Confra!',
  message: 'A primeira Confra da Aeon é nossa. Levanta o copo e guarda esse momento. À primeira de muitas!',
  clock: 'CHEGOU A HORA DE CELEBRAR!',
};

let currentMoment;

function updateMessage(now) {
  const daysUntilEvent = (eventDay - calendarDay(now)) / 86_400_000;
  const moment = now >= eventTime ? celebration : (finalDays[daysUntilEvent] ?? countdownCopy);
  if (moment === currentMoment) return;

  const liveStart = currentMoment && moment === celebration && now - eventTime < 5000 && !document.hidden;
  currentMoment = moment;
  document.documentElement.dataset.confraPhase = moment.theme;
  headlineStart.textContent = moment.start;
  headlineEnd.textContent = moment.end;
  dedication.textContent = moment.message;
  clockTitle.textContent = moment.clock;
  partyReaction.textContent = '';

  if (!reducedMotion.matches && heroMessage.animate) {
    heroMessage.animate([
      { opacity: .55, transform: 'translateY(.65rem)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 470, easing: 'ease-out' });
  }
  if (liveStart) launchConfetti(null, 56);
}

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
  const now = Date.now();
  updateMessage(now);

  const milliseconds = eventTime - now;
  const remaining = Math.max(0, Math.ceil(milliseconds / 1000));
  for (const { element, divisor, cycle } of units) {
    const value = Math.floor(remaining / divisor) % cycle;
    const formatted = String(value).padStart(2, '0');
    if (element.textContent === formatted) continue;
    const hadValue = element.textContent !== '--';
    element.textContent = formatted;
    if (hadValue && !reducedMotion.matches && element.animate) {
      element.animate([
        { opacity: .75, transform: 'translateY(.13em)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 235, easing: 'ease-out' });
    }
  }

  clearTimeout(timer);
  if (remaining > 0) timer = setTimeout(updateCountdown, milliseconds % 1000 || 1000);
}

const cheers = document.querySelector('#cheers');
const cheersStatus = document.querySelector('#cheers-status');
const confettiLayer = document.querySelector('.confetti-layer');
const colors = ['#6129bd', '#a452df', '#bee72e', '#25bfb9', '#fa9367'];

function launchConfetti(origin, count = 32) {
  if (reducedMotion.matches || !Element.prototype.animate) return;

  const anchor = origin?.getBoundingClientRect();
  const left = anchor ? anchor.left + anchor.width / 2 : innerWidth / 2;
  const top = anchor ? anchor.top + anchor.height / 2 : innerHeight * .68;
  const spread = Math.min(innerWidth, origin ? 360 : 700);
  confettiLayer.replaceChildren();
  for (let index = 0; index < count; index += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti';
    piece.style.left = `${left}px`;
    piece.style.top = `${top}px`;
    piece.style.background = colors[index % colors.length];
    confettiLayer.append(piece);

    const x = (Math.random() - .5) * spread;
    const rise = 60 + Math.random() * (origin ? 120 : 235);
    const animation = piece.animate([
      { transform: 'translate(0, 0)' },
      { transform: `translate(${x * .5}px, ${-rise}px) rotate(180deg)`, offset: .45 },
      { transform: `translate(${x}px, 100px) rotate(440deg)`, opacity: 0 },
    ], { duration: 780 + Math.random() * 420 });
    animation.onfinish = () => piece.remove();
  }
}

cheers.addEventListener('click', () => {
  cheersStatus.textContent = 'À primeira de muitas!';
  cheers.firstChild.textContent = 'À primeira de muitas! ';
  launchConfetti(cheers);
});

partyBurst.addEventListener('click', () => {
  partyReaction.textContent = currentMoment === celebration
    ? 'À primeira de muitas!'
    : 'Esquenta aprovado. Pode preparar o brinde!';
  launchConfetti(partyBurst);
});
partyBurst.hidden = false;

updateCountdown();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateCountdown();
});
