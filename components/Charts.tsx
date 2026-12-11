'use client';
import { useId } from 'react';
import { Area, Bar, BarChart, CartesianGrid, Cell, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowUpRight, ChartNoAxesCombined } from 'lucide-react';
import { calculate, demo, num, rub, scenarios, validate, type Result } from '../lib/finance';

const example = calculate(validate(demo).values, scenarios.base);
const profile = [.03, .15, .34, .27, .38, .57, .74, 1];
const illustration = profile.map((amount, index) => ({ index, amount, bar: amount * .72 }));
const tooltip = { background: '#0d211c', border: '1px solid #315547', borderRadius: 12, color: '#f5f7f6' };
export const hoursLabel = (value: number | null) => value == null ? '—' : num(value) + ' ч';

export function HeroChart({ reduced }: { reduced: boolean }) {
  const gradient = useId();
  return <section className="hero-graphic" data-visual aria-label="Иллюстрация и демонстрационный расчёт дополнительной выручки">
    <div className="market-panel">
      <div className="market-top"><span className="square"><ChartNoAxesCombined size={21}/></span><span className="market-title">Потенциал роста</span><span className="pill demo-badge"><i/> ДЕМО</span></div>
      <div className="market-value">+{rub(example.recurringRevenue)}<span> / мес.</span></div>
      <div className="market-change"><ArrowUpRight size={15}/> Модель при росте среднего чека на {scenarios.base.growth}%</div>
      <div className="hero-landscape" aria-hidden="true"><div/><div/></div>
      <div className="hero-plot" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <ComposedChart data={illustration} margin={{ left: 0, right: 12, top: 4, bottom: 0 }} accessibilityLayer={false}>
            <defs>
              <linearGradient id={gradient + '-area'} x2="0" y2="1"><stop stopColor="#57ed9b" stopOpacity={.31}/><stop offset="100%" stopColor="#16a370" stopOpacity={0}/></linearGradient>
              <linearGradient id={gradient + '-bar'} x2="0" y2="1"><stop stopColor="#86ffb2" stopOpacity={.93}/><stop offset="100%" stopColor="#17a56b" stopOpacity={.2}/></linearGradient>
            </defs>
            <XAxis dataKey="index" hide/><YAxis hide domain={[0, 1.15]}/>
            <Bar dataKey="bar" fill={'url(#' + gradient + '-bar)'} radius={[4,4,0,0]} maxBarSize={34} isAnimationActive={!reduced} animationDuration={680}/>
            <Area type="monotone" dataKey="amount" stroke="#77ffac" strokeWidth={3} fill={'url(#' + gradient + '-area)'} isAnimationActive={!reduced} animationDuration={850}/>
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="market-foot"><span><i/> Иллюстрация потенциала</span><span>Базовый сценарий</span></div>
    </div>
  </section>;
}

export function ReportChart({ result, reduced }: { result: Result; reduced: boolean }) {
  const gradient = useId();
  const data = [
    { label: 'Выручка', amount: result.recurringRevenue, color: '#7cffad', fill: 'url(#' + gradient + ')' },
    { label: 'Марж. прибыль', amount: result.recurringProfit, color: '#5ceda1', fill: 'url(#' + gradient + ')' },
    { label: 'Экономия', amount: result.cashSavings, color: '#54d0ac', fill: '#54d0ac' },
    { label: 'Расходы', amount: result.monthly, color: '#83a99b', fill: '#83a99b' },
  ].filter(({ amount }) => amount != null);
  if (!data.length) return <p className="muted chart-empty">Добавьте выручку, расходы или данные об экономии, чтобы построить график.</p>;
  return <div className="report-plot" role="group" aria-label="Сравнение ежемесячных показателей в рублях">
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <BarChart data={data} margin={{ left: 6, right: 12, top: 8, bottom: 0 }}>
        <defs><linearGradient id={gradient} x2="0" y2="1"><stop stopColor="#93ffb3"/><stop offset="100%" stopColor="#2ca773" stopOpacity={.62}/></linearGradient></defs>
        <CartesianGrid stroke="#42645570" vertical={false} strokeDasharray="3 5"/>
        <YAxis hide domain={[0, (max: number) => max ? max * 1.12 : 1]}/>
        <XAxis dataKey="label" stroke="#b3c9be" tickLine={false} axisLine={false} fontSize={11} interval={0} tickMargin={6}/>
        <Tooltip formatter={(value) => [rub(Number(value)), 'За месяц']} cursor={{fill:'#17332a'}} contentStyle={tooltip}/>
        <Bar dataKey="amount" radius={[5,5,0,0]} maxBarSize={60} isAnimationActive={!reduced} animationDuration={520}>
          {data.map(({ label, fill }) => <Cell key={label} fill={fill}/>)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>;
}
