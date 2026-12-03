const buoy = document.querySelector('#buoy');
const buoyMessage = document.querySelector('#buoy-message');
const poolRipple = document.querySelector('.pool-ripple');
const quips = [
  'O cronograma afundou. A gente tá boiando.',
  'Tá no mudo? Aqui só se estiver debaixo d’água.',
  'Manda os ajustes todos juntos. Na segunda.',
  'Briefing aprovado: piscina, churrasco e nossa galera.',
];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let quipIndex = 0;
let buoySpin;
let rippleAnimation;

buoy.addEventListener('click', () => {
  buoyMessage.textContent = quips[quipIndex];
  quipIndex = (quipIndex + 1) % quips.length;
  if (motion.matches || !buoy.animate) return;

  buoySpin?.cancel();
  buoySpin = buoy.animate([
    { transform: 'rotate(-9deg)' },
    { transform: 'rotate(351deg)' },
  ], { duration: 630, easing: 'cubic-bezier(.2,.75,.36,1)' });

  rippleAnimation?.cancel();
  rippleAnimation = poolRipple.animate([
    { transform: 'scale(.62)', opacity: 0 },
    { opacity: .8, offset: .25 },
    { transform: 'scale(1.55)', opacity: 0 },
  ], { duration: 950, easing: 'ease-out' });
});

const collections = {
  equipe: [
    ['dayane', 'Dayane'],
    ['nadia', 'Nadia'],
    ['aninha', 'Aninha'],
    ['vine', 'Vine'],
    ['natalia', 'Natália'],
    ['bruno', 'Bruno'],
    ['priscila', 'Priscila'],
    ['vivi', 'Vivi'],
    ['luciano', 'Luciano'],
    ['rafael', 'Rafael'],
    ['pri-e-day', 'Pri & Day'],
    ['gustavo', 'Gustavo'],
    ['mat', 'Mat'],
    ['bia', 'Bia'],
    ['ana-clara', 'Ana Clara'],
    ['a-equipe', 'A equipe'],
  ].map(([id, title]) => ({ id, title })),
  mural: [
    ['urgente-pra-quem', 'Urgente pra quem?'],
    ['sexta-17h58', 'Sexta, 17h58'],
    ['reuniao-rapida', 'Reunião rápida: 1h40'],
    ['mais-cafe', 'Nosso café, mais ainda'],
    ['briefing-simples', 'O briefing era simples'],
    ['voce-ta-no-mudo', 'Você tá no mudo'],
    ['trigesimo-setimo-ajuste', 'Estamos na 37ª alteração'],
    ['so-impulsividade', 'Só impulsividade'],
    ['final-mp4', 'final.mp4'],
    ['o-algoritmo-mudou', 'O algoritmo mudou. De novo.'],
  ].map(([id, title]) => ({ id, title })),
  classicas: [
    { id: 'aprovado', lines: ['Aprovado', 'sem ajustes.'], mark: '✓', paper: '#e8ff83', ink: '#2c145c' },
    { id: 'seu-audio', lines: ['Seu áudio', 'virou figurinha.'], mark: '✳', paper: '#ffc2df', ink: '#41135b' },
    { id: 'reuniao-na-piscina', lines: ['Essa reunião', 'podia ser', 'na piscina.'], mark: '✦', paper: '#b1fbef', ink: '#242060' },
    { id: 'o-unico-prazo', lines: ['O único prazo', 'é 12h.'], mark: '◷', paper: '#ffcc94', ink: '#4b1b68' },
    { id: 'culpa-da-boia', lines: ['Manda no grupo.', 'A culpa é', 'da boia.'], mark: '♡', paper: '#bea1ff', ink: '#2a1352' },
    { id: 'mais-uma-alteracao', lines: ['Só mais uma', 'alteração:', 'me vê picanha.'], mark: '✷', paper: '#ffe986', ink: '#3c185c' },
  ].map(sticker => ({ ...sticker, title: sticker.lines.join(' ') })),
};
const canvas = document.querySelector('#sticker-canvas');
const context = canvas.getContext('2d');
const controls = document.querySelector('.sticker-controls');
const picker = document.querySelector('#sticker-picker');
const shuffle = document.querySelector('#shuffle');
const download = document.querySelector('#download-sticker');
const stickerMessage = document.querySelector('#sticker-message');

