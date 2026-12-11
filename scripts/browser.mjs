import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium, devices } from 'playwright';

const port = process.env.QA_PORT || '3417';
const url = 'http://127.0.0.1:' + port + '/';
const server = spawn(process.execPath, ['scripts/serve.mjs'], { env: { ...process.env, PORT: port }, stdio: 'inherit' });
let browser;
const issues = [];
try {
  for (let attempt = 0; ; attempt++) {
    if (server.exitCode != null) throw Error('Production-сервер остановился.');
    if (await fetch(url).then((response) => response.ok, () => false)) break;
    if (attempt === 30) throw Error('Production-сервер не запустился.');
    await sleep(100);
  }
  await mkdir('qa', { recursive: true });
  browser = await chromium.launch(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {});
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const mobile = await browser.newContext({ ...devices['Pixel 7'], reducedMotion: 'reduce' });
  await desktop.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: (data) => {
      window.shareData = { url: data.url, text: data.text, file: data.files?.[0].name };
      return Promise.resolve();
    } });
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
  });
  const page = await desktop.newPage();
  const phone = await mobile.newPage();
  for (const surface of [page, phone]) {
    surface.on('pageerror', (error) => issues.push(error.message));
    surface.on('console', (message) => { if (message.type() === 'error') issues.push(message.text()); });
  }
  const button = (surface, name) => surface.getByRole('button', { name, exact: true });
  const heading = (surface, name) => surface.getByRole('heading', { name, level: 1, exact: true }).waitFor();
  const market = (surface) => surface.locator('[data-metric=revenue] strong span');
  const fit = async (surface) => {
    const size = await surface.evaluate(() => ({
      viewport: window.innerWidth, document: document.documentElement.scrollWidth, heading: document.querySelector('h1')?.textContent,
    }));
    assert.ok(size.document <= size.viewport, 'Горизонтальная прокрутка: ' + JSON.stringify(size));
  };
  const shot = async (surface, name) => {
    await fit(surface);
    await surface.screenshot({ path: 'qa/' + name + '.png', scale: 'css', animations: 'disabled' });
  };
  const nav = async (surface, name) => button(surface, name).click();
  const png = async (name) => {
    const [download] = await Promise.all([page.waitForEvent('download'), nav(page, 'Скачать PNG')]);
    assert.equal(download.suggestedFilename(), 'rezerv.png');
    await download.saveAs('qa/' + name + '.png');
    const bytes = await readFile('qa/' + name + '.png');
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [1080, 1350]);
    return bytes;
  };
  await page.goto(url);
  await page.locator('.hero-plot svg').first().waitFor();
  await page.locator('.recharts-area-curve').waitFor();
  await sleep(900);
  await shot(page, '01-home-desktop');
  await nav(page, 'Установить приложение');
  if (await page.getByRole('dialog').isVisible()) await nav(page, 'Понятно');
  await nav(page, 'Начать диагностику');
  await nav(page, 'На главную');
  await nav(page, 'Начать диагностику');
  await nav(page, 'РЕЗЕРВ. На главную');
  await nav(page, 'Демо-отчёт');
  await heading(page, 'Ваш резерв роста');
  assert.match(await market(page).getAttribute('aria-label'), /87.500/);
  assert.match(await page.locator('.demo-strip').innerText(), /вымышленные/);
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await nav(page, 'Своя диагностика');
  await heading(page, 'Чем вы занимаетесь?');
  assert.equal(await button(page, 'К показателям').isDisabled(), true);
  await shot(page, '02-industry-desktop');
  for (const name of ['Розничная торговля', 'Онлайн-бизнес', 'Производство', 'Кафе и рестораны', 'Другое', 'Услуги и сервисы']) {
    await page.getByRole('button', { name: new RegExp(name) }).click();
    assert.equal(await page.getByRole('button', { name: new RegExp(name) }).getAttribute('aria-pressed'), 'true');
  }
  await nav(page, 'К показателям');
  await heading(page, 'Показатели бизнеса');
  await nav(page, 'К отрасли');
  await nav(page, 'К показателям');
  await nav(page, 'Получить отчёт');
  assert.match(await page.locator('form [role=alert]').innerText(), /хотя бы один/);
  await page.locator('#revenue').fill('-1');
  await page.locator('#margin').fill('101');
  await page.locator('#ticket').fill('1000000001');
  await nav(page, 'Получить отчёт');
  assert.equal(await page.locator('[aria-invalid=true]').count(), 3);
  await shot(page, '03-input-errors-desktop');
  for (const [id, value] of Object.entries({ revenue: '1 000 000', ticket: '2000', margin: '40', inactive: '300', hours: '10', hourly: '600', monthly: '1500' })) {
    await page.locator('#' + id).fill(value);
  }
  await page.evaluate(() => {
    window.analysisObserved = false;
    const nativeFrame = window.requestAnimationFrame.bind(window);
    const observer = new MutationObserver(() => {
      if (!document.querySelector('.analysis')) return;
      window.analysisObserved = true;
      observer.disconnect();
    });
    observer.observe(document.querySelector('main'), { childList: true, subtree: true });
    // Preserve the actual analysis DOM during the visual capture only.
    window.requestAnimationFrame = (callback) => {
      if (callback.name === 'step' || document.querySelector('.analysis')) {
        return nativeFrame((time) => setTimeout(() => callback(time), 60));
      }
      return nativeFrame(callback);
    };
  });
  await nav(page, 'Получить отчёт');
  await page.locator('.analysis').waitFor();
  await shot(page, '04-analysis-desktop');
  await heading(page, 'Ваш резерв роста');
  assert.equal(await page.evaluate(() => window.analysisObserved), true);
  assert.match(await market(page).getAttribute('aria-label'), /70.000/);
  assert.match(await page.locator('.metrics').innerText(), /разово/i);
  await page.getByText('Формулы и ограничения', { exact: true }).click();
  assert.equal(await page.locator('.methodology').getAttribute('open'), '');
  for (const [name, amount] of [['Осторожный', /30.000/], ['Оптимистичный', /120.000/], ['Базовый', /70.000/]]) {
    await nav(page, name);
    assert.match(await market(page).getAttribute('aria-label'), amount);
  }
  for (const name of ['Рост среднего чека', 'Доля вернувшихся клиентов', 'Сокращение рутины']) {
    await page.getByRole('slider', { name }).press('ArrowRight');
  }
  assert.match(await market(page).getAttribute('aria-label'), /80.000/);
  await page.getByLabel('Подтверждаю фактическое сокращение затрат').check();
  await page.getByLabel('Сокращение расходов, ₽ / мес.').fill('2 100');
  assert.match(await page.locator('[data-metric=cash] strong span').getAttribute('aria-label'), /2.100/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(350);
  assert.match(await page.locator('.report-feature-head > strong span').getAttribute('aria-label'), /32.000/);
  assert.equal(await page.locator('[data-metric]').count(), 7);
  await shot(page, '05-report-desktop');
  await nav(page, 'Открыть точки роста');
  await heading(page, 'Точки роста');
  assert.equal(await page.locator('.lever').count(), 3);
  assert.match(await page.locator('.growth-grid').innerText(), /Повторная запись/);
  await page.locator('.lever > summary').first().press('Enter');
  await page.getByText('Как посчитано', { exact: true }).first().click();
  await button(page, 'Скопировать шаблон').first().click();
  assert.ok((await page.evaluate(() => navigator.clipboard.readText())).length > 15);
  await nav(page, 'Закрыть уведомление');
  await shot(page, '06-growth-desktop');
  await nav(page, 'К плану на 7 дней');
  await heading(page, 'План на 7 дней');
  assert.equal(await page.locator('.plan-item').count(), 7);
  await page.locator('.timeline-content').first().click();
  assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuenow'), '1');
  await shot(page, '07-plan-desktop');
  await page.reload();
  await nav(page, 'Продолжить диагностику');
  await heading(page, 'План на 7 дней');
  assert.equal(await page.locator('.plan-item input').first().isChecked(), true);
  await nav(page, 'Поделиться результатом');
  await heading(page, 'Поделиться результатом');
  const financeSwitch = page.getByLabel('Показывать финансовые показатели');
  assert.equal(await financeSwitch.isChecked(), false);
  assert.doesNotMatch(await page.locator('.share-card').innerText(), /₽/);
  await shot(page, '08-share-private-desktop');
  const safe = await png('09-export-private');
  await financeSwitch.check();
  assert.match(await page.locator('.share-card').innerText(), /₽/);
  assert.notDeepEqual(await png('10-export-financial'), safe);
  await shot(page, '11-share-financial-desktop');
  assert.equal(await page.getByRole('link', { name: 'Пригласить через Telegram' }).count(), 0);
  assert.equal(await page.getByRole('img', { name: 'QR-код публичной страницы диагностики' }).count(), 0);
  await nav(page, 'Скопировать приглашение');
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /бесплатная диагностика за 60 секунд/);
  await nav(page, 'Скопировать локальный адрес');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), url);
  await nav(page, 'Системное меню');
  assert.equal(await page.evaluate(() => window.shareData.file), 'rezerv.png');
  assert.equal(await page.evaluate(() => window.shareData.url), undefined);
  await nav(page, 'План на 7 дней');
  await nav(page, 'Повторить диагностику');
  await nav(page, 'К показателям');
  assert.equal(await page.locator('#revenue').inputValue(), '1 000 000');
  await nav(page, 'Удалить данные');
  await nav(page, 'Отмена');
  assert.notEqual(await page.evaluate(() => localStorage.getItem('rezerv-v1')), null);
  await nav(page, 'Удалить данные');
  await nav(page, 'Удалить');
  assert.equal(await page.evaluate(() => localStorage.getItem('rezerv-v1')), null);

  await phone.goto(url);
  await phone.locator('.hero-plot svg').first().waitFor();
  await shot(phone, '12-home-mobile');
  const manifest = await (await mobile.request.get(url + 'manifest.webmanifest')).json();
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.icons.length, 2);
  for (const icon of manifest.icons) assert.equal((await mobile.request.get(url + icon.src.slice(1))).ok(), true);
  await phone.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  const cdp = await mobile.newCDPSession(phone);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  // Playwright's isolated context is private and cannot perform the OS install.
  assert.deepEqual(installabilityErrors.filter(({ errorId }) => errorId !== 'in-incognito'), []);
  await cdp.detach();
  await mobile.setOffline(true);
  await phone.reload();
  await nav(phone, 'Начать диагностику');
  await phone.getByRole('button', { name: /Кафе и рестораны/ }).click();
  await shot(phone, '13-industry-mobile');
  await nav(phone, 'К показателям');
  await phone.locator('#revenue').fill('0');
  await shot(phone, '14-input-mobile');
  await nav(phone, 'Получить отчёт');
  await heading(phone, 'Ваш резерв роста');
  assert.equal(await market(phone).getAttribute('aria-label'), '0 ₽');
  assert.match(await phone.locator('.metric').nth(1).innerText(), /—/);
  await shot(phone, '15-report-mobile');
  await nav(phone, 'Открыть точки роста');
  assert.match(await phone.locator('.growth-grid').innerText(), /Комбо к популярному блюду/);
  await shot(phone, '16-growth-mobile');
  await nav(phone, 'К плану на 7 дней');
  await phone.locator('.timeline-content').first().click();
  await shot(phone, '17-plan-mobile');
  await nav(phone, 'Поделиться результатом');
  await shot(phone, '18-share-mobile');
  await phone.reload();
  await nav(phone, 'Продолжить диагностику');
  await heading(phone, 'Поделиться результатом');
  await nav(phone, 'План на 7 дней');
  assert.equal(await phone.getByRole('progressbar').getAttribute('aria-valuenow'), '1');
  const publicContext = await browser.newContext({ serviceWorkers: 'block' });
  const publicPage = await publicContext.newPage();
  const publicUrl = 'https://rezerv.example.com/';
  await publicContext.route((requestUrl) => requestUrl.host === 'rezerv.example.com', async (route) => {
    const incoming = new URL(route.request().url());
    const response = await publicContext.request.get(new URL(incoming.pathname + incoming.search, url).href);
    await route.fulfill({ response });
  });
  await publicPage.goto(publicUrl);
  await nav(publicPage, 'Демо-отчёт');
  await nav(publicPage, 'Поделиться');
  await publicPage.getByRole('img', { name: 'QR-код публичной страницы диагностики' }).waitFor();
  const telegramButton = publicPage.getByRole('link', { name: 'Пригласить через Telegram' });
  const telegram = new URL(await telegramButton.getAttribute('href'));
  assert.equal(telegram.host, 't.me');
  assert.equal(telegram.searchParams.get('url'), publicUrl);
  assert.match(telegram.searchParams.get('text'), /бесплатная диагностика за 60 секунд/);
  await publicContext.route((requestUrl) => requestUrl.host === 't.me', (route) => route.fulfill({ body: 'Telegram share test' }));
  const [popup] = await Promise.all([publicPage.waitForEvent('popup'), telegramButton.click()]);
  await popup.waitForURL(telegram.href);
  await popup.close();
  await publicContext.close();

  for (const width of [320, 375, 390, 430, 768, 1024]) {
    const compact = await desktop.newPage();
    await compact.emulateMedia({ reducedMotion: 'reduce' });
    await compact.setViewportSize({ width, height: 900 });
    await compact.goto(url);
    await compact.locator('.hero-plot svg').first().waitFor();
    await shot(compact, '19-home-' + width);
    await nav(compact, 'Начать диагностику');
    await compact.getByRole('button', { name: /Розничная торговля/ }).click();
    await fit(compact);
    await nav(compact, 'К показателям');
    await fit(compact);
    await nav(compact, 'РЕЗЕРВ. На главную');
    await nav(compact, 'Демо-отчёт');
    await heading(compact, 'Ваш резерв роста');
    await fit(compact);
    for (const tab of ['Точки роста', 'План на 7 дней', 'Поделиться']) {
      await nav(compact, tab);
      await fit(compact);
    }
    await compact.close();
  }
  const contrast = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const luminance = (hex) => {
      const channels = hex.trim().replace('#', '').match(/../g).map((channel) => parseInt(channel, 16) / 255);
      return channels.map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
        .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
    };
    return [['--text', '--surface'], ['--muted', '--raised'], ['--muted-green', '--surface'], ['--accent', '--raised']]
      .map(([fg, bg]) => (luminance(root.getPropertyValue(fg)) + .05) / (luminance(root.getPropertyValue(bg)) + .05));
  });
  assert.ok(contrast.every((ratio) => ratio >= 4.5));
  console.log('Контраст 4 основных пар: ' + contrast.map((ratio) => ratio.toFixed(2)).join(', '));
  assert.deepEqual(issues, []);
  console.log('Playwright: 8 экранов, 1440×900 и 412×839, граничный ввод, сценарии, хранение, PNG, ссылки, Web Share (test double), PWA offline. Ошибок браузера: 0.');
} finally {
  await browser?.close();
  server.kill();
}
