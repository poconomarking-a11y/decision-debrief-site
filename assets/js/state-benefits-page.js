/**
 * Web UI for the State-by-State Veteran Benefits Finder.
 * Uses the v1.5.1 finder, claim guides, and state contact data.
 */
import {
  BENEFIT_CATEGORIES,
  STATES,
  VA_BENEFIT_LETTER_URL,
  benefitsForState,
  emptyStateFinder,
  searchStates,
  stateById,
} from './state-benefits.js';

const RATINGS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function params() {
  return new URLSearchParams(window.location.search);
}

function truthy(value) {
  return /^(1|true|yes|on)$/i.test(String(value || ''));
}

function resolveStateId(raw) {
  const value = String(raw || '').trim();
  if (!value) return '';
  const byId = stateById(value);
  if (byId) return byId.id;
  const lower = value.toLowerCase();
  const byName = STATES.find((state) => state.name.toLowerCase() === lower);
  if (byName) return byName.id;
  const matches = searchStates(value);
  return matches.length === 1 ? matches[0].id : '';
}

function readFinder() {
  const query = params();
  const base = emptyStateFinder();
  const stateId = resolveStateId(query.get('state')) || '';
  const rawRating = query.get('rating');
  const rating = rawRating === null || rawRating.trim() === '' ? NaN : Number(rawRating);
  const category = query.get('category') || 'all';
  return {
    ...base,
    stateId,
    rating: RATINGS.includes(rating) ? rating : (query.has('rating') ? 0 : 70),
    permanent: truthy(query.get('pt') || query.get('permanent')),
    tdiu: truthy(query.get('tdiu')),
    category: BENEFIT_CATEGORIES.some((item) => item.id === category) ? category : 'all',
    query: String(query.get('q') || ''),
    locality: String(query.get('locality') || ''),
    expandedId: String(query.get('benefit') || ''),
  };
}

function writeUrl(finder) {
  const next = new URLSearchParams();
  if (finder.stateId) next.set('state', finder.stateId);
  if (finder.rating !== 70) next.set('rating', String(finder.rating));
  if (finder.permanent) next.set('pt', '1');
  if (finder.tdiu) next.set('tdiu', '1');
  if (finder.category && finder.category !== 'all') next.set('category', finder.category);
  if (finder.query) next.set('q', finder.query);
  if (finder.locality) next.set('locality', finder.locality);
  const search = next.toString();
  const url = window.location.pathname + (search ? '?' + search : '');
  window.history.replaceState({}, '', url);
}

function shareUrl(finder) {
  const next = new URLSearchParams();
  if (finder.stateId) next.set('state', finder.stateId);
  const search = next.toString();
  return window.location.origin + window.location.pathname + (search ? '?' + search : '');
}

const APPLE_URL = 'https://apps.apple.com/us/app/decision-debrief/id6844838412';
const GOOGLE_URL = 'https://play.google.com/store/apps/details?id=com.veteranadvocacygroup.decisiondebrief';

/* Teaser order: lead with the benefits veterans look for first. */
const TEASER_ORDER = ['property-tax', 'education', 'vehicles', 'outdoors', 'income-tax', 'homes', 'employment'];

/* One-line, high-level teasers. No dollar amounts, no eligibility fine print, no claim steps. */
const TEASER_LINES = {
  'property-tax': 'Property tax relief for eligible disabled veterans.',
  'income-tax': 'How your state treats this income for tax purposes.',
  'vehicles': 'Veteran license plates and vehicle fee or tax breaks.',
  'outdoors': 'Hunting, fishing, and state park benefits for veterans.',
  'education': 'Education benefits for eligible veterans or dependents.',
  'homes': 'State veterans homes and care programs.',
  'employment': 'Veterans preference in state hiring.',
};

function storeBadges(extraClass) {
  return '<div class="store-badges' + (extraClass ? ' ' + extraClass : '') + '">' +
    '<a class="store-apple" href="' + APPLE_URL + '" data-funnel-store="apple"><img src="/assets/download-on-the-app-store.svg" width="120" height="40" alt="Download on the App Store"></a>' +
    '<a class="store-google" href="' + GOOGLE_URL + '" data-funnel-store="google"><img src="/assets/get-it-on-google-play.png" width="134" height="40" alt="Get it on Google Play"></a>' +
    '</div>';
}

