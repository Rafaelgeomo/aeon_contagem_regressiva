const buoy = document.querySelector('#buoy');
const buoyMessage = document.querySelector('#buoy-message');
const quips = [
  'O cronograma afundou. A gente tá boiando.',
  'Tá no mudo? Aqui só se estiver debaixo d’água.',
  'Manda os ajustes todos juntos. Na segunda.',
  'Briefing aprovado: piscina, churrasco e nossa galera.',
];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let quipIndex = 0;
let buoySpin;

buoy.addEventListener('click', () => {
  buoyMessage.textContent = quips[quipIndex];
  quipIndex = (quipIndex + 1) % quips.length;
  if (motion.matches || !buoy.animate) return;

  buoySpin?.cancel();
  buoySpin = buoy.animate([
    { transform: 'rotate(-9deg)' },
    { transform: 'rotate(351deg)' },
  ], { duration: 630, easing: 'cubic-bezier(.2,.75,.36,1)' });
});

const stickers = [
  { lines: ['Aprovado', 'sem ajustes.'], mark: '✓', paper: '#e8ff83', ink: '#2c145c' },
  { lines: ['Seu áudio', 'virou figurinha.'], mark: '✳', paper: '#ffc2df', ink: '#41135b' },
  { lines: ['Essa reunião', 'podia ser', 'na piscina.'], mark: '✦', paper: '#b1fbef', ink: '#242060' },
  { lines: ['O único prazo', 'é 12h.'], mark: '◷', paper: '#ffcc94', ink: '#4b1b68' },
  { lines: ['Manda no grupo.', 'A culpa é', 'da boia.'], mark: '♡', paper: '#bea1ff', ink: '#2a1352' },
  { lines: ['Só mais uma', 'alteração:', 'me vê picanha.'], mark: '✷', paper: '#ffe986', ink: '#3c185c' },
];
const canvas = document.querySelector('#sticker-canvas');
const context = canvas.getContext('2d');
const shuffle = document.querySelector('#shuffle');
const download = document.querySelector('#download-sticker');
const stickerMessage = document.querySelector('#sticker-message');
let stickerIndex = 0;

function drawSticker({ lines, mark, paper, ink }) {
  context.clearRect(0, 0, 512, 512);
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
  const phrase = lines.join(' ');
  canvas.setAttribute('aria-label', phrase);
  stickerMessage.textContent = phrase;
  download.href = canvas.toDataURL('image/png');
  download.hidden = false;
}

if (context) {
  drawSticker(stickers[stickerIndex]);
  shuffle.addEventListener('click', () => {
    const offset = 1 + Math.floor(Math.random() * (stickers.length - 1));
    stickerIndex = (stickerIndex + offset) % stickers.length;
    drawSticker(stickers[stickerIndex]);
    if (!motion.matches && canvas.animate) {
      canvas.animate([{ transform: 'rotate(-8deg) scale(.93)' }, { transform: 'rotate(-3deg)' }], {
        duration: 290, easing: 'ease-out',
      });
    }
  });
} else {
  shuffle.disabled = true;
  stickerMessage.classList.remove('sr-only');
  stickerMessage.textContent = 'A prévia da figurinha precisa de um navegador com suporte a Canvas.';
}
