'use client';
import { ArrowRight, Check, ChevronRight, Copy, RotateCcw, ShoppingCart, Target, UsersRound, Zap } from 'lucide-react';
import { rub, type Result } from '../lib/finance';
import { actionPlan, industries, recommendations } from '../lib/growth';
import type { Session } from '../lib/session';
import { copyText } from '../lib/share';
import { Heading } from './ui';

const leverIcons = { ticket: ShoppingCart, return: UsersRound, automate: Zap };

export function Growth({ session, result, levers, next, notice }: { session: Session; result: Result; levers: ReturnType<typeof recommendations>; next: () => void; notice: (message: string) => void }) {
  return <section className="growth-page">
    <Heading tag={industries[session.industry].name} title="Точки роста">Начните с первой рекомендации. Откройте карточку, чтобы увидеть шаги и готовый шаблон.</Heading>
    <div className="growth-grid">
      {levers.map(({ id, label, title, display, period, advice, example, formula, difficulty, template }, i) => {
        const Icon = leverIcons[id];
        return <details className="panel lever" key={id}>
          <summary className="lever-summary">
            <span className="square"><Icon size={23}/></span>
            <span className="lever-summary-copy">
              <strong className="lever-title">{label}</strong>
              <span className="lever-subtitle">{title}</span>
              <span className="lever-effect"><strong>{display}</strong><small>{period}</small></span>
              <span className="lever-meta">Приоритет {i + 1} · {difficulty.toLowerCase()} сложность</span>
              <span className="lever-advice-preview">{advice}</span>
            </span>
            <ChevronRight size={19} className="lever-chevron"/>
          </summary>
          <div className="lever-body">
            <p>{advice}</p>
            <div className="example"><strong>Пример</strong><p>{example}</p></div>
            {id === 'automate' && <p className="muted">Оценка времени {rub(result.timeValue)} / мес. · денежная экономия {rub(result.cashSavings)} / мес.</p>}
            <details className="lever-formula"><summary>Как посчитано <ChevronRight size={16}/></summary><p>{formula}</p></details>
            <div className="template"><span>{id === 'automate' ? 'Сценарий процесса' : 'Шаблон сообщения'}</span><blockquote>{template}</blockquote></div>
            <button className="button secondary full" type="button" onClick={async () => {
              try { await copyText(template); notice('Шаблон скопирован.'); }
              catch { notice('Копирование недоступно. Выделите текст вручную.'); }
            }}><Copy size={17}/> Скопировать шаблон</button>
          </div>
        </details>;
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
    <Heading tag={industries[session.industry].name} title="План на 7 дней">Запускайте по одному эксперименту и записывайте фактические результаты.</Heading>
    <div className="panel plan-progress">
      <div className="section-title"><h2>Прогресс</h2><strong>{completed} из {plan.length}</strong></div>
      <div className="progress" role="progressbar" aria-label="Прогресс плана" aria-valuenow={completed} aria-valuemax={plan.length} aria-valuemin={0}><div style={{ width: completed / plan.length * 100 + '%' }}/></div>
      <small>{isDemo ? 'В демо прогресс действует до закрытия страницы.' : 'Прогресс сохраняется на этом устройстве.'}</small>
    </div>
    <ol className="plan-list">{plan.map(({ id, title, action, result: goal }, i) => {
      const checked = session.done.includes(id);
      return <li key={id} className={'plan-item' + (checked ? ' done' : '')}>
        <label className="panel timeline-content">
          <input className="sr-only" type="checkbox" checked={checked} onChange={() => update({ ...session, done: checked ? session.done.filter((item) => item !== id) : [...session.done, id] })}/>
          <span className="timeline-dot" aria-hidden="true"><Check size={14} strokeWidth={3}/></span>
          <span className="task-top"><span className="day">День {i + 1}</span><span className="task-title">{title}</span></span>
          <span className="task-action">{action}</span><small><Target size={15}/> {goal}</small>
        </label>
      </li>;
    })}</ol>
    <div className="actions"><button type="button" className="button secondary" onClick={restart}><RotateCcw size={17}/> Повторить диагностику</button><button type="button" className="button primary" onClick={next}>Поделиться результатом <ArrowRight size={18}/></button></div>
  </section>;
}
