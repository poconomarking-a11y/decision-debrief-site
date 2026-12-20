/**
 * Free VA back pay / retro pay calculator.
 * Uses the verified VA.gov rate tables in payments.js and VA's no-partial-month
 * rule: compensation begins on the first of the month after the effective date.
 */
import { estimateRetro, formatMoney, parseIso, paymentStart, rateFor, rateYearFor } from './payments.js';
import { householdText } from './household.js';

export const BACKPAY_NOTE = 'Estimate only. VA does not pay a partial month. Actual back pay can differ for offsets, drill pay, separation pay, withholdings, or dependent effective dates. This is not a VA award.';

export function emptyBackPay(today = '') {
  return {
    oldRating: 40,
    newRating: 80,
    effectiveDate: '',
    awardDate: today || '',
    household: { spouse: false, children: 0, schoolChildren: 0, parents: 0, spouseAidAttendance: false },
  };
}

function clampRating(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  const stepped = Math.round(n / 10) * 10;
  return Math.min(max, Math.max(min, stepped));
}

export function normalizeBackPay(input = {}, today = '') {
  return {
    oldRating: clampRating(input.oldRating ?? 0, 0, 90),
    newRating: clampRating(input.newRating ?? 10, 10, 100),
    effectiveDate: String(input.effectiveDate || ''),
    awardDate: String(input.awardDate || today || ''),
    household: {
      spouse: Boolean(input.household?.spouse),
      children: Math.max(0, Number(input.household?.children) || 0),
      schoolChildren: Math.max(0, Number(input.household?.schoolChildren) || 0),
      parents: Math.min(2, Math.max(0, Number(input.household?.parents) || 0)),
      spouseAidAttendance: Boolean(input.household?.spouseAidAttendance),
    },
  };
}

function monthName(year, month) {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function calculateBackPay(input = {}, today = '') {
  const form = normalizeBackPay(input, today);
  if (form.newRating <= form.oldRating) {
    return {
      ok: false,
      form,
      reason: 'The new rating has to be higher than the old rating for this back-pay estimate.',
      steps: [],
    };
  }
  if (!form.effectiveDate || !parseIso(form.effectiveDate)) {
    return { ok: false, form, reason: 'Enter a valid effective date.', steps: [] };
  }
  if (!form.awardDate || !parseIso(form.awardDate)) {
    return { ok: false, form, reason: 'Enter a valid decision or award date.', steps: [] };
  }
  const estimate = estimateRetro({
    priorPercent: form.oldRating,
    newPercent: form.newRating,
    effectiveDate: form.effectiveDate,
    throughDate: form.awardDate,
    household: form.household,
  });
  const start = paymentStart(form.effectiveDate);
  const payable = (estimate.months || []).filter((row) => row.ok);
  const first = payable[0];
  const last = payable[payable.length - 1];
  const monthlyDiff = first ? first.differenceCents : null;
  const colaChanged = payable.some((row, index) => index > 0 && row.rateYear !== payable[index - 1].rateYear);
  const steps = [];
  if (start) {
    steps.push({
      n: 1,
      title: 'Find the first payable month',
      text: 'VA does not pay a partial month. If the effective date is ' + form.effectiveDate + ', compensation at the new rating starts on ' + start.iso + ', the first of the next month.',
      math: 'Effective ' + form.effectiveDate + ' → first payable month ' + start.iso,
    });
  }
  if (payable.length) {
    steps.push({
      n: 2,
      title: 'Count the payable months',
      text: 'This estimate counts each payable month from ' + monthName(first.year, first.month) + ' through ' + monthName(last.year, last.month) + ', using the decision or award date as the end of the range. That is ' + payable.length + (payable.length === 1 ? ' month.' : ' months.'),
      math: payable.length + (payable.length === 1 ? ' payable month' : ' payable months'),
    });
    const oldRate = rateFor(first.rateYear, form.oldRating, form.household);
    const newRate = rateFor(first.rateYear, form.newRating, form.household);
    steps.push({
      n: 3,
      title: 'Find the monthly difference',
      text: 'For ' + householdText(form.household).toLowerCase() + ', the ' + first.rateYear + ' VA.gov rate at ' + form.newRating + '% is ' + (newRate.ok ? formatMoney(newRate.cents) : 'not priced') + '. The rate at ' + form.oldRating + '% is ' + (oldRate.ok ? formatMoney(oldRate.cents) : 'not priced') + '. The monthly difference is ' + formatMoney(first.differenceCents) + '.',
      math: (newRate.ok ? formatMoney(newRate.cents) : '--') + ' − ' + (oldRate.ok ? formatMoney(oldRate.cents) : '--') + ' = ' + formatMoney(first.differenceCents),
    });
    steps.push({
      n: 4,
      title: 'Add the months, using each year’s rates',
      text: colaChanged
        ? 'VA rates change on December 1 when a COLA takes effect. This estimate uses the published rate table for each payable month, then adds the monthly differences.'
        : 'Each payable month uses the VA.gov rate table in effect for that month. The monthly differences are added together.',
      math: payable.map((row) => row.iso.slice(0, 7) + ' ' + formatMoney(row.differenceCents)).join(' + ') + ' = ' + formatMoney(estimate.totalCents),
    });
  }
  return {
    ok: Boolean(estimate.ok && estimate.totalCents != null),
    form,
    estimate,
    paymentStart: start?.iso || '',
    months: payable.length,
    monthlyDiffCents: monthlyDiff,
    monthlyDiffText: monthlyDiff == null ? '' : formatMoney(monthlyDiff),
    totalCents: estimate.totalCents,
    totalText: estimate.totalCents == null ? '' : formatMoney(estimate.totalCents),
    household: householdText(form.household),
    steps,
    reason: estimate.warning || estimate.reason || '',
    note: BACKPAY_NOTE,
    rateYears: [...new Set(payable.map((row) => row.rateYear))],
    rateYearFor,
  };
}
