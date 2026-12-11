import { limits, scenarios, validate, type Assumptions, type Draft, type Scenario } from './finance';
import { industries, type Industry } from './growth';

export type ReportScreen = 'report' | 'growth' | 'plan' | 'share';
export type Screen = 'home' | 'industry' | 'input' | 'analysis' | ReportScreen;
export type Session = {
  industry: Industry; draft: Draft; scenario: Scenario; assumptions: Assumptions;
  cut: string; confirmed: boolean; done: string[]; screen: ReportScreen;
};
export const storageKey = 'rezerv-v1';
export const initial = { scenario: 'base' as const, assumptions: scenarios.base, cut: '', confirmed: false, done: [], screen: 'report' as const };
export const scenarioKeys = Object.keys(scenarios) as Scenario[];
export const industryKeys = Object.keys(industries) as Industry[];
export const reportScreens: ReportScreen[] = ['report', 'growth', 'plan', 'share'];
export function loadSession(): Session | null {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as Session | null;
    if (!saved || !industryKeys.includes(saved.industry) || !scenarioKeys.includes(saved.scenario)
      || !reportScreens.includes(saved.screen) || !Array.isArray(saved.done)
      || !saved.draft || !saved.assumptions || typeof saved.cut !== 'string'
      || Object.entries(limits).some(([key, max]) => {
        const value = saved.assumptions[key as keyof Assumptions];
        return !Number.isInteger(value) || value < 0 || value > max;
      })) return null;
    const parsed = validate(saved.draft);
    return parsed.empty || Object.keys(parsed.errors).length ? null : saved;
  } catch { return null; }
}
export function confirmedCut(session: Session) {
  const raw = session.cut.trim().replace(/[ \u00a0\u202f]/g, '').replace(',', '.');
  const value = Number(raw);
  return session.confirmed && /^\d+(?:\.\d{1,2})?$/.test(raw) && value <= 1e12 ? value : undefined;
}
