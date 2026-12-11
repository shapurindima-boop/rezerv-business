'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { Activity, ArrowRight, CircleHelp, ClipboardCheck, Share2, ShieldCheck, Smartphone, Target, Trash2 } from 'lucide-react';
import { calculate, demo, scenarios, validate, type Draft, type Field } from '../lib/finance';
import { actionPlan, recommendations, type Industry } from '../lib/growth';
import { confirmedCut, initial, loadSession, reportScreens, scenarioKeys, storageKey, type ReportScreen, type Screen, type Session } from '../lib/session';
import { Analysis, BusinessForm, Home, IndustryChoice } from './Intake';
import { Growth, Plan } from './NextSteps';
import Share from './Share';
import Report from './Report';
import { Logo } from './ui';

type Prepared = {
  result: ReturnType<typeof calculate>;
  levers: ReturnType<typeof recommendations>;
  plan: ReturnType<typeof actionPlan>;
};

function prepare(session: Session): Prepared {
  const result = calculate(validate(session.draft).values, session.assumptions, confirmedCut(session));
  const levers = recommendations(session.industry, result);
  return { result, levers, plan: actionPlan(levers) };
}

const tabs = [
  { id: 'report', text: 'Отчёт', icon: Activity }, { id: 'growth', text: 'Точки роста', icon: Target },
  { id: 'plan', text: 'План на 7 дней', icon: ClipboardCheck }, { id: 'share', text: 'Поделиться', icon: Share2 },
] as const;

