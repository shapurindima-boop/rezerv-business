'use client';
import { useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowUpRight, Check, Link2, Send, Share2 } from 'lucide-react';
import { rub, type Result } from '../lib/finance';
import { industries, type recommendations } from '../lib/growth';
import type { Session } from '../lib/session';
import { cardCopy, copyText, downloadImage, invite, makeShareQr, shareImage } from '../lib/share';
import { publicAddress } from '../lib/site';
import { Heading, Logo } from './ui';

export default function Share({ session, result, levers, isDemo, notice, releaseUrl }: {
  session: Session; result: Result; levers: ReturnType<typeof recommendations>; isDemo: boolean; notice: (message: string) => void; releaseUrl: string;
}) {
  const [includeMoney, setIncludeMoney] = useState(false);
  const [addresses, setAddresses] = useState({ local: '', public: '' });
  const [canShare, setCanShare] = useState(false);
  useEffect(() => {
    const address = new URL('/', window.location.origin).href;
    setAddresses({ local: address, public: releaseUrl || publicAddress(address) });
    setCanShare(typeof navigator.share === 'function');
  }, [releaseUrl]);
  const qr = useMemo(() => makeShareQr(addresses.public), [addresses.public]);
  const directions = levers.map(({ label }) => label);
  const financial = includeMoney ? [
    { label: 'Доп. выручка в месяц', value: rub(result.recurringRevenue) },
    { label: 'Марж. прибыль в месяц', value: rub(result.recurringProfit) },
    { label: 'Разовая выручка', value: rub(result.winbackRevenue) },
  ] : [];
  const industry = industries[session.industry].name + (isDemo ? ' · Демо' : '');
  const telegram = new URL('https://t.me/share/url');
  telegram.searchParams.set('text', invite);
  if (addresses.public) telegram.searchParams.set('url', addresses.public);
  const createFile = () => shareImage({ industry, directions, financial, qr });

  async function copy(value: string) {
    try { await copyText(value); notice('Скопировано.'); }
    catch { notice('Копирование недоступно в этом браузере.'); }
  }

  async function webShare() {
    try {
      const file = createFile();
      const data = { title: 'РЕЗЕРВ.', text: invite, ...(addresses.public ? { url: addresses.public } : {}) };
      const withFile = { ...data, files: [file] };
      await navigator.share(navigator.canShare?.(withFile) ? withFile : data);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) notice('Не удалось открыть меню отправки. Скачайте PNG.');
    }
  }
  return <section className="share-page">
    <Heading tag="Карточка результата" title="Поделиться результатом">Отправьте карточку знакомому предпринимателю и предложите пройти диагностику.</Heading>
    <div className="share-grid">
      <article className="share-card" data-visual>
        <div className="share-decoration" aria-hidden="true">{[12, 21, 17, 35, 44, 58, 76].map((height) => <i key={height} style={{ height: height + '%' }}/>)}</div>
        <div className="brand"><Logo/></div>
        <span className="card-kicker">{cardCopy.kicker}</span>
        <h2>{cardCopy.title}</h2>
        <p>{industry} · {directions.length} рекомендации</p>
        <ul className="share-directions">{directions.map((label) => <li key={label}><Check size={15}/>{label}</li>)}</ul>
        {financial.length > 0 && <dl className="share-financial" aria-label="Сценарная финансовая оценка">{financial.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
        <div className="share-invite"><div><strong>{cardCopy.question}</strong><p>{cardCopy.prompt}</p></div>
          {qr && <img width={80} height={80} src={qr.createDataURL(4, 16)} alt="QR-код публичной страницы диагностики"/>}
        </div>
      </article>
      <div className="panel share-tools">
        <h2>Настройки карточки</h2>
        <label className="check"><input type="checkbox" checked={includeMoney} onChange={(event) => setIncludeMoney(event.target.checked)}/><span>Показывать финансовые показатели</span></label>
        <p className="muted">{includeMoney ? 'Суммы появятся в изображении. Ссылка ведёт на главную страницу приложения.' : 'Карточка показывает отрасль и направления роста.'}</p>
        {addresses.public
          ? <a className="button primary full" href={telegram.href} target="_blank" rel="noopener noreferrer"><Send size={17}/> Пригласить через Telegram <ArrowUpRight size={14}/></a>
          : <button type="button" className="button primary full" onClick={() => copy(invite)}><Send size={17}/> Скопировать приглашение</button>}
        <button type="button" className="button secondary full" onClick={() => {
          try { downloadImage(createFile()); notice('Карточка готова к скачиванию.'); }
          catch { notice('Не удалось создать PNG в этом браузере.'); }
        }}><ArrowDownToLine size={17}/> Скачать PNG</button>
        <button type="button" className="button secondary full" disabled={!addresses.local} onClick={() => copy(addresses.public || addresses.local)}><Link2 size={17}/> {addresses.public ? 'Скопировать ссылку' : 'Скопировать локальный адрес'}</button>
        {canShare && <button type="button" className="button secondary full" onClick={webShare}><Share2 size={17}/> Системное меню</button>}
        {!addresses.public && <small className="muted">Telegram и QR-код станут доступны после настройки публичного HTTPS-адреса.</small>}
      </div>
    </div>
  </section>;
}
