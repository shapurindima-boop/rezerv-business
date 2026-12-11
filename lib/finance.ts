export const fields = {
  revenue: { label: 'Месячная выручка', unit: '₽', max: 1e12, hint: 'Выручка за обычный месяц. Учитывайте действующих клиентов, без покупок от будущей кампании возврата.' },
  ticket: { label: 'Средний чек', unit: '₽', max: 1e9, hint: 'Выручка за период, делённая на количество покупок за тот же период.' },
  margin: { label: 'Маржинальность дополнительных продаж', unit: '%', max: 100, hint: 'Доля выручки, которая остаётся после переменных затрат. Учитывайте себестоимость, скидки и комиссии.' },
  inactive: { label: 'Неактивные клиенты', unit: 'чел.', max: 1e8, hint: 'Уникальные клиенты, у которых давно не было покупок. Исключите действующих клиентов.' },
  hours: { label: 'Рутинная работа в неделю', unit: 'ч', max: 1e5, hint: 'Сумма часов команды на повторяющиеся задачи за неделю.' },
  hourly: { label: 'Стоимость часа работы', unit: '₽/ч', max: 1e7, hint: 'Средняя стоимость часа человека, который выполняет эти задачи.' },
  setup: { label: 'Разовые расходы на внедрение', unit: '₽', max: 1e12, hint: 'Настройка, обучение и запуск. Если расходов нет, введите 0.' },
  monthly: { label: 'Регулярные расходы на внедрение', unit: '₽/мес.', max: 1e12, hint: 'Подписки и обслуживание после запуска. Если расходов нет, введите 0.' },
} as const;
export type Field = keyof typeof fields;
export const fieldKeys = Object.keys(fields) as Field[];
export type Draft = Partial<Record<Field, string>>;
export type Inputs = Partial<Record<Field, number>>;
export type Assumptions = { growth: number; returnRate: number; automation: number };
export const limits = { growth: 50, returnRate: 60, automation: 100 };
export const scenarios = {
  careful: { label: 'Осторожный', growth: 3, returnRate: 5, automation: 15 },
  base: { label: 'Базовый', growth: 7, returnRate: 10, automation: 30 },
  optimistic: { label: 'Оптимистичный', growth: 12, returnRate: 18, automation: 50 },
} as const;
export type Scenario = keyof typeof scenarios;
const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
const currency = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 2, minimumFractionDigits: 0,
});
export const num = (value: number | null | undefined) => value == null ? '—' : decimal.format(value);
export const rub = (value: number | null | undefined) => value == null ? '—' : currency.format(value);

export function validate(draft: Draft) {
  const values: Inputs = {};
  const errors: Partial<Record<Field, string>> = {};
  for (const key of fieldKeys) {
    const raw = draft[key]?.trim();
    if (!raw) continue;
    const compact = raw.replace(/[ \u00a0\u202f]/g, '').replace(',', '.');
    const value = Number(compact);
    if (!/^\d+(?:\.\d{1,2})?$/.test(compact)) {
      errors[key] = 'Введите неотрицательное число с точностью до двух знаков.';
    } else if (value > fields[key].max) {
      errors[key] = 'Максимум ' + num(fields[key].max) + ' ' + fields[key].unit + '.';
    } else if (key === 'inactive' && !Number.isInteger(value)) {
      errors[key] = 'Введите целое число клиентов.';
    } else {
      values[key] = value;
    }
  }
  return { values, errors, empty: Object.keys(values).length === 0 };
}

const product = (...values: (number | undefined | null)[]) =>
  values.every((value) => typeof value === 'number' && Number.isFinite(value))
    ? (values as number[]).reduce((total, value) => total * value, 1)
    : null;

export function calculate(input: Inputs, assumptions: Assumptions, confirmedCut?: number) {
  const recurringRevenue = product(input.revenue, assumptions.growth / 100);
  const winbackRevenue = product(input.inactive, assumptions.returnRate / 100, input.ticket);
  const margin = input.margin == null ? null : input.margin / 100;
  const hours = product(input.hours, assumptions.automation / 100, 52 / 12);
  const timeValue = product(hours, input.hourly);
  const cashSavings = confirmedCut == null || timeValue == null
    ? null
    : Math.min(Math.max(0, confirmedCut), timeValue);
  return {
    recurringRevenue, winbackRevenue, hours, timeValue, cashSavings,
    recurringProfit: product(recurringRevenue, margin),
    winbackProfit: product(winbackRevenue, margin),
    setup: input.setup ?? null,
    monthly: input.monthly ?? null,
  };
}
export type Result = ReturnType<typeof calculate>;

export const demo: Draft = {
  revenue: '1250000', ticket: '3200', margin: '48', inactive: '360',
  hours: '18', hourly: '850', setup: '22000', monthly: '4500',
};
