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
  const rating = Number(query.get('rating'));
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

function lookupLink(item) {
  if (!item?.url) return '';
  return '<a class="btn ghost" href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer">' + esc(item.label) + '</a>' +
    (item.hint ? '<p class="note">' + esc(item.hint) + '</p>' : '');
}

function contactCard(state) {
  if (!state) return '';
  return '<section class="card contact-card">' +
    '<div class="kicker">State veterans office</div>' +
    '<h3>' + esc(state.agency) + '</h3>' +
    '<p>Call the official state veterans office or open the agency site for current forms and local office locations.</p>' +
    '<div class="claim-actions">' +
    '<a class="btn" href="tel:' + esc(state.phone) + '">Call ' + esc(state.phoneDisplay) + '</a>' +
    '<a class="btn ghost" href="' + esc(state.url) + '" target="_blank" rel="noopener noreferrer">Open ' + esc(state.agency) + '</a>' +
    '</div>' +
    '<p class="note">' + esc(String(state.url || '').replace(/^https:\/\//, '')) + '</p>' +
    '</section>';
}

function claimDrawer(item, open) {
  const claim = item.claim;
  if (!claim) return '';
  const docs = (claim.documents || []).map((doc) => '<li>' + esc(doc) + '</li>').join('');
  const steps = (claim.steps || []).map((step) => '<li>' + esc(step) + '</li>').join('');
  return '<div class="claim-drawer" id="claim-' + esc(item.id) + '"' + (open ? '' : ' hidden') + '>' +
    '<h4>How it works</h4><p>' + esc(claim.howItWorks) + '</p>' +
    '<h4>What you need</h4><ul>' + docs + '</ul>' +
    '<div class="claim-actions"><a class="btn ghost" href="' + esc(claim.letterUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(claim.letterLabel) + '</a></div>' +
    '<h4>How to apply and who to contact</h4>' +
    '<p>Apply with ' + esc(claim.applyOffice) + '. The state veterans office is ' + esc(claim.phoneDisplay) + '.</p>' +
    '<ol>' + steps + '</ol>' +
    '<div class="claim-actions">' +
    '<a class="btn" href="' + esc(claim.applyUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(claim.applyLabel) + '</a>' +
    '<a class="btn ghost" href="tel:' + esc(claim.phone) + '">Call ' + esc(claim.phoneDisplay) + '</a>' +
    '<a class="btn ghost" href="' + esc(VA_BENEFIT_LETTER_URL) + '" target="_blank" rel="noopener noreferrer">VA Benefit Summary Letter</a>' +
    '</div></div>';
}

function benefitCard(item, expandedId) {
  const tone = item.status === 'now' ? 'now' : 'later';
  const open = expandedId === item.id;
  return '<article class="card benefit-card ' + tone + (open ? ' open' : '') + '" data-benefit="' + esc(item.id) + '">' +
    '<button class="benefit-toggle" type="button" data-toggle="' + esc(item.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="claim-' + esc(item.id) + '">' +
    '<div class="benefit-top"><h3>' + esc(item.title) + '</h3><span class="status-pill ' + tone + '">' + esc(item.label) + '</span></div>' +
    '<p>' + esc(item.summary) + '</p>' +
    '<span class="claim-link">' + (open ? 'Hide how to claim' : 'How to claim') + '</span>' +
    '</button>' +
    claimDrawer(item, open) +
    '</article>';
}

function localSection(model) {
  const lookups = model.lookups;
  const rapids = lookups.rapids;
  return '<div class="kicker section-label">Local county lookups</div>' +
    '<section class="card">' +
    '<p>These buttons open official lookups. This page does not store county phone numbers or local tax dollar amounts, because those change and there are more than 3,000 counties.</p>' +
    '<div class="lookup-list">' +
    lookupLink(lookups.findRep) +
    lookupLink(lookups.facilities) +
    (lookups.targeted
      ? lookupLink(lookups.cvso) + lookupLink(lookups.propertyTax) + lookupLink(lookups.localReps) + lookupLink(lookups.localFacilities)
      : '<p class="note">Enter a county or ZIP with a state selected to add targeted county lookups.</p>') +
    '</div></section>' +
    (rapids
      ? '<section class="card' + (rapids.prominent ? ' contact-card' : '') + '"><div class="kicker">' + (rapids.prominent ? '100% ID card' : 'Military ID card') + '</div>' +
        '<h3>' + esc(rapids.title) + '</h3><p>' + esc(rapids.summary) + '</p>' +
        '<div class="lookup-list">' + lookupLink(rapids.locator) + (rapids.local ? lookupLink(rapids.local) : '<p class="note">Enter a county or ZIP to search the official locator by that ZIP or city.</p>') + '</div>' +
        '<p class="note">idco.dmdc.osd.mil/idco</p></section>'
      : '');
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
    box.innerHTML = '<p class="note">Choose a state to see published veteran benefits, How to Claim guides, and the state veterans office contact card.</p>';
    document.getElementById('sb-share-url').textContent = shareUrl(finder);
    return;
  }
  const model = benefitsForState(finder);
  if (!model.ok) {
    box.innerHTML = '<p class="note">That state could not be loaded. Choose a state from the list.</p>';
    return;
  }
  const now = model.now.map((item) => benefitCard(item, finder.expandedId)).join('') ||
    '<p class="note">No benefits in this filter are marked as likely now. Check the higher-tier list and the official state page.</p>';
  const later = model.later.map((item) => benefitCard(item, finder.expandedId)).join('');
  box.innerHTML =
    '<section class="card summary-card result">' +
    '<div class="kicker">' + esc(model.state.name) + '</div>' +
    '<p class="mid">' + esc(String(model.profile.rating)) + '%' + (model.profile.permanent ? ' · P&amp;T' : '') + (model.profile.tdiu ? ' · TDIU' : '') + '</p>' +
    '<p>' + model.now.length + ' likely now · ' + model.later.length + ' higher tier or confirm</p>' +
    '</section>' +
    contactCard(model.state) +
    '<div class="kicker section-label">Likely qualifies now</div>' + now +
    (later ? '<div class="kicker section-label">Higher tier or confirm</div>' + later : '') +
    contactCard(model.state) +
    localSection(model) +
    '<p class="note">' + esc(model.note) + '</p>';
  document.getElementById('sb-share-url').textContent = shareUrl({ ...finder, stateId: model.state.id });
  const title = model.state.name + ' Veteran Benefits | Decision Debrief';
  document.title = title;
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
  document.getElementById('sb-results').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-toggle]');
    if (!btn) return;
    const id = btn.getAttribute('data-toggle');
    finder.expandedId = finder.expandedId === id ? '' : id;
    renderResults(finder);
    const open = document.querySelector('[data-toggle="' + id + '"]');
    if (open) open.focus();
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
