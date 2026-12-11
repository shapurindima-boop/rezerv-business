import qrCode from 'qrcode-generator';

export const invite = 'Я проверил точки роста своего бизнеса. Попробуй и ты — бесплатная диагностика за 60 секунд';
export const cardCopy = {
  kicker: 'БИЗНЕС-ДИАГНОСТИКА',
  title: 'Я нашёл точки роста своего бизнеса',
  question: 'А где скрывается резерв вашего бизнеса?',
  prompt: 'Пройдите бесплатную диагностику за 60 секунд',
};

export type ShareLine = { label: string; value: string };
export function publicAddress(candidate: string) {
  try {
    const url = new URL(candidate);
    const host = url.hostname.replace(/\.$/, '');
    if (url.protocol !== 'https:' || !host.includes('.') || host.endsWith('.localhost')
      || host.endsWith('.local') || host.endsWith('.test') || host.endsWith('.invalid')
      || /^\d+(?:\.\d+){3}$/.test(host) || url.username || url.password) return '';
    return new URL('/', url.origin).href;
  } catch { return ''; }
}

export function makeShareQr(url: string) {
  const address = publicAddress(url);
  if (!address) return null;
  const qr = qrCode(0, 'M');
  qr.addData(address);
  qr.make();
  return qr;
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    const previous = document.activeElement;
    document.body.append(field);
    try {
      field.select();
      if (!document.execCommand('copy')) throw Error('Копирование недоступно.');
    } finally {
      field.remove();
      if (previous instanceof HTMLElement) previous.focus();
    }
  }
}

export function shareImage({ industry, directions, financial, qr }: {
  industry: string; directions: string[]; financial: ShareLine[]; qr: ReturnType<typeof makeShareQr>;
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Создание изображения недоступно.');
  const glow = ctx.createRadialGradient(960, 220, 20, 850, 330, 950);
  glow.addColorStop(0, '#1b6246');
  glow.addColorStop(.52, '#0b2b23');
  glow.addColorStop(1, '#03110e');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const peaks = [[0, 850], [230, 790], [385, 815], [590, 718], [750, 770], [920, 647], [1080, 575]];
  ctx.beginPath();
  peaks.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.lineTo(1080, 1000);
  ctx.lineTo(0, 1000);
  ctx.closePath();
  const mountain = ctx.createLinearGradient(0, 620, 0, 990);
  mountain.addColorStop(0, '#32805d88');
  mountain.addColorStop(1, '#03110e00');
  ctx.fillStyle = mountain;
  ctx.fill();

  ctx.strokeStyle = '#65aa82';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(32, 32, 1016, 1286, 36);
  ctx.stroke();
  function text(value: string, x: number, y: number, size: number, color = '#f5f7f6', weight = 750, maxWidth = 900) {
    if (!ctx) return;
    ctx.fillStyle = color;
    ctx.font = weight + ' ' + size + 'px "Manrope Variable", Arial';
    ctx.fillText(value, x, y, maxWidth);
  }
  ctx.strokeStyle = '#83ffac';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(81, 125); ctx.lineTo(102, 106); ctx.lineTo(119, 115); ctx.lineTo(149, 85);
  ctx.moveTo(129, 85); ctx.lineTo(149, 85); ctx.lineTo(149, 105);
  ctx.stroke();
  text('РЕЗЕРВ.', 177, 115, 49);
  text(cardCopy.kicker, 180, 153, 20, '#a7dbc0', 800);
  text(industry, 78, 244, 30, '#b7dec9');
  text('Я нашёл точки роста', 76, 329, 73);
  text('своего бизнеса', 76, 416, 73);
  text(String(directions.length) + ' рекомендации', 78, 481, 28, '#a7ffbc', 800);
  directions.forEach((label, index) => {
    const y = 545 + index * 64;
    ctx.fillStyle = '#79f9a5';
    ctx.beginPath();
    ctx.arc(91, y - 12, 6, 0, 2 * Math.PI);
    ctx.fill();
    text(label, 113, y, 35, '#e3f2ea', 680);
  });

  if (financial.length) {
    ctx.fillStyle = '#0b251fd9';
    ctx.beginPath();
    ctx.roundRect(76, 724, 928, 228, 22);
    ctx.fill();
    text('Сценарная оценка', 104, 765, 21, '#a7dbc0');
    financial.forEach(({ label, value }, i) => {
      const y = 813 + i * 48;
      text(label, 104, y, 26, '#d3e2d9', 650, 540);
      ctx.textAlign = 'right';
      text(value, 979, y, 29, '#9fffb6', 825, 320);
      ctx.textAlign = 'left';
    });
  } else {
    const bar = ctx.createLinearGradient(0, 732, 0, 950);
    bar.addColorStop(0, '#86ffb5');
    bar.addColorStop(1, '#20a68119');
    ctx.fillStyle = bar;
    [28, 54, 46, 90, 116, 157, 202].forEach((height, i) => {
      ctx.beginPath();
      ctx.roundRect(635 + i * 50, 938 - height, 32, height, [6, 6, 0, 0]);
      ctx.fill();
    });
  }

  ctx.strokeStyle = '#65aa8280';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(78, 990); ctx.lineTo(1002, 990); ctx.stroke();
  const textWidth = qr ? 740 : 910;
  text('А где скрывается резерв', 76, 1071, 53, '#f5f7f6', 810, textWidth);
  text('вашего бизнеса?', 76, 1136, 53, '#f5f7f6', 810, textWidth);
  text('Пройдите бесплатную диагностику', 78, 1210, 30, '#9fffb6', 770, textWidth);
  text('за 60 секунд', 78, 1250, 30, '#9fffb6', 770, textWidth);
  if (qr) {
    const count = qr.getModuleCount();
    const cell = Math.floor(166 / (count + 8));
    const size = cell * (count + 8);
    const x = 1002 - size;
    const y = 1260 - size;
    ctx.fillStyle = '#fff';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#03110e';
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) ctx.fillRect(x + (col + 4) * cell, y + (row + 4) * cell, cell, cell);
      }
    }
  }
  const base64 = canvas.toDataURL('image/png').split(',')[1];
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  return new File([bytes], 'rezerv.png', { type: 'image/png' });
}

export function downloadImage(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