export default function Reserv({ releaseUrl }: { releaseUrl: string }) {
  const reduced = Boolean(useReducedMotion());
  const [screen, setScreen] = useState<Screen>('home');
  const [industry, setIndustry] = useState<Industry | null>(null);
  const [draft, setDraft] = useState<Draft>({});
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState('');
  const [report, setReport] = useState<{ session: Session; data: Prepared } | null>(null);
  const session = report?.session;
  const result = report?.data.result;
  const [saved, setSaved] = useState<Session | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [stage, setStage] = useState(0);
  const [status, setStatus] = useState('');
  const [storageError, setStorageError] = useState(false);
  const [install, setInstall] = useState<Event & { prompt?: () => Promise<void> }>();
  const [dialog, setDialog] = useState<'install' | 'clear' | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const frames = useRef(0);

  useEffect(() => {
    setSaved(loadSession());
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => undefined);
    }
    const onPrompt = (event: Event) => { event.preventDefault(); setInstall(event); };
    const installed = () => setInstall(undefined);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', installed);
    return () => {
      cancelAnimationFrame(frames.current);
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);
  useEffect(() => {
    if (screen !== 'home') mainRef.current?.querySelector('h1')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [screen]);
  useEffect(() => {
    if (dialog && !dialogRef.current?.open) dialogRef.current?.showModal();
    if (!dialog && dialogRef.current?.open) dialogRef.current.close();
  }, [dialog]);

  const showTabs = session && reportScreens.includes(screen as ReportScreen);
  function persist(next: Session, demoMode = isDemo, prepared?: Prepared) {
    setReport((previous) => {
      const current = previous?.session;
      const unchanged = current && current.draft === next.draft && current.industry === next.industry
        && current.assumptions === next.assumptions && confirmedCut(current) === confirmedCut(next);
      return { session: next, data: prepared ?? (unchanged ? previous.data : prepare(next)) };
    });
    if (demoMode) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setSaved(next);
      setStorageError(false);
    } catch { setStorageError(true); }
  }
  function move(next: Screen) { setStatus(''); setScreen(next); }
  function openTab(next: ReportScreen) {
    if (!session) return;
    persist({ ...session, screen: next });
    move(next);
  }
  function start(fresh = true) {
    cancelAnimationFrame(frames.current);
    const previous = fresh ? null : session;
    setIndustry(previous?.industry ?? null);
    setDraft(previous?.draft ?? {});
    setIsDemo(false);
    setErrors({});
    setFormError('');
    move('industry');
  }
  function run(nextIndustry: Industry, nextDraft: Draft, demoMode: boolean) {
    cancelAnimationFrame(frames.current);
    const next = { ...initial, industry: nextIndustry, draft: nextDraft };
    setIsDemo(demoMode);
    setStage(0);
    move('analysis');
    let parsed: ReturnType<typeof validate>;
    let results: ReturnType<typeof calculate>[];
    let chosen: Prepared['levers'];
    let plan: Prepared['plan'];
    const baseIndex = scenarioKeys.indexOf('base');
    const work = [
      () => { parsed = validate(nextDraft); },
      () => { results = scenarioKeys.map((key) => calculate(parsed.values, scenarios[key])); },
      () => { chosen = recommendations(nextIndustry, results[baseIndex]); },
      () => { plan = actionPlan(chosen); },
    ];
    let i = 0;
    const step = () => {
      if (i === work.length) {
        persist(next, demoMode, { result: results[baseIndex], levers: chosen, plan });
        move('report');
        return;
      }
      work[i]();
      setStage(++i);
      frames.current = requestAnimationFrame(step);
    };
    frames.current = requestAnimationFrame(step);
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = validate(draft);
    setErrors(parsed.errors);
    if (Object.keys(parsed.errors).length) {
      setFormError('Проверьте выделенные поля.');
      document.getElementById(Object.keys(parsed.errors)[0])?.focus();
      return;
    }
    if (parsed.empty) {
      setFormError('Введите хотя бы один показатель, чтобы построить отчёт.');
      document.getElementById('revenue')?.focus();
      return;
    }
    if (industry) run(industry, draft, false);
  }
  function clearSaved() {
    try { localStorage.removeItem(storageKey); }
    catch { setStatus('Браузер заблокировал удаление данных.'); setDialog(null); return; }
    cancelAnimationFrame(frames.current);
    setSaved(null); setReport(null); setIndustry(null); setDraft({}); setIsDemo(false);
    setStorageError(false); setErrors({}); setFormError('');
    setDialog(null); move('home'); setStatus('Сохранённые данные удалены.');
  }
  async function installApp() {
    if (install?.prompt) {
      try { await install.prompt(); setInstall(undefined); return; }
      catch { setInstall(undefined); }
    }
    setDialog('install');
  }

  return <MotionConfig reducedMotion="user"><div className="site">
    <header className="header"><div className="wrap header-inner">
      <button className="brand" type="button" aria-label="РЕЗЕРВ. На главную" onClick={() => { cancelAnimationFrame(frames.current); move('home'); }}><Logo/></button>
      <div className="header-actions">
        <span className="local"><i/> Данные остаются у вас</span>
        <button type="button" className="icon-btn" title="Установить приложение" aria-label="Установить приложение" onClick={installApp}><Smartphone size={17}/></button>
      </div>
    </div></header>
    <main className="wrap main" ref={mainRef}>
      {showTabs && <nav className="report-nav" aria-label="Разделы диагностики">
        {tabs.map(({ id, text, icon: Icon }) => <button type="button" key={id} aria-current={screen === id ? 'page' : undefined} onClick={() => openTab(id)}><Icon size={16}/>{text}</button>)}
      </nav>}
      {isDemo && showTabs && <div className="demo-strip"><span><CircleHelp size={17}/> Демо · вымышленные исходные показатели</span><button type="button" className="text-button" onClick={() => start()}>Своя диагностика <ArrowRight size={16}/></button></div>}
      {storageError && <p role="status" className="error">Браузер заблокировал сохранение. Отчёт доступен в этой вкладке.</p>}
      <motion.div key={screen} initial={reduced || screen === 'analysis' ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .22 }}>
        {screen === 'home' && <Home start={() => start()} showDemo={() => run('retail', demo, true)} reduced={reduced} resume={saved ? () => { setReport({ session: saved, data: prepare(saved) }); setIsDemo(false); move(saved.screen); } : undefined}/>}
        {screen === 'industry' && <IndustryChoice industry={industry} select={setIndustry} back={() => move('home')} next={() => move('input')}/>}
        {screen === 'input' && <BusinessForm draft={draft} errors={errors} message={formError} back={() => move('industry')} submit={submit} update={(id, value) => {
          setDraft({ ...draft, [id]: value });
          setErrors({ ...errors, [id]: undefined }); setFormError('');
        }}/>}
        {screen === 'analysis' && <Analysis stage={stage}/>}
        {screen === 'report' && session && result && <Report session={session} result={result} reduced={reduced} update={persist} next={() => openTab('growth')}/>}
        {screen === 'growth' && session && report && result && <Growth session={session} result={result} levers={report.data.levers} notice={setStatus} next={() => openTab('plan')}/>}
        {screen === 'plan' && session && report && <Plan session={session} plan={report.data.plan} isDemo={isDemo} update={persist} restart={() => start(false)} next={() => openTab('share')}/>}
        {screen === 'share' && session && report && result && <Share session={session} result={result} levers={report.data.levers} isDemo={isDemo} notice={setStatus} releaseUrl={releaseUrl}/>}
      </motion.div>
    </main>
    <footer className="footer"><div className="wrap footer-inner">
      <span className="footer-mark">РЕЗЕРВ<span className="accent">.</span></span>
      <span className="muted inline"><ShieldCheck size={15}/> Локальные расчёты</span>
      <button className="text-button" type="button" onClick={() => setDialog('clear')}><Trash2 size={15}/> Удалить данные</button>
    </div></footer>
    <div className={status ? 'toast' : 'sr-only'} role="status" aria-live="polite">{status}{status && <button type="button" aria-label="Закрыть уведомление" onClick={() => setStatus('')}>×</button>}</div>
    <dialog ref={dialogRef} onClose={() => setDialog(null)} onCancel={() => setDialog(null)}>
      {dialog === 'clear' && <><h2>Удалить данные?</h2><p>С этого устройства будут удалены показатели, допущения и прогресс плана.</p><div className="actions"><button type="button" className="button secondary" onClick={() => setDialog(null)}>Отмена</button><button type="button" className="button primary" onClick={clearSaved}>Удалить</button></div></>}
      {dialog === 'install' && <><h2>Установить РЕЗЕРВ.</h2><p>В меню браузера выберите «Установить приложение» или «На экран Домой». На iPhone откройте меню «Поделиться» в Safari и нажмите «На экран Домой».</p><button type="button" className="button primary" onClick={() => setDialog(null)}>Понятно</button></>}
    </dialog>
  </div></MotionConfig>;
}
