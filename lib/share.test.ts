import { describe, expect, it } from 'vitest';
import { makeShareQr } from './share';
import { publicAddress, releaseAddress } from './site';

describe('Публичная ссылка на карточке', () => {
  it('удаляет путь, параметры и фрагмент из HTTPS-адреса', () => {
    expect(publicAddress('https://example.com/report?income=1000#step')).toBe('https://example.com/');
  });
  it.each(['', 'http://example.com', 'https://localhost:3000', 'https://127.0.0.1:3000', 'https://rezerv.local'])('пропускает QR для адреса %s', (url) => {
    expect(makeShareQr(url)).toBeNull();
  });
  it('создаёт QR с корректной зоной вокруг модулей', () => {
    const qr = makeShareQr('https://example.com/');
    expect(qr?.getModuleCount()).toBeGreaterThanOrEqual(21);
    expect(qr?.createDataURL(4, 16)).toMatch(/^data:image\/gif;base64,/);
  });
  it('использует постоянный домен Vercel, если адрес не задан явно', () => {
    expect(releaseAddress('', 'rezerv.example.com')).toBe('https://rezerv.example.com/');
    expect(releaseAddress('https://example.com/any', 'rezerv.example.com')).toBe('https://example.com/');
    expect(releaseAddress('http://localhost:3000')).toBe('');
  });
});
