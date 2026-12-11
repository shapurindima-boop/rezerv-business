'use client';
import { Activity, ArrowRight, ChevronRight, Clock3, Database, ShieldCheck, TrendingUp, UsersRound, Wallet, Zap } from 'lucide-react';
import { limits, rub, scenarios, type Result } from '../lib/finance';
import { industries } from '../lib/growth';
import { confirmedCut, scenarioKeys, type Session } from '../lib/session';
import { ReportChart, hoursLabel } from './Charts';
import { Heading, MotionNumber } from './ui';

const sliders = [
  { key: 'growth', label: 'Рост среднего чека', icon: TrendingUp },
  { key: 'returnRate', label: 'Доля вернувшихся клиентов', icon: UsersRound },
  { key: 'automation', label: 'Сокращение рутины', icon: Zap },
] as const;

export default function Report({ session, result, update, next, reduced }: {
  session: Session; result: Result; update: (session: Session) => void; next: () => void; reduced: boolean;
}) {
  const metrics = [
    { label: 'Дополнительная выручка', icon: TrendingUp, value: result.recurringRevenue, info: 'За месяц · рост среднего чека' },
    { label: 'Маржинальная прибыль', icon: Wallet, value: result.recurringProfit, info: 'За месяц · до расходов на внедрение' },
    { label: 'Возвращение клиентов', icon: UsersRound, value: result.winbackRevenue, info: 'Разовая выручка · марж. прибыль ' + rub(result.winbackProfit) },
    { label: 'Освобождённое время', icon: Clock3, value: result.hours, info: 'За месяц · оценка времени ' + rub(result.timeValue), format: hoursLabel },
    { label: 'Денежная экономия', icon: ShieldCheck, value: result.cashSavings, info: result.cashSavings == null ? 'Появится при подтверждённом сокращении затрат' : 'За месяц · в пределах оценки стоимости времени' },
    { label: 'Расходы на внедрение', icon: Database, value: result.setup, info: 'Разово · регулярно ' + rub(result.monthly) + ' / мес.' },
  ];
  return <section>
    <Heading tag={industries[session.industry].name} title="Ваш резерв роста">Проверьте, как разные допущения меняют результат. Все суммы и часы — оценка.</Heading>
    <div className="report-layout">
      <div className="report-results">
        <div className="metrics">
          {metrics.map(({ label, icon: Icon, value, info, format }, i) => <article key={label} className={'metric' + (i === 0 ? ' main-metric' : '')}>
            <span className="metric-label"><Icon size={19}/>{label}</span><strong><MotionNumber value={value} format={format ?? rub} reduced={reduced}/></strong><small>{info}</small>
          </article>)}
        </div>
        <div className="panel chart-panel"><div className="section-title"><h2>Показатели за месяц</h2><span className="muted">₽</span></div><ReportChart result={result} reduced={reduced}/></div>
      </div>
      <aside className="panel simulator">
        <div className="section-title"><h2>Симулятор</h2><span className="square"><Activity size={18}/></span></div>
        <p className="muted">Выберите сценарий или задайте свои допущения.</p>
        <div className="scenario-group" role="group" aria-label="Сценарий">
          {scenarioKeys.map((id) => <button type="button" key={id} aria-pressed={session.scenario === id} onClick={() => update({ ...session, scenario: id, assumptions: scenarios[id] })}>{scenarios[id].label}</button>)}
        </div>
        {sliders.map(({ key, label, icon: Icon }) => <label className="slider" key={key}>
          <span><span className="inline"><Icon size={16}/>{label}</span><strong>{session.assumptions[key]}%</strong></span>
          <input type="range" min="0" max={limits[key]} step="1" value={session.assumptions[key]} aria-label={label} onChange={(event) => update({ ...session, assumptions: { ...session.assumptions, [key]: Number(event.target.value) } })}/>
          <small><span>0%</span><span>{limits[key]}%</span></small>
        </label>)}
        <label className="check"><input type="checkbox" checked={session.confirmed} onChange={(event) => update({ ...session, confirmed: event.target.checked })}/><span>Подтверждаю фактическое сокращение затрат</span></label>
        {session.confirmed && <label className="field cut"><span>Сокращение расходов, ₽ / мес.</span><span className="field-control"><input type="text" inputMode="decimal" maxLength={25} placeholder="Например, 2 000" value={session.cut} onChange={(event) => update({ ...session, cut: event.target.value })}/></span><small>{session.cut && confirmedCut(session) == null ? 'Введите число от 0 до 1 000 000 000 000.' : 'Укажите сумму. Для оценки нужен объём рутины и стоимость часа.'}</small></label>}
        <button type="button" className="button primary full" onClick={next}>Открыть точки роста <ArrowRight size={18}/></button>
      </aside>
    </div>
    <details className="panel methodology"><summary>Формулы и ограничения <ChevronRight size={17}/></summary>
      <ul>
        <li>Ежемесячная выручка от роста чека = месячная выручка × рост среднего чека.</li>
        <li>Ежемесячная маржинальная прибыль = дополнительная выручка × маржинальность дополнительных продаж.</li>
        <li>Разовая выручка = уникальные неактивные клиенты × доля возврата × средний чек. Разовая маржинальная прибыль = разовая выручка × маржинальность.</li>
        <li>Часы в месяц = часы рутины в неделю × доля сокращения × 52 / 12. Стоимость времени = часы в месяц × стоимость часа.</li>
        <li>Денежная экономия ограничена подтверждённым сокращением расходов и стоимостью освобождённого времени.</li>
        <li>Предполагаем неизменный объём покупок действующих клиентов и одну покупку на вернувшегося клиента. Исключайте ожидаемые покупки возвращённой базы из исходной выручки.</li>
        <li>Прочерк означает, что исходных данных недостаточно. Расходы указаны отдельно. Модель не учитывает сезонность, налоги и изменение спроса.</li>
      </ul>
    </details>
  </section>;
}