function pickTeasers(model) {
  const rank = (item) => {
    const i = TEASER_ORDER.indexOf(item.category);
    return i === -1 ? TEASER_ORDER.length : i;
  };
  const pool = model.now.length ? model.now : model.all;
  return pool
    .map((item, index) => ({ item, index }))
    .sort((a, b) => rank(a.item) - rank(b.item) || a.index - b.index)
    .slice(0, 3)
    .map((entry) => entry.item);
}

function teaserCard(item) {
  const line = TEASER_LINES[item.category] || 'A state veteran benefit to check.';
  return '<article class="card sb-teaser">' +
    '<div class="sb-teaser-top"><h3>' + esc(item.title) + '</h3><span class="sb-lock" aria-hidden="true">Details in app</span></div>' +
    '<p>' + esc(line) + '</p>' +
    '</article>';
}

function lockedCard(stateName, remaining) {
  const more = remaining > 0
    ? '+ ' + remaining + ' more ' + esc(stateName) + ' benefit' + (remaining === 1 ? '' : 's') + ', exact dollar amounts, eligibility rules &amp; step-by-step claim guides are inside the Decision Debrief app'
    : 'Exact dollar amounts, eligibility rules &amp; step-by-step claim guides for ' + esc(stateName) + ' are inside the Decision Debrief app';
  return '<section class="sb-locked" aria-label="Full ' + esc(stateName) + ' benefits in the app">' +
    '<div class="sb-locked-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" focusable="false"><path fill="currentColor" d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-2a2 2 0 0 1 4 0v2h-4V7Zm3 9.7V18h-2v-1.3a1.5 1.5 0 1 1 2 0Z"/></svg></div>' +
    '<h3>' + more + '</h3>' +
    '<p class="sb-locked-sub">Download the app, enter your rating and ZIP, and see every benefit you may qualify for and how to claim it.</p>' +
    storeBadges('sb-locked-badges') +
    '<p class="sb-locked-meta">Free to download, with free tools built in and optional paid features.</p>' +
    '</section>';
}

function fillSelect(select, finder) {
  const matches = searchStates(finder.query);
  const selected = finder.stateId;
  select.innerHTML = '<option value="">Choose a state or DC</option>' +
    matches.map((item) => '<option value="' + item.id + '"' + (item.id === selected ? ' selected' : '') + '>' + esc(item.name) + '</option>').join('');
  if (selected && !matches.some((item) => item.id === selected) && stateById(selected)) {
    const state = stateById(selected);
    select.innerHTML += '<option value="' + state.id + '" selected>' + esc(state.name) + '</option>';
  }
}

function renderChips(finder) {
  const ratings = document.getElementById('sb-ratings');
  ratings.innerHTML = RATINGS.map((step) =>
    '<button class="rating-chip' + (finder.rating === step ? ' on' : '') + '" type="button" data-rating="' + step + '">' + step + '%</button>'
  ).join('');
  const cats = document.getElementById('sb-categories');
  cats.innerHTML = BENEFIT_CATEGORIES.map((item) =>
    '<button class="chip' + (finder.category === item.id ? ' on' : '') + '" type="button" data-category="' + item.id + '">' + esc(item.label) + '</button>'
  ).join('');
  document.getElementById('sb-pt').classList.toggle('on', finder.permanent);
  document.getElementById('sb-pt').setAttribute('aria-pressed', finder.permanent ? 'true' : 'false');
  document.getElementById('sb-tdiu').classList.toggle('on', finder.tdiu);
  document.getElementById('sb-tdiu').setAttribute('aria-pressed', finder.tdiu ? 'true' : 'false');
}

