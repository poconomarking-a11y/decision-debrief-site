/**
 * Web UI for the VA Payday Calendar and COLA Tracker.
 * Uses the v1.5.1 payday.js calendar, holiday shifts, and COLA math.
 */
import {
  COLA_HISTORY,
  PAYDAY_NOTE,
  colaPreview,
  latestColaCompare,
  nextPayday,
  paydayCalendar,
} from './payday.js';
import { todayIso } from './deadline.js';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(iso) {
  const match = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return iso || '';
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function monthLabel(year, month) {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
}

const state = {
  year: 2026,
  rating: 70,
  monthly: '',
  colaPercent: '',
};

function renderCountdown() {
  const today = todayIso();
  const next = nextPayday(today);
  const box = document.getElementById('pd-countdown');
  if (!next) {
    box.innerHTML = '<p>The next payday could not be counted from today’s date.</p>';
    return;
  }
  const days = next.days;
  const label = days === 0 ? 'Today' : String(days);
  const unit = days === 0 ? 'The next deposit is today' : (days === 1 ? 'day remaining' : 'days remaining');
  box.innerHTML =
    '<div class="kicker">Next VA disability deposit</div>' +
    '<div class="big ok">' + esc(label) + '</div>' +
    '<p>' + esc(unit) + '</p>' +
    '<p>' + esc(formatDate(next.payIso)) + (next.early ? ' · Early deposit' : '') + '</p>' +
    '<p>This deposit covers ' + esc(monthLabel(next.benefitYear, next.benefitMonth)) + ' ' + next.benefitYear + ' benefits.</p>' +
    (next.reason ? '<p>' + esc(next.reason) + ', so the deposit moves to the preceding business day.</p>' : '');
}

function renderCalendar() {
  document.getElementById('pd-year-2026').classList.toggle('on', state.year === 2026);
  document.getElementById('pd-year-2027').classList.toggle('on', state.year === 2027);
  const rows = paydayCalendar(state.year).map((row) =>
    '<div class="payday-row' + (row.early ? ' early' : '') + '"><span>' + esc(monthLabel(row.benefitYear, row.benefitMonth)) +
    ' benefits</span><span>' + esc(formatDate(row.payIso)) + (row.early ? ' · Early deposit' : '') + '</span></div>'
  ).join('');
  document.getElementById('pd-calendar').innerHTML =
    '<h3>' + state.year + ' VA payday calendar</h3>' +
    '<p class="note">Each row is the month the benefits cover. The deposit usually lands on the 1st of the next month, or earlier when that day is a weekend or federal holiday.</p>' +
    rows;
}

function renderHistory() {
  document.getElementById('pd-history').innerHTML = COLA_HISTORY.map((row) =>
    '<div class="history-row"><span>' + row.year + ' COLA</span><span>' + row.percent + '% · effective ' + esc(formatDate(row.effective)) + '</span></div>'
  ).join('') +
    '<p class="note">VA COLA matches the Social Security COLA. The 2027 increase is 3.6%, effective December 1, 2026. The first payment at the new rates is the December 31, 2026 deposit.</p>';
}

function renderRatings() {
  document.getElementById('pd-ratings').innerHTML = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((step) =>
    '<button class="rating-chip' + (Number(state.rating) === step && !state.monthly ? ' on' : '') + '" type="button" data-rating="' + step + '">' + step + '%</button>'
  ).join('');
}

function renderCola() {
  const preview = colaPreview({
    monthly: state.monthly,
    rating: state.rating,
    colaPercent: state.colaPercent,
    household: {},
  });
  const latest = latestColaCompare(state.rating, {});
  const latestBox = document.getElementById('pd-latest');
  latestBox.innerHTML = latest.ok
    ? '<div class="kicker">Latest COLA already in effect</div><p>At ' + esc(String(state.rating)) + '%, veteran alone, the rate moved from ' +
      esc(latest.priorText) + ' to ' + esc(latest.currentText) + ' with the 3.6% increase effective December 1, 2026. That is +' +
      esc(latest.monthlyGainText) + ' a month and +' + esc(latest.yearlyGainText) + ' a year.</p>'
    : '<p>' + esc(latest.reason || '') + '</p>';
  const box = document.getElementById('pd-cola');
  if (!preview.ok) {
    box.innerHTML = '<p>' + esc(preview.reason || '') + '</p>';
    return;
  }
  box.innerHTML =
    '<div class="kicker">COLA what-if</div>' +
    '<p>' + esc(preview.source) + '</p>' +
    '<div class="cola-compare"><div><p class="mid">' + esc(preview.currentText) + '</p><p>Current monthly</p></div>' +
    '<div><p class="mid">' + esc(preview.nextText) + '</p><p>After ' + esc(String(preview.colaPercent)) + '%</p></div></div>' +
    '<p>+' + esc(preview.monthlyGainText) + ' a month · +' + esc(preview.yearlyGainText) + ' a year</p>';
}

function render() {
  renderCountdown();
  renderCalendar();
  renderHistory();
  renderRatings();
  renderCola();
}

function init() {
  document.getElementById('pd-year-2026').addEventListener('click', function () { state.year = 2026; renderCalendar(); });
  document.getElementById('pd-year-2027').addEventListener('click', function () { state.year = 2027; renderCalendar(); });
  document.getElementById('pd-ratings').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-rating]');
    if (!btn) return;
    state.rating = Number(btn.getAttribute('data-rating'));
    renderRatings();
    renderCola();
  });
  document.getElementById('pd-monthly').addEventListener('input', function () {
    state.monthly = this.value;
    renderRatings();
    renderCola();
  });
  document.getElementById('pd-cola-input').addEventListener('input', function () {
    state.colaPercent = this.value;
    renderCola();
  });
  render();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

document.getElementById('pd-note') && (document.getElementById('pd-note').textContent = PAYDAY_NOTE);
