import { describe, expect, it } from 'vitest';
import { calculate, scenarios } from './finance';
import { actionPlan, industries, recommendations, type Industry } from './growth';

describe('Персонализация', () => {
  it('ставит подтверждённые данными направления выше неизвестных', () => {
    const result = calculate({ hours: 10 }, scenarios.base);
    expect(recommendations('service', result)[0].id).toBe('automate');
  });
  it('меняет порядок по эффекту, сохраняя стабильные идентификаторы задач', () => {
    const input = { revenue: 6000, inactive: 80, ticket: 1000, margin: 50 };
    const first = recommendations('online', calculate(input, scenarios.base));
    const next = recommendations('online', calculate(input, { ...scenarios.base, returnRate: 0 }));
    expect(first[0].id).toBe('return');
    expect(next[0].id).toBe('ticket');
    expect(actionPlan(first).map(({ id }) => id).sort()).toEqual(actionPlan(next).map(({ id }) => id).sort());
  });
  it('выдаёт семь уникальных задач и разные пилоты для всех шести отраслей', () => {
    const result = calculate({ revenue: 10000 }, scenarios.base);
    const plans = (Object.keys(industries) as Industry[]).map((industry) => actionPlan(recommendations(industry, result)));
    for (const plan of plans) expect(new Set(plan.map(({ id }) => id)).size).toBe(7);
    expect(new Set(plans.map((plan) => plan[1].action)).size).toBe(6);
  });
});
