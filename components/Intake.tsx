'use client';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Clock3, Factory, Globe, Layers3, LockKeyhole, Play, RotateCcw, ShieldCheck, Store, Target, UsersRound, Utensils, Wallet, Zap } from 'lucide-react';
import type { FormEvent } from 'react';
import { fieldKeys, fields, type Draft, type Field } from '../lib/finance';
import { industries, type Industry } from '../lib/growth';
import { industryKeys } from '../lib/session';
import { HeroChart } from './Charts';
import { Heading, Logo } from './ui';

const industryIcons = { retail: Store, service: UsersRound, online: Globe, manufacture: Factory, food: Utensils, other: Layers3 };
export const stages = ['Проверка показателей', 'Расчёт сценариев', 'Подбор рекомендаций', 'Формирование плана действий'];

export function Home({ start, showDemo, resume, reduced }: { start: () => void; showDemo: () => void; resume?: () => void; reduced: boolean }) {
  return <>
    <div className="hero" data-enter>
      <div className="hero-copy">
        <span className="eyebrow"><i/> ДИАГНОСТИКА РОСТА БИЗНЕСА</span>
        <h1>Узнайте, сколько денег ваш бизнес <em>оставляет на столе<span>.</span></em></h1>
        <p>Найдите точки роста прибыли, верните клиентов и получите готовый план действий.</p>
        <div className="hero-actions">
          <button type="button" className="button primary" onClick={start}>Начать диагностику <ArrowRight size={19}/></button>
          <button type="button" className="button secondary" onClick={showDemo}><Play size={16}/> Демо-отчёт</button>
        </div>
        {resume ? <button className="text-button resume" type="button" onClick={resume}><RotateCcw size={16}/> Продолжить диагностику <ArrowRight size={16}/></button>
          : <div className="hero-time"><Clock3 size={15}/> Около 60 секунд</div>}
      </div>
      <HeroChart reduced={reduced}/>
    </div>
    <div className="benefits" aria-label="Преимущества">
      {[
        { icon: Wallet, name: 'Бесплатно', detail: 'Все разделы открыты' }, { icon: Zap, name: 'Без регистрации', detail: 'Можно начать сразу' },
        { icon: Target, name: 'План на 7 дней', detail: 'С задачами для вашей отрасли' }, { icon: ShieldCheck, name: 'Конфиденциально', detail: 'Расчёты в вашем браузере' },
      ].map(({ icon: Icon, name, detail }) => <div key={name}><span className="square"><Icon size={19}/></span><span><strong>{name}</strong><small>{detail}</small></span></div>)}
    </div>
  </>;
}

export function IndustryChoice({ industry, select, back, next }: {
  industry: Industry | null; select: (id: Industry) => void; back: () => void; next: () => void;
}) {
  return <section className="flow">
    <button type="button" className="text-button back" onClick={back}><ArrowLeft size={17}/> На главную</button>
    <Heading tag="ШАГ 1 ИЗ 2" title="Выберите отрасль">Подберём рекомендации и примеры для вашего бизнеса.</Heading>
    <div className="industry-grid" role="group" aria-label="Отрасль">
      {industryKeys.map((id) => {
        const Icon = industryIcons[id];
        return <button type="button" key={id} className="industry-card" aria-pressed={industry === id} onClick={() => select(id)}>
          <span className="square"><Icon size={23}/></span><span><strong>{industries[id].name}</strong><small>{industries[id].short}</small></span>
          {industry === id ? <Check className="accent" size={18}/> : <ChevronRight className="muted" size={18}/>}
        </button>;
      })}
    </div>
    <div className="actions"><button type="button" disabled={!industry} className="button primary" onClick={next}>К показателям <ArrowRight size={18}/></button></div>
  </section>;
}

export function BusinessForm({ draft, errors, message, update, back, submit }: {
  draft: Draft; errors: Partial<Record<Field, string>>; message: string; update: (id: Field, value: string) => void; back: () => void; submit: (event: FormEvent) => void;
}) {
  return <section className="flow">
    <button type="button" className="text-button back" onClick={back}><ArrowLeft size={17}/> К отрасли</button>
    <Heading tag="ШАГ 2 ИЗ 2" title="Показатели бизнеса">Заполните хотя бы одно поле. Если показателя нет под рукой, оставьте поле пустым.</Heading>
    <form onSubmit={submit} noValidate>
      <div className="field-grid">
        {fieldKeys.map((id) => <label className="field" key={id} htmlFor={id}>
          <span>{fields[id].label}</span>
          <span className="field-control"><input id={id} type="text" inputMode={id === 'inactive' ? 'numeric' : 'decimal'} maxLength={25} value={draft[id] ?? ''} placeholder="Не указано"
            aria-invalid={Boolean(errors[id])} aria-describedby={id + '-hint' + (errors[id] ? ' ' + id + '-error' : '')}
            onChange={(event) => update(id, event.target.value)}/><span>{fields[id].unit}</span></span>
          <small id={id + '-hint'}>{fields[id].hint}</small>
          {errors[id] && <small id={id + '-error'} className="error">{errors[id]}</small>}
        </label>)}
      </div>
      {message && <p role="alert" className="error">{message}</p>}
      <div className="actions"><span className="muted inline"><LockKeyhole size={15}/> Показатели хранятся на этом устройстве</span><button className="button primary" type="submit">Получить отчёт <ArrowRight size={18}/></button></div>
    </form>
  </section>;
}

export function Analysis({ stage }: { stage: number }) {
  return <section className="analysis panel" aria-busy="true">
    <div className="brand"><Logo/></div>
    <h1 tabIndex={-1}>Анализ показателей</h1><p>Выполняем расчёты на устройстве.</p>
    <ul>{stages.map((label, index) => <li key={label} className={index < stage ? 'complete' : ''}>{index < stage ? <Check size={18}/> : <span className="stage-dot"/>}{label}</li>)}</ul>
    <div className="progress"><div style={{ width: stage * 25 + '%' }}/></div>
  </section>;
}
