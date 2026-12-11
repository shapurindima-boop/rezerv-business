export const invite = 'Я проверил точки роста своего бизнеса. Попробуй и ты — бесплатная диагностика за 60 секунд';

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
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    if (previous instanceof HTMLElement) previous.focus();
    if (!copied) throw Error('Копирование недоступно.');
  }
}

export function shareImage(title: string, lines: { label: string; value: string }[]) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 760;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Создание изображения недоступно.');
  ctx.fillStyle = '#03100E';
  ctx.fillRect(0, 0, 1080, 760);
  const glow = ctx.createRadialGradient(840, 130, 20, 840, 130, 700);
  glow.addColorStop(0, '#153d29');
  glow.addColorStop(1, '#03100e');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 760);
  ctx.strokeStyle = '#264236';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(32, 32, 1016, 696, 32);
  ctx.stroke();
  ctx.fillStyle = '#65F59A';
  ctx.font = '800 48px Manrope Variable, Arial';
  ctx.fillText('РЕЗЕРВ.', 76, 120);
  ctx.fillStyle = '#F5F7F6';
  ctx.font = '800 66px Manrope Variable, Arial';
  ctx.fillText('Точки роста', 76, 245);
  ctx.fillText('моего бизнеса', 76, 323);
  ctx.fillStyle = '#91A79D';
  ctx.font = '600 29px Manrope Variable, Arial';
  ctx.fillText(title, 76, 385, 930);
  lines.forEach(({ label, value }, i) => {
    const y = 496 + i * 58;
    ctx.fillStyle = '#91A79D';
    ctx.fillText(label, 76, y, 520);
    ctx.fillStyle = '#65F59A';
    ctx.textAlign = 'right';
    ctx.fillText(value, 1000, y, 380);
    ctx.textAlign = 'left';
  });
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