let activeCollection;
let unseenStickers;
let currentRender = 0;

function drawClassic({ lines, mark, paper, ink }) {
  context.beginPath();
  context.roundRect(20, 20, 472, 472, 48);
  context.fillStyle = paper;
  context.fill();
  context.strokeStyle = ink;
  context.lineWidth = 8;
  context.stroke();

  context.fillStyle = ink;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '800 86px system-ui, sans-serif';
  context.fillText(mark, 256, 132);

  context.font = 'italic bold 58px Georgia, serif';
  const firstBaseline = 279 - (lines.length - 1) * 31;
  lines.forEach((line, index) => context.fillText(line, 256, firstBaseline + index * 62, 410));

  context.font = '900 22px system-ui, sans-serif';
  context.fillText('CONFRA AEON 2026', 256, 431);
}

function drawMural(image) {
  const width = 348;
  const height = 476;
  const left = (canvas.width - width) / 2;
  const top = (canvas.height - height) / 2;
  context.beginPath();
  context.roundRect(left, top, width, height, 20);
  context.save();
  context.clip();
  context.drawImage(image, left, top, width, height);
  context.restore();
  context.lineWidth = 8;
  context.strokeStyle = '#fff9ff';
  context.stroke();
}

async function showSticker(sticker, animate = false) {
  const render = ++currentRender;
  unseenStickers.delete(sticker);
  download.hidden = true;
  canvas.setAttribute('aria-busy', 'true');
  stickerMessage.classList.add('sr-only');

  let image;
  if (!sticker.lines) {
    image = new Image();
    image.src = `figurinhas/${sticker.id}.webp`;
    try {
      await image.decode();
    } catch {
      if (render !== currentRender) return;
      canvas.hidden = true;
      canvas.removeAttribute('aria-busy');
      stickerMessage.classList.remove('sr-only');
      stickerMessage.textContent = 'A figurinha não carregou. Escolha outra ou tente novamente.';
      return;
    }
  }
  if (render !== currentRender) return;

  context.clearRect(0, 0, canvas.width, canvas.height);
  if (image) drawMural(image);
  else drawClassic(sticker);
  canvas.classList.toggle('is-mural', Boolean(image));
  canvas.setAttribute('aria-label', `Figurinha: ${sticker.title}`);
  canvas.removeAttribute('aria-busy');
  canvas.hidden = false;
  stickerMessage.textContent = sticker.title;
  download.href = canvas.toDataURL('image/png');
  download.download = `confra-aeon-${sticker.id}.png`;
  download.hidden = false;

  if (animate && !motion.matches && canvas.animate) {
    canvas.animate([{ transform: 'rotate(-8deg) scale(.93)' }, { transform: 'rotate(-3deg)' }], {
      duration: 290, easing: 'ease-out',
    });
  }
}

function chooseCollection(name) {
  activeCollection = collections[name];
  unseenStickers = new Set(activeCollection);
  picker.replaceChildren(...activeCollection.map(sticker => new Option(sticker.title, sticker.id)));
  showSticker(activeCollection[0]);
}

if (context) {
  controls.hidden = false;
  chooseCollection(controls.querySelector('input:checked').value);
  for (const radio of controls.querySelectorAll('input')) {
    radio.addEventListener('change', () => chooseCollection(radio.value));
  }
  picker.addEventListener('change', () => showSticker(activeCollection[picker.selectedIndex], true));
  shuffle.addEventListener('click', () => {
    if (unseenStickers.size === 0) {
      unseenStickers = new Set(activeCollection);
      unseenStickers.delete(activeCollection[picker.selectedIndex]);
    }
    const options = [...unseenStickers];
    const sticker = options[Math.floor(Math.random() * options.length)];
    picker.value = sticker.id;
    showSticker(sticker, true);
  });
} else {
  stickerMessage.classList.remove('sr-only');
  stickerMessage.textContent = 'A prévia da figurinha precisa de um navegador com suporte a Canvas.';
}
