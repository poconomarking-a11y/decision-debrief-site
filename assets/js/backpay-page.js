/**
 * Web UI for the VA Back Pay / Retro Pay Calculator.
 * Uses the v1.5.1 backpay.js and payments.js rate tables.
 */
import { calculateBackPay, emptyBackPay } from './backpay.js';
import { todayIso } from './deadline.js';
import { formatMoney } from './payments.js';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function monthName(year, month) {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function ratingOptions(min, max, current) {
  let html = '';
  for (let step = min; step <= max; step += 10) {
    html += '<option value="' + step + '"' + (Number(current) === step ? ' selected' : '') + '>' + step + '%</option>';
  }
  return html;
}

function countOptions(max, current) {
  let html = '';
  for (let n = 0; n <= max; n += 1) {
    html += '<option value="' + n + '"' + (Number(current) === n ? ' selected' : '') + '>' + (n === 0 ? 'None' : n) + '</option>';
  }
  return html;
}

function readForm() {
  const today = todayIso();
  const empty = emptyBackPay(today);
  return {
    oldRating: Number(document.getElementById('bp-old').value),
    newRating: Number(document.getElementById('bp-new').value),
    effectiveDate: document.getElementById('bp-eff').value,
    awardDate: document.getElementById('bp-award').value || today,
    household: {
      spouse: document.getElementById('bp-spouse').checked,
      children: Number(document.getElementById('bp-children').value) || 0,
      schoolChildren: Number(document.getElementById('bp-school').value) || 0,
      parents: Number(document.getElementById('bp-parents').value) || 0,
      spouseAidAttendance: document.getElementById('bp-aa').checked,
    },
    empty,
  };
}

function render() {
  const form = readForm();
  const model = calculateBackPay(form, todayIso());
  const result = document.getElementById('bp-result');
  const stepsBox = document.getElementById('bp-steps');
  const monthsBox = document.getElementById('bp-months');
  if (!model.ok) {
    result.innerHTML = '<div class="big">--</div><p>' + esc(model.reason || 'Enter the dates to see the estimate.') + '</p>';
    stepsBox.innerHTML = '';
    monthsBox.innerHTML = '';
    return;
  }
  result.innerHTML =
    '<div class="kicker">Estimated back pay</div>' +
    '<div class="big ok">' + esc(model.totalText) + '</div>' +
    '<p>' + esc(String(model.months)) + ' payable months · monthly difference ' + esc(model.monthlyDiffText) + '</p>' +
    '<p>Payments start ' + esc(model.paymentStart) + ' · ' + esc(model.household) + '</p>' +
    '<p>' + esc(model.note) + '</p>';
  stepsBox.innerHTML = '<h2>How this estimate is counted</h2>' +
    (model.steps || []).map((step) =>
      '<div class="math-step"><div class="math-n">' + step.n + '</div><div><h4>' + esc(step.title) + '</h4><p>' + esc(step.text) + '</p><p class="math-eq">' + esc(step.math) + '</p></div></div>'
    ).join('');
  const rows = (model.estimate.months || []).filter((row) => row.ok).map((row) =>
    '<tr><td>' + esc(monthName(row.year, row.month)) + '</td><td>' + esc(String(row.rateYear)) + '</td><td class="num">' +
    esc(formatMoney(row.priorCents)) + '</td><td class="num">' + esc(formatMoney(row.newCents)) + '</td><td class="num">' +
    esc(formatMoney(row.differenceCents)) + '</td></tr>'
  ).join('');
  monthsBox.innerHTML = rows
    ? '<h2>Month-by-month difference</h2><div class="table-wrap"><table class="rates month-table"><thead><tr><th>Payable month</th><th>Rate year</th><th class="num">Old rate</th><th class="num">New rate</th><th class="num">Difference</th></tr></thead><tbody>' +
      rows + '</tbody></table></div>'
    : '';
}

function init() {
  const today = todayIso();
  document.getElementById('bp-old').innerHTML = ratingOptions(0, 90, 40);
  document.getElementById('bp-new').innerHTML = ratingOptions(10, 100, 80);
  document.getElementById('bp-children').innerHTML = countOptions(6, 0);
  document.getElementById('bp-school').innerHTML = countOptions(4, 0);
  document.getElementById('bp-parents').innerHTML = countOptions(2, 0);
  document.getElementById('bp-award').value = today;
  ['bp-old', 'bp-new', 'bp-eff', 'bp-award', 'bp-spouse', 'bp-children', 'bp-school', 'bp-parents', 'bp-aa'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', render);
    document.getElementById(id).addEventListener('change', render);
  });
  document.getElementById('bp-alone').addEventListener('click', function () {
    document.getElementById('bp-spouse').checked = false;
    document.getElementById('bp-aa').checked = false;
    document.getElementById('bp-children').value = '0';
    document.getElementById('bp-school').value = '0';
    document.getElementById('bp-parents').value = '0';
    render();
  });
  render();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
