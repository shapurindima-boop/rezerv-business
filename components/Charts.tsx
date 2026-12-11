'use client';
import { useId } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowUpRight, ChartNoAxesCombined } from 'lucide-react';
import { calculate, demo, num, rub, scenarios, validate, type Result } from '../lib/finance';

const example = calculate(validate(demo).values, scenarios.base);
const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл'];
const ramp = [.08, .21, .18, .43, .51, .72, 1];
const preview = months.map((month, i) => ({ month, amount: (example.recurringRevenue ?? 0) * ramp[i] }));
const tooltip = { background: '#0d211c', border: '1px solid #315547', borderRadius: 10 };
export const hoursLabel = (value: number | null) => value == null ? '—' : num(value) + ' ч';

export function HeroChart({ reduced }: { reduced: boolean }) {
  const gradient = useId();
  return <section className="hero-graphic" data-visual aria-label="Демонстрационный график дополнительной выручки">
    <div className="graphic-orbit" aria-hidden="true"/>
    <div className="market-panel">
      <div className="market-top"><span className="square"><ChartNoAxesCombined size={21}/></span><span className="market-title">Потенциал роста<small>Модель дополнительной выручки</small></span><span className="pill demo-badge"><i/> ДЕМО</span></div>
      <div className="market-value">+{rub(example.recurringRevenue)}<span> / мес.</span></div>
      <div className="market-change"><ArrowUpRight size={15}/> +{scenarios.base.growth}% к среднему чеку</div>
      <div className="hero-plot">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart data={preview} margin={{ left: 13, right: 13, top: 15, bottom: 1 }}>
            <defs><linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#65f59a" stopOpacity={.3}/><stop offset="100%" stopColor="#65f59a" stopOpacity={0}/></linearGradient></defs>
            <CartesianGrid stroke="#224136" vertical={false} strokeDasharray="3 5"/>
            <XAxis dataKey="month" stroke="#91A79D" tickLine={false} axisLine={false} fontSize={10} tickMargin={10}/>
            <YAxis hide domain={[0, (max: number) => max * 1.15]}/>
            <Tooltip formatter={(value) => [rub(Number(value)), 'Доп. выручка']} contentStyle={tooltip}/>
            <Area type="monotone" dataKey="amount" stroke="#65F59A" strokeWidth={3} fill={'url(#' + gradient + ')'} activeDot={{ r: 5, fill: '#65F59A' }} isAnimationActive={!reduced} animationDuration={850}/>
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="market-foot"><span><i/> Базовый сценарий</span><span>₽ / месяц</span></div>
    </div>
  </section>;
}

export function ReportChart({ result, reduced }: { result: Result; reduced: boolean }) {
  const data = [
    { label: 'Выручка', amount: result.recurringRevenue }, { label: 'Марж. прибыль', amount: result.recurringProfit },
    { label: 'Экономия', amount: result.cashSavings }, { label: 'Расходы', amount: result.monthly },
  ].filter(({ amount }) => amount != null);
  if (!data.length) return <p className="muted">Добавьте выручку, расходы или данные об экономии, чтобы построить график.</p>;
  return <div className="report-plot" role="group" aria-label="График ежемесячных показателей в рублях">
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <BarChart data={data} margin={{ left: 6, right: 12, top: 12, bottom: 0 }}>
        <CartesianGrid stroke="#224136" vertical={false} strokeDasharray="3 5"/>
        <YAxis hide domain={[0, (max: number) => max || 1]}/>
        <XAxis dataKey="label" stroke="#91A79D" tickLine={false} axisLine={false} fontSize={10} interval={0}/>
        <Tooltip formatter={(value) => [rub(Number(value)), 'В месяц']} cursor={{fill:'#17332a'}} contentStyle={tooltip}/>
        <Bar dataKey="amount" fill="#65F59A" radius={[6, 6, 0, 0]} maxBarSize={56} isAnimationActive={!reduced}/>
      </BarChart>
    </ResponsiveContainer>
  </div>;
}
