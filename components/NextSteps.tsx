'use client';
import { useEffect, useState } from 'react';
import { ArrowDownToLine, ArrowRight, ArrowUpRight, ChevronRight, Copy, Link2, RotateCcw, Send, Share2, Target, TrendingUp, UsersRound, Zap } from 'lucide-react';
import { rub, type Result } from '../lib/finance';
import { actionPlan, industries, recommendations } from '../lib/growth';
import type { Session } from '../lib/session';
import { copyText, downloadImage, invite, shareImage } from '../lib/share';
import { Heading, Logo } from './ui';

const leverIcons = { ticket: TrendingUp, return: UsersRound, automate: Zap };
async function copy(value: string, success: string, notice: (message: string) => void) {
  try { await copyText(value); notice(success); }
  catch { notice('Копирование недоступно. Выделите текст вручную.'); }
}

export function Growth({ session, result, levers, next, notice }: { session: Session; result: Result; levers: ReturnType<typeof recommendations>; next: () => void; notice: (message: string) => void }) {
  return <section>
    <Heading tag={industries[session.industry].name} title="Точки роста">Начните с первой карточки. Порядок учитывает доступность данных, эффект и усилия на запуск.</Heading>
    <div className="growth-grid">
      {levers.map(({ id, label, title, display, period, advice, example, formula, difficulty, template }, i) => {
        const Icon = leverIcons[id];
        return <article className="panel lever" key={id}>
          <div className="section-title"><span className="square"><Icon size={22}/></span><span className="pill">{i === 0 ? 'ПРИОРИТЕТ · ' : ''}{difficulty.toUpperCase()} СЛОЖНОСТЬ</span></div>
          <p className="muted lever-label">{label}</p><h2>{title}</h2>
          <div className="lever-effect"><strong>{display}</strong><small>{period}</small></div>
          {id === 'automate' && <small className="muted">Оценка времени {rub(result.timeValue)} / мес. · денежная экономия {rub(result.cashSavings)} / мес.</small>}
          <p>{advice}</p>
          <div className="example"><strong>Пример</strong><p>{example}</p></div>
          <details><summary>Как посчитано <ChevronRight size={16}/></summary><p>{formula}</p></details>
          <div className="template"><span>{id === 'automate' ? 'Сценарий процесса' : 'Шаблон сообщения'}</span><blockquote>{template}</blockquote></div>
          <button className="button secondary full" type="button" onClick={() => copy(template, 'Шаблон скопирован.', notice)}><Copy size={17}/> Скопировать шаблон</button>
        </article>;
      })}
    </div>
    <div className="actions"><button className="button primary" type="button" onClick={next}>К плану на 7 дней <ArrowRight size={18}/></button></div>
  </section>;
}

export function Plan({ session, plan, isDemo, update, restart, next }: {
  session: Session; plan: ReturnType<typeof actionPlan>; isDemo: boolean; update: (value: Session) => void; restart: () => void; next: () => void;
}) {
  const completed = plan.filter(({ id }) => session.done.includes(id)).length;
  return <section className="flow plan-flow">
    <Heading tag={industries[session.industry].name} title="План на 7 дней">Запускайте по одному небольшому эксперименту и сохраняйте фактические результаты.</Heading>
    <div className="panel plan-progress"><div className="section-title"><h2>Прогресс</h2><strong>{completed} из 7</strong></div><div className="progress" role="progressbar" aria-label="Прогресс плана" aria-valuenow={completed} aria-valuemax={7} aria-valuemin={0}><div style={{ width: completed / 7 * 100 + '%' }}/></div><small>{isDemo ? 'В демо прогресс действует до закрытия страницы.' : 'Прогресс сохраняется на этом устройстве.'}</small></div>
    <ol className="plan-list">{plan.map(({ id, title, action, result: goal }, i) => {
      const checked = session.done.includes(id);
      return <li key={id} className={'panel plan-item' + (checked ? ' done' : '')}>
        <label><input type="checkbox" checked={checked} onChange={() => update({ ...session, done: checked ? session.done.filter((item) => item !== id) : [...session.done, id] })}/><span className="day">ДЕНЬ {i + 1}</span><span className="task-title">{title}</span></label>
        <p>{action}</p><small><Target size={15}/> {goal}</small>
      </li>;
    })}</ol>
    <div className="actions"><button type="button" className="button secondary" onClick={restart}><RotateCcw size={17}/> Повторить диагностику</button><button type="button" className="button primary" onClick={next}>Поделиться результатом <ArrowRight size={18}/></button></div>
  </section>;
}

