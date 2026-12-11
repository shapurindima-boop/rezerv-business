import { describe, expect, it } from 'vitest';
import { calculate, scenarios, validate } from './finance';

const input = { revenue: 1000000, ticket: 2000, margin: 40, inactive: 300, hours: 10, hourly: 600, setup: 12000, monthly: 1500 };

describe('Финансовая модель', () => {
  it('вычисляет регулярные и разовые показатели независимо', () => {
    expect(calculate(input, scenarios.base)).toMatchObject({
      recurringRevenue: 70000, recurringProfit: 28000,
      winbackRevenue: 60000, winbackProfit: 24000,
      hours: 13, timeValue: 7800, setup: 12000, monthly: 1500, cashSavings: null,
    });
  });
  it('учитывает только подтверждённое сокращение расходов в пределах оценки', () => {
    expect(calculate(input, scenarios.base, 2000).cashSavings).toBe(2000);
    expect(calculate(input, scenarios.base, 8000).cashSavings).toBe(7800);
    expect(calculate(input, scenarios.base, 0).cashSavings).toBe(0);
    expect(calculate({}, scenarios.base, 500).cashSavings).toBeNull();
  });
  it('сохраняет неизвестные данные и не выводит прибыль без маржи', () => {
    expect(calculate({ revenue: 100 }, scenarios.base)).toMatchObject({
      recurringProfit: null, winbackRevenue: null,
      hours: null, timeValue: null, setup: null, monthly: null,
    });
  });
  it('сохраняет точность при вычислении денежной оценки', () => {
    expect(calculate({ revenue: 100 }, scenarios.base).recurringRevenue).toBeCloseTo(7);
  });
  it('отличает известный ноль от пропуска', () => {
    expect(calculate({ revenue: 0, ticket: 0, inactive: 0, margin: 0, hours: 0, hourly: 0 }, scenarios.base))
      .toMatchObject({ recurringRevenue: 0, recurringProfit: 0, winbackRevenue: 0, winbackProfit: 0, hours: 0, timeValue: 0 });
  });
  it('реагирует на каждое допущение независимо', () => {
    expect(calculate(input, scenarios.optimistic).recurringRevenue).toBeGreaterThan(calculate(input, scenarios.careful).recurringRevenue!);
    expect(calculate(input, { ...scenarios.base, growth: 0 })).toMatchObject({ recurringRevenue: 0, winbackRevenue: 60000, hours: 13 });
  });
});
describe('Ввод', () => {
  it('принимает пробелы, запятые, нули и пропуски', () => {
    expect(validate({ revenue: '1 000', margin: '45,5', ticket: '0', hours: ' ' })).toMatchObject({ values: { margin: 45.5, ticket: 0 }, empty: false });
    expect(validate({ revenue: '1 000' }).values.revenue).toBe(1000);
    expect(validate({ hours: ' ' }).empty).toBe(true);
  });
  it.each(['-1', 'Infinity', '1e3', '1000000000001', 'abc', '1.999'])('отклоняет ввод %s', (revenue) => {
    expect(validate({ revenue }).errors.revenue).toBeTruthy();
  });
  it('проверяет проценты, границы и целое число клиентов', () => {
    expect(validate({ margin: '101', inactive: '1,5' }).errors).toHaveProperty('margin');
    expect(validate({ inactive: '1,5' }).errors).toHaveProperty('inactive');
    expect(validate({ revenue: '1000000000000', margin: '100' }).errors).toEqual({});
  });
});