function renderResults(finder) {
  const box = document.getElementById('sb-results');
  if (!finder.stateId) {
    box.innerHTML = '<p class="note">Choose your state and VA rating to see how many veteran benefits you may qualify for.</p>';
    document.getElementById('sb-share-url').textContent = shareUrl(finder);
    return;
  }
  const model = benefitsForState(finder);
  if (!model.ok) {
    box.innerHTML = '<p class="note">That state could not be loaded. Choose a state from the list.</p>';
    return;
  }
  const stateName = model.state.name;
  const qualify = model.now.length;
  const teasers = pickTeasers(model);
  const remaining = Math.max(0, model.all.length - teasers.length);
  const profile = String(model.profile.rating) + '%' + (model.profile.permanent ? ' · P&amp;T' : '') + (model.profile.tdiu ? ' · TDIU' : '');
  const headline = qualify > 0
    ? 'You may qualify for <strong>' + qualify + '</strong> veteran benefit' + (qualify === 1 ? '' : 's') + ' in <strong>' + esc(stateName) + '</strong>'
    : 'See which veteran benefits in <strong>' + esc(stateName) + '</strong> you may qualify for';
  const laterNote = model.later.length
    ? '<p class="sb-later">' + model.later.length + ' more ' + (model.later.length === 1 ? 'benefit unlocks' : 'benefits unlock') + ' at a higher rating or need a closer look. The app shows which ones and what it takes.</p>'
    : '';
  box.innerHTML =
    '<section class="card summary-card result sb-headline">' +
    '<div class="kicker">' + esc(stateName) + ' · ' + profile + '</div>' +
    '<h2 class="sb-count">' + headline + '</h2>' +
    laterNote +
    '</section>' +
    (teasers.length
      ? '<div class="kicker section-label">A few of your ' + esc(stateName) + ' benefits</div><div class="sb-teasers">' + teasers.map(teaserCard).join('') + '</div>'
      : '') +
    lockedCard(stateName, remaining) +
    '<p class="note">Educational summary only. Counts are based on the rating you picked and published state rules. Confirm with the state veterans agency and your county before you apply. Decision Debrief is not affiliated with or endorsed by the VA.</p>';
  document.getElementById('sb-share-url').textContent = shareUrl({ ...finder, stateId: model.state.id });
  document.title = stateName + ' Veteran Benefits | Decision Debrief';
}

function currentFromForm(finder) {
  return {
    ...finder,
    query: document.getElementById('sb-search').value,
    stateId: document.getElementById('sb-state').value,
    locality: document.getElementById('sb-locality').value,
  };
}

function init() {
  let finder = readFinder();
  const search = document.getElementById('sb-search');
  const select = document.getElementById('sb-state');
  const locality = document.getElementById('sb-locality');
  search.value = finder.query;
  locality.value = finder.locality;
  fillSelect(select, finder);
  if (finder.stateId) select.value = finder.stateId;
  renderChips(finder);
  renderResults(finder);
  writeUrl(finder);

  search.addEventListener('input', function () {
    finder = currentFromForm(finder);
    fillSelect(select, finder);
    writeUrl(finder);
  });
  select.addEventListener('change', function () {
    finder = currentFromForm(finder);
    finder.expandedId = '';
    renderResults(finder);
    writeUrl(finder);
  });
  locality.addEventListener('input', function () {
    finder = currentFromForm(finder);
    renderResults(finder);
    writeUrl(finder);
  });
  document.getElementById('sb-ratings').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-rating]');
    if (!btn) return;
    finder.rating = Number(btn.getAttribute('data-rating'));
    renderChips(finder);
    renderResults(finder);
    writeUrl(finder);
  });
  document.getElementById('sb-categories').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-category]');
    if (!btn) return;
    finder.category = btn.getAttribute('data-category');
    finder.expandedId = '';
    renderChips(finder);
    renderResults(finder);
    writeUrl(finder);
  });
  document.getElementById('sb-pt').addEventListener('click', function () {
    finder.permanent = !finder.permanent;
    renderChips(finder);
    renderResults(finder);
    writeUrl(finder);
  });
  document.getElementById('sb-tdiu').addEventListener('click', function () {
    finder.tdiu = !finder.tdiu;
    renderChips(finder);
    renderResults(finder);
    writeUrl(finder);
  });
  document.getElementById('sb-share').addEventListener('click', async function () {
    const url = shareUrl(finder);
    const status = document.getElementById('sb-share-status');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        status.textContent = 'Link copied. You can paste it on Facebook or in a message.';
      } else {
        status.textContent = url;
      }
    } catch (err) {
      status.textContent = url;
    }
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
