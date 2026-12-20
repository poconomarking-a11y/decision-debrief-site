/**
 * VA payday calendar and COLA tracker.
 * Benefits pay in arrears. The deposit is due on the 1st of the following
 * month, and moves to the preceding business day when the 1st is a weekend
 * or federal holiday (38 U.S.C. 5120(e)).
 */
import { formatMoney, rateFor, toCents } from './payments.js';
import { daysUntil } from './deadline.js';

export const PAYDAY_NOTE = 'VA pays disability compensation in arrears, usually on the 1st of the following month. If that day is a weekend or federal holiday, the deposit moves to the preceding business day. Bank posting times can differ. Check your VA.gov payment history for the deposit that actually posted.';

export const COLA_HISTORY = [
  { year: 2021, percent: 1.3, effective: '2020-12-01' },
  { year: 2022, percent: 5.9, effective: '2021-12-01' },
  { year: 2023, percent: 8.7, effective: '2022-12-01' },
  { year: 2024, percent: 3.2, effective: '2023-12-01' },
  { year: 2025, percent: 2.5, effective: '2024-12-01' },
  { year: 2026, percent: 2.8, effective: '2025-12-01' },
  { year: 2027, percent: 3.6, effective: '2026-12-01' },
];

function iso(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function utcDate(year, month, day) {
  return new Date(Date.UTC(year, month - 1, day));
}

function weekday(year, month, day) {
  return utcDate(year, month, day).getUTCDay();
}

function addUtcDays(year, month, day, delta) {
  const date = utcDate(year, month, day);
  date.setUTCDate(date.getUTCDate() + delta);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

function nthWeekday(year, month, weekdayWanted, n) {
  let count = 0;
  const last = utcDate(year, month + 1, 0).getUTCDate();
  for (let day = 1; day <= last; day += 1) {
    if (weekday(year, month, day) === weekdayWanted) {
      count += 1;
      if (count === n) return day;
    }
  }
  return last;
}

function lastWeekday(year, month, weekdayWanted) {
  const last = utcDate(year, month + 1, 0).getUTCDate();
  for (let day = last; day >= 1; day -= 1) {
    if (weekday(year, month, day) === weekdayWanted) return day;
  }
  return last;
}

function observedFixed(year, month, day) {
  const wd = weekday(year, month, day);
  if (wd === 6) return addUtcDays(year, month, day, -1);
  if (wd === 0) return addUtcDays(year, month, day, 1);
  return { year, month, day };
}

export function federalHolidays(year) {
  const items = [
    { name: "New Year's Day", ...observedFixed(year, 1, 1) },
    { name: 'Birthday of Martin Luther King, Jr.', year, month: 1, day: nthWeekday(year, 1, 1, 3) },
    { name: "Washington's Birthday", year, month: 2, day: nthWeekday(year, 2, 1, 3) },
    { name: 'Memorial Day', year, month: 5, day: lastWeekday(year, 5, 1) },
    { name: 'Juneteenth', ...observedFixed(year, 6, 19) },
    { name: 'Independence Day', ...observedFixed(year, 7, 4) },
    { name: 'Labor Day', year, month: 9, day: nthWeekday(year, 9, 1, 1) },
    { name: 'Columbus Day', year, month: 10, day: nthWeekday(year, 10, 1, 2) },
    { name: 'Veterans Day', ...observedFixed(year, 11, 11) },
    { name: 'Thanksgiving Day', year, month: 11, day: nthWeekday(year, 11, 4, 4) },
    { name: 'Christmas Day', ...observedFixed(year, 12, 25) },
  ];
  // New Year's Day on Saturday is observed on Friday, December 31 of the prior year.
  const nextNewYear = observedFixed(year + 1, 1, 1);
  if (nextNewYear.year === year) items.push({ name: "New Year's Day (observed)", ...nextNewYear });
  return items;
}

function holidaySet(year) {
  const set = new Set();
  for (const item of [...federalHolidays(year - 1), ...federalHolidays(year), ...federalHolidays(year + 1)]) {
    set.add(iso(item.year, item.month, item.day));
  }
  return set;
}

export function isBusinessDay(year, month, day, holidays = holidaySet(year)) {
  const wd = weekday(year, month, day);
  if (wd === 0 || wd === 6) return false;
  return !holidays.has(iso(year, month, day));
}

/** Preceding business day if the due date is a weekend or federal holiday. */
export function paydayForDueDate(year, month, day) {
  const holidays = holidaySet(year);
  let cursor = { year, month, day };
  let guard = 0;
  while (!isBusinessDay(cursor.year, cursor.month, cursor.day, holidays) && guard < 10) {
    cursor = addUtcDays(cursor.year, cursor.month, cursor.day, -1);
    guard += 1;
  }
  const dueIso = iso(year, month, day);
  const payIso = iso(cursor.year, cursor.month, cursor.day);
  return {
    dueIso,
    payIso,
    early: payIso !== dueIso,
    reason: payIso === dueIso ? '' : reasonForShift(year, month, day, holidays),
  };
}

function reasonForShift(year, month, day, holidays) {
  const wd = weekday(year, month, day);
  if (wd === 6) return 'The 1st is a Saturday';
  if (wd === 0) return 'The 1st is a Sunday';
  if (holidays.has(iso(year, month, day))) return 'The 1st is a federal holiday';
  return 'Moved to the preceding business day';
}

function nextMonth(year, month) {
  return month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };
}

/** Deposit for a benefit month: due on the 1st of the following month. */
export function paydayForBenefitMonth(year, month) {
  const due = nextMonth(year, month);
  const paid = paydayForDueDate(due.year, due.month, 1);
  return {
    benefitYear: year,
    benefitMonth: month,
    benefitIso: iso(year, month, 1),
    ...paid,
  };
}

export function paydayCalendar(year) {
  return Array.from({ length: 12 }, (_, index) => paydayForBenefitMonth(year, index + 1));
}

export function nextPayday(todayIso) {
  const [year, month, day] = String(todayIso || '').split('-').map(Number);
  if (!year || !month || !day) return null;
  const startYear = year - 1;
  const rows = [];
  for (let y = startYear; y <= year + 1; y += 1) rows.push(...paydayCalendar(y));
  const upcoming = rows.find((row) => row.payIso >= todayIso);
  if (!upcoming) return null;
  return {
    ...upcoming,
    days: daysUntil(upcoming.payIso, todayIso),
  };
}

export function emptyPayday() {
  return { year: 2026, colaPercent: '', monthly: '', rating: 70, householdAlone: true };
}

/** Latest published COLA already in the current rate. A what-if percent is a future change on top of current pay. */
export function latestColaCompare(rating = 70, household = {}) {
  const prior = rateFor(2026, Number(rating) || 0, household);
  const current = rateFor(2027, Number(rating) || 0, household);
  if (!prior.ok || !current.ok) return { ok: false, reason: prior.reason || current.reason };
  return {
    ok: true,
    percent: 3.6,
    priorText: formatMoney(prior.cents),
    currentText: formatMoney(current.cents),
    monthlyGainText: formatMoney(current.cents - prior.cents),
    yearlyGainText: formatMoney((current.cents - prior.cents) * 12),
  };
}

export function colaPreview({ monthly = '', rating = 70, colaPercent = '', household = {} } = {}) {
  const typed = String(monthly || '').replace(/[$,\s]/g, '');
  let cents = null;
  let source = '';
  if (typed) {
    const dollars = Number(typed);
    if (!Number.isFinite(dollars) || dollars < 0) return { ok: false, reason: 'Enter a monthly amount of zero or more.' };
    cents = toCents(dollars);
    source = 'Entered monthly pay';
  } else {
    const rate = rateFor(2027, Number(rating) || 0, household);
    if (!rate.ok) return { ok: false, reason: rate.reason };
    cents = rate.cents;
    source = 'Current 2027 VA.gov rate at ' + rating + '%';
  }
  if (String(colaPercent ?? '').trim() === '') return { ok: false, reason: 'Enter a COLA percentage to preview a future change. The 3.6% 2027 increase is already in the current rates.' };
  const pct = Number(colaPercent);
  if (!Number.isFinite(pct)) return { ok: false, reason: 'Enter a COLA percentage.' };
  const next = Math.round(cents * (1 + pct / 100));
  const monthlyGain = next - cents;
  return {
    ok: true,
    source,
    currentCents: cents,
    currentText: formatMoney(cents),
    colaPercent: pct,
    nextCents: next,
    nextText: formatMoney(next),
    monthlyGainCents: monthlyGain,
    monthlyGainText: formatMoney(monthlyGain),
    yearlyGainText: formatMoney(monthlyGain * 12),
    yearlyText: formatMoney(next * 12),
  };
}
