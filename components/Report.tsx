'use client';
import { Activity, ArrowRight, Banknote, ChevronRight, Clock3, Database, Settings2, ShieldCheck, TrendingUp, UsersRound, Wallet, Zap } from 'lucide-react';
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
    { id: 'revenue', label: 'Дополнительная выручка', icon: TrendingUp, value: result.recurringRevenue, info: 'В месяц · рост среднего чека' },
    { id: 'winback-revenue', label: 'Выручка от возврата', icon: UsersRound, value: result.winbackRevenue, info: 'Разово · одна кампания' },
    { id: 'winback-profit', label: 'Прибыль от возврата', icon: Banknote, value: result.winbackProfit, info: 'Разово · маржинальная прибыль' },
    { id: 'hours', label: 'Освобождённое время', icon: Clock3, value: result.hours, info: 'В месяц · оценка времени ' + rub(result.timeValue), format: hoursLabel },
    { id: 'cash', label: 'Денежная экономия', icon: ShieldCheck, value: result.cashSavings, info: result.cashSavings == null ? 'После подтверждения сокращения затрат' : 'В месяц · в пределах стоимости времени' },
    { id: 'setup', label: 'Расходы на запуск', icon: Database, value: result.setup, info: 'Разовые расходы на внедрение' },
    { id: 'monthly', label: 'Расходы на обслуживание', icon: Settings2, value: result.monthly, info: 'Регулярные расходы в месяц' },
  ];
  return <section className="report-page">
    <Heading tag={industries[session.industry].name} title="Ваш резерв роста">Сравните, как рост среднего чека, возврат клиентов и автоматизация меняют результат.</Heading>
    <div className="report-layout">
      <div className="report-results">
        <article className="panel report-feature" data-visual>
          <div className="report-feature-head">
            <span className="square"><Wallet size={22}/></span><span className="pill">Оценка по сценарию</span>
            <h2>Потенциальная маржинальная прибыль</h2>
            <strong><MotionNumber value={result.recurringProfit} format={rub} reduced={reduced}/></strong>
            <p>Дополнительно в месяц · до расходов на внедрение</p>
          </div>
          <ReportChart result={result} reduced={reduced}/>
          <p className="chart-caption">Ежемесячные показатели, ₽</p>
        </article>
        <div className="metrics" aria-label="Другие показатели отчёта">
          {metrics.map(({ id, label, icon: Icon, value, info, format }) => <article key={id} className="metric" data-metric={id}>
            <span className="metric-label"><Icon size={19}/>{label}</span><strong><MotionNumber value={value} format={format ?? rub} reduced={reduced}/></strong><small>{info}</small>
          </article>)}
        </div>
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
