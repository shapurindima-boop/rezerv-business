'use client';
import { ArrowLeft, ArrowRight, Banknote, CalendarDays, Check, Clock3, Coffee, Ellipsis, Factory, Laptop, LockKeyhole, Percent, Play, RotateCcw, ShieldCheck, ShoppingBag, Target, TrendingUp, UsersRound, Wallet, Zap } from 'lucide-react';
import type { FormEvent } from 'react';
import { fieldKeys, fields, type Draft, type Field } from '../lib/finance';
import { industries, type Industry } from '../lib/growth';
import { industryKeys } from '../lib/session';
import { HeroChart } from './Charts';
import { Heading } from './ui';

const industryIcons = { retail: ShoppingBag, service: UsersRound, online: Laptop, manufacture: Factory, food: Coffee, other: Ellipsis };
const fieldIcons = { revenue: Banknote, ticket: Wallet, margin: Percent, inactive: UsersRound, hours: Clock3, hourly: Zap, setup: ShoppingBag, monthly: CalendarDays };
const stages = ['Проверяем показатели', 'Рассчитываем сценарии роста', 'Подбираем рекомендации', 'Формируем персональный план'];

function StepBar({ current, back, label }: { current: 1 | 2; back: () => void; label: string }) {
  return <div className="step-bar">
    <button type="button" className="text-button back" onClick={back}><ArrowLeft size={19}/>{label}</button>
    <div className="step-track" aria-label={'Шаг ' + current + ' из 2'} role="img"><i className="active"/><i className={current === 2 ? 'active' : ''}/></div>
  </div>;
}

export function Home({ start, showDemo, resume, reduced }: { start: () => void; showDemo: () => void; resume?: () => void; reduced: boolean }) {
  return <>
    <div className="hero" data-enter>
      <div className="hero-copy">
        <span className="eyebrow"><Clock3 size={15}/> Бизнес-диагностика за 60 секунд</span>
        <h1>Узнайте, сколько денег ваш бизнес <em>оставляет на столе<span>.</span></em></h1>
        <p>Найдите точки роста прибыли, верните клиентов и получите готовый план действий.</p>
      </div>
      <HeroChart reduced={reduced}/>
      <div className="hero-cta">
        <div className="hero-actions">
          <button type="button" className="button primary" onClick={start}>Начать диагностику <ArrowRight size={19}/></button>
          <button type="button" className="button secondary" onClick={showDemo}><Play size={16}/> Демо-отчёт</button>
        </div>
        {resume && <button className="text-button resume" type="button" onClick={resume}><RotateCcw size={16}/> Продолжить диагностику <ArrowRight size={16}/></button>}
      </div>
    </div>
    <div className="benefits" aria-label="Преимущества">
      {[
        { icon: Wallet, name: 'Бесплатно', detail: 'Все разделы открыты' }, { icon: Zap, name: 'Без регистрации', detail: 'Можно начать сразу' },
        { icon: Target, name: 'План на 7 дней', detail: 'С задачами для вашей отрасли' }, { icon: ShieldCheck, name: 'Данные локально', detail: 'Расчёты в вашем браузере' },
      ].map(({ icon: Icon, name, detail }) => <div key={name}><span className="square"><Icon size={19}/></span><span><strong>{name}</strong><small>{detail}</small></span></div>)}
    </div>
  </>;
}

export function IndustryChoice({ industry, select, back, next }: {
  industry: Industry | null; select: (id: Industry) => void; back: () => void; next: () => void;
}) {
  return <section className="flow industry-flow">
    <StepBar current={1} back={back} label="На главную"/>
    <Heading tag="Шаг 1 из 2" title="Чем вы занимаетесь?">Подберём рекомендации и примеры для вашей отрасли.</Heading>
    <div className="industry-grid" role="group" aria-label="Отрасль">
      {industryKeys.map((id) => {
        const Icon = industryIcons[id];
        return <button type="button" key={id} className="industry-card" aria-pressed={industry === id} onClick={() => select(id)}>
          <span className="square"><Icon size={25}/></span>
          <span><strong>{industries[id].name}</strong><small>{industries[id].short}</small></span>
          {industry === id && <Check className="industry-tick" size={16}/>}
        </button>;
      })}
    </div>
    <div className="actions intake-actions"><button type="button" disabled={!industry} className="button primary" onClick={next}>К показателям <ArrowRight size={19}/></button></div>
  </section>;
}

export function BusinessForm({ draft, errors, message, update, back, submit }: {
  draft: Draft; errors: Partial<Record<Field, string>>; message: string; update: (id: Field, value: string) => void; back: () => void; submit: (event: FormEvent) => void;
}) {
  return <section className="flow input-flow">
    <StepBar current={2} back={back} label="К отрасли"/>
    <Heading tag="Шаг 2 из 2" title="Показатели бизнеса">Заполните хотя бы одно поле. Если показателя нет под рукой, оставьте поле пустым.</Heading>
    <form onSubmit={submit} noValidate>
      <div className="field-grid">
        {fieldKeys.map((id) => {
          const Icon = fieldIcons[id];
          return <div className="field-box" key={id}>
            <span className="square" aria-hidden="true"><Icon size={20}/></span>
            <div className="field">
              <label htmlFor={id}>{fields[id].label}</label>
              <span className="field-control"><input id={id} type="text" inputMode={id === 'inactive' ? 'numeric' : 'decimal'} maxLength={25} value={draft[id] ?? ''} placeholder="Не указано"
                aria-invalid={Boolean(errors[id])} aria-describedby={id + '-hint' + (errors[id] ? ' ' + id + '-error' : '')}
                onChange={(event) => update(id, event.target.value)}/><span aria-hidden="true">{fields[id].unit}</span></span>
              <small id={id + '-hint'}>{fields[id].hint}</small>
              {errors[id] && <small id={id + '-error'} className="error">{errors[id]}</small>}
            </div>
          </div>;
        })}
      </div>
      {message && <p role="alert" className="error">{message}</p>}
      <div className="actions intake-actions"><span className="muted inline"><LockKeyhole size={15}/> Показатели хранятся на этом устройстве</span><button className="button primary" type="submit">Получить отчёт <ArrowRight size={18}/></button></div>
    </form>
  </section>;
}

export function Analysis({ stage }: { stage: number }) {
  return <section className="analysis" aria-busy={stage < stages.length}>
    <div className="radar" aria-hidden="true">
      <span className="radar-orbit"/><span className="radar-grid"/><span className="radar-mark"><TrendingUp size={46} strokeWidth={2.2}/></span>
    </div>
    <h1 tabIndex={-1}>Анализируем<br/>ваш бизнес</h1>
    <p>Расчёты выполняются на устройстве.</p>
    <ul>{stages.map((label, index) => <li key={label} className={index < stage ? 'complete' : ''}>{index < stage ? <span className="stage-check"><Check size={14} strokeWidth={3}/></span> : <span className="stage-dot"/>}{label}</li>)}</ul>
    <div className="analysis-progress">
      <span>{stage * 25}%</span><div className="progress" role="progressbar" aria-label="Анализ показателей" aria-valuenow={stage * 25}><div style={{ width: stage * 25 + '%' }}/></div>
    </div>
  </section>;
}