export function Share({ session, result, isDemo, notice }: { session: Session; result: Result; isDemo: boolean; notice: (message: string) => void }) {
  const [includeMoney, setIncludeMoney] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [publicUrl, setPublicUrl] = useState('');
  useEffect(() => {
    setCanShare(typeof navigator.share === 'function');
    setPublicUrl(new URL('/', window.location.origin).href);
  }, []);
  const lines = includeMoney ? [
    { label: 'Доп. выручка в месяц', value: rub(result.recurringRevenue) },
    { label: 'Марж. прибыль в месяц', value: rub(result.recurringProfit) },
    { label: 'Разовая выручка', value: rub(result.winbackRevenue) },
  ] : [
    { label: 'Средний чек', value: '' },
    { label: 'Возвращение клиентов', value: '' },
    { label: 'Автоматизация', value: '' },
  ];
  const title = industries[session.industry].name + (isDemo ? ' · Демо' : '');
  const telegram = 'https://t.me/share/url?' + new URLSearchParams({ url: publicUrl, text: invite });
  async function webShare() {
    try {
      const file = shareImage(title, lines);
      const data = { title: 'РЕЗЕРВ.', text: invite, url: publicUrl };
      const withFile = { ...data, files: [file] };
      await navigator.share(navigator.canShare?.(withFile) ? withFile : data);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) notice('Не удалось открыть меню отправки. Скачайте PNG или скопируйте ссылку.');
    }
  }
  return <section>
    <Heading tag="КАРТОЧКА РЕЗУЛЬТАТА" title="Поделиться результатом">Отправьте карточку или пригласите знакомого предпринимателя пройти диагностику.</Heading>
    <div className="share-grid">
      <article className="share-card"><div className="brand"><Logo/></div><h2>Точки роста моего бизнеса</h2><p>{title}</p><dl>{lines.map(({ label, value }) => <div key={label}><dt>{label}</dt>{value && <dd>{value}</dd>}</div>)}</dl></article>
      <div className="panel share-tools">
        <h2>Настройки карточки</h2>
        <label className="check"><input type="checkbox" checked={includeMoney} onChange={(event) => setIncludeMoney(event.target.checked)}/><span>Показывать финансовые показатели</span></label>
        <p className="muted">{includeMoney ? 'Суммы появятся в скачанном PNG и в карточке, переданной через системное меню.' : 'В карточке только отрасль и направления роста.'} Ссылка ведёт на главную страницу приложения.</p>
        <blockquote>{invite}</blockquote>
        <button type="button" className="button primary full" onClick={() => {
          try { downloadImage(shareImage(title, lines)); notice('Карточка готова к скачиванию.'); }
          catch { notice('Не удалось создать PNG в этом браузере.'); }
        }}><ArrowDownToLine size={17}/> Скачать PNG</button>
        <a className="button secondary full" href={telegram} target="_blank" rel="noopener noreferrer"><Send size={17}/> Пригласить через Telegram <ArrowUpRight size={14}/></a>
        <button type="button" className="button secondary full" onClick={() => copy(publicUrl, 'Ссылка скопирована.', notice)}><Link2 size={17}/> Скопировать ссылку</button>
        {canShare && <button type="button" className="button secondary full" onClick={webShare}><Share2 size={17}/> Системное меню</button>}
      </div>
    </div>
  </section>;
}
