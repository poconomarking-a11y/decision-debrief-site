/**
 * State-by-State Veteran Benefits Finder.
 * Matches a state, rating, P&T, and TDIU against published eligibility gates.
 * Local county contacts and tax amounts are not stored. County or ZIP input
 * only builds official lookup links.
 */
import { BENEFIT_CATEGORIES, STATE_BENEFITS_NOTE, STATES, searchStates, stateById } from './state-benefits-data.js';
import { claimGuideFor, VA_BENEFIT_LETTER_URL } from './state-benefits-claim.js';

export { BENEFIT_CATEGORIES, STATE_BENEFITS_NOTE, STATES, searchStates, stateById, VA_BENEFIT_LETTER_URL };

export const FIND_REP_URL = 'https://www.va.gov/get-help-from-accredited-representative/find-rep/';
export const FIND_LOCATIONS_URL = 'https://www.va.gov/find-locations/';
/** Official DoD RAPIDS ID Card Office Online. The /locator path now returns 404; /idco/ is the live locator hub. */
export const RAPIDS_LOCATOR_URL = 'https://idco.dmdc.osd.mil/idco/';

/** Official state CVSO directories that were checked. Other states use the state veterans agency page. */
export const STATE_CVSO_DIRECTORIES = {
  TX: 'https://tvc.texas.gov/directory/',
  CA: 'https://www.calvet.ca.gov/VetServices/pages/CVSO-Locations.aspx',
  FL: 'https://www.floridavets.org/locations/',
  OH: 'https://dvs.ohio.gov/what-we-do',
};

export function emptyStateFinder() {
  return {
    stateId: 'TX',
    rating: 70,
    permanent: false,
    tdiu: false,
    category: 'all',
    query: '',
    locality: '',
    expandedId: '',
  };
}

export function normalizeFinder(input = {}) {
  const rating = Number(input.rating);
  const category = BENEFIT_CATEGORIES.some((item) => item.id === input.category) ? input.category : 'all';
  return {
    stateId: stateById(input.stateId)?.id || 'TX',
    rating: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].includes(rating) ? rating : 0,
    permanent: Boolean(input.permanent),
    tdiu: Boolean(input.tdiu),
    category,
    query: String(input.query || ''),
    locality: cleanLocality(input.locality),
    expandedId: String(input.expandedId || ''),
  };
}

export function cleanLocality(value) {
  return String(value || '').replace(/[^\w\s.'-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
}

function effectiveRating(profile) {
  return profile.tdiu ? Math.max(profile.rating, 100) : profile.rating;
}

function meetsGate(gate, profile) {
  if (!gate) return true;
  const rating = gate.tdiuOk ? effectiveRating(profile) : profile.rating;
  if (rating < (Number(gate.minRating) || 0)) return false;
  if (gate.requiresPT && !(profile.permanent && (profile.rating >= 100 || (gate.tdiuOk && profile.tdiu)))) return false;
  if (gate.requiresPermanent && !profile.permanent && profile.rating < 100) return false;
  if (gate.requiresPermanent && profile.rating >= 100 && !profile.permanent && !gate.tdiuOk) return false;
  return true;
}

function unlockLabel(gate) {
  if (!gate) return '';
  if (gate.requiresPT) return 'Unlocks at 100% P&T';
  if (gate.requiresPermanent && (gate.minRating || 0) >= 100) return 'Unlocks at 100% permanent';
  if ((gate.minRating || 0) > 0) return 'Unlocks at ' + gate.minRating + '%';
  return '';
}

function statusFor(gate, profile) {
  if (meetsGate(gate, profile)) return { status: 'now', label: 'Likely qualifies now' };
  const higher = gate?.higher;
  if (higher && meetsGate({ ...gate, ...higher, higher: null }, profile)) {
    return { status: 'now', label: 'Likely qualifies now' };
  }
  if (higher && !meetsGate(higher, profile)) {
    const baseMet = meetsGate({ ...gate, higher: null, requiresPT: false, minRating: gate.minRating }, profile);
    if (baseMet) return { status: 'later', label: higher.summary ? unlockLabel(higher) || 'Unlocks at a higher rating' : unlockLabel(gate) };
  }
  return { status: 'later', label: unlockLabel(gate) || 'Confirm with the state' };
}

function card(id, category, title, summary, gate, profile, state) {
  const result = statusFor(gate, profile);
  const item = {
    id,
    category,
    title,
    summary,
    status: result.status,
    label: result.label,
    higherNote: '',
  };
  item.claim = claimGuideFor(state, item);
  return item;
}

function higherCard(id, category, title, gate, profile) {
  if (!gate?.higher) return null;
  if (meetsGate({ ...gate.higher, tdiuOk: gate.tdiuOk }, profile)) return null;
  if (!meetsGate({ ...gate, higher: null }, profile) && !meetsGate(gate, profile)) return null;
  return {
    id: id + '-higher',
    category,
    title: title + ' · higher tier',
    summary: gate.higher.summary,
    status: 'later',
    label: unlockLabel(gate.higher) || 'Unlocks at a higher rating',
    higherNote: '',
    claim: null,
  };
}

function incomeCards(state, profile) {
  const cards = [
    card('va-pay-tax', 'income-tax', 'VA disability pay is tax-free', state.vaPayTax + ' This does not depend on a state rating threshold.', { minRating: 0 }, profile, state),
  ];
  const retirementTitle = {
    none: 'No state income tax on military retirement',
    exempt: 'Military retirement pay is not taxed',
    partial: 'Military retirement pay may be partly taxed',
    taxed: 'Military retirement pay is generally taxed',
  }[state.militaryRetirement] || 'Military retirement tax';
  cards.push(card('mil-retire', 'income-tax', retirementTitle, state.militaryNote + ' Confirm the current tax-year rule with the state tax agency.', { minRating: 0 }, profile, state));
  if (state.extra?.category === 'income-tax') {
    cards.push(card('extra-tax', 'income-tax', state.extra.title, state.extra.summary, state.extra, profile, state));
  }
  return cards;
}

export function benefitsForState(input = {}) {
  const profile = normalizeFinder(input);
  const state = stateById(profile.stateId);
  if (!state) return { ok: false, profile, state: null, now: [], later: [], all: [] };
  const all = [
    card('property', 'property-tax', 'Property tax', state.property.summary, state.property, profile, state),
    higherCard('property', 'property-tax', 'Property tax', state.property, profile),
    ...incomeCards(state, profile),
    card('vehicles', 'vehicles', 'Vehicles and plates', state.vehicles.summary, state.vehicles, profile, state),
    card('outdoors', 'outdoors', 'Outdoors and parks', state.outdoors.summary, state.outdoors, profile, state),
    card('education', 'education', 'Education', state.education.summary, state.education, profile, state),
    card('homes', 'homes', 'Homes and care', state.homes.summary, { minRating: 0 }, profile, state),
    card('employment', 'employment', 'Employment', state.employment.summary, { minRating: 0 }, profile, state),
  ].filter(Boolean);
  const higher = all.find((item) => item.id === 'property-higher');
  if (higher) higher.claim = claimGuideFor(state, higher);
  const filtered = profile.category === 'all' ? all : all.filter((item) => item.category === profile.category);
  return {
    ok: true,
    profile,
    state,
    all: filtered,
    now: filtered.filter((item) => item.status === 'now'),
    later: filtered.filter((item) => item.status !== 'now'),
    note: STATE_BENEFITS_NOTE,
    lookups: localLookups(profile),
  };
}

function encode(value) {
  return encodeURIComponent(String(value || '').trim());
}

export function localLookups(input = {}) {
  const profile = normalizeFinder(input);
  const state = stateById(profile.stateId);
  const locality = profile.locality;
  const place = [locality, state?.name].filter(Boolean).join(', ');
  const address = locality ? place : (state?.name || '');
  const directory = (state && STATE_CVSO_DIRECTORIES[state.id]) || state?.url || '';
  const findRep = address
    ? FIND_REP_URL + '?address=' + encode(address)
    : FIND_REP_URL;
  const facilities = address
    ? FIND_LOCATIONS_URL + '?address=' + encode(address) + '&facilityType=benefits&page=1&zoomLevel=9'
    : FIND_LOCATIONS_URL;
  const targeted = Boolean(locality && state);
  return {
    targeted,
    locality,
    stateName: state?.name || '',
    findRep: { label: 'VA accredited representative finder', url: FIND_REP_URL, official: true },
    facilities: { label: 'VA facility and regional office locator', url: FIND_LOCATIONS_URL, official: true },
    cvso: {
      label: targeted ? 'County Veterans Service Office for ' + locality : 'State veterans agency and CVSO directory',
      url: directory,
      directoryLabel: state ? state.agency : 'State veterans agency',
      directoryUrl: directory,
      hint: targeted
        ? 'Opens the official state directory or veterans agency. Search for ' + locality + '. This page does not store county phone numbers.'
        : 'Opens the official state veterans agency. Enter a county or ZIP to target the lookup.',
    },
    propertyTax: {
      label: targeted ? 'County property tax and assessor lookup for ' + locality : 'State property-tax and assessor information',
      url: state?.url || '',
      hint: targeted
        ? 'Opens the official state veterans agency. Confirm the current homestead rule and any income or value limit with the county assessor for ' + locality + '. This page does not store county tax amounts.'
        : 'Property-tax exemptions are filed with the county. Enter a county or ZIP to target the lookup.',
    },
    localReps: {
      label: targeted ? 'VA-accredited representatives near ' + locality : 'VA-accredited representatives',
      url: findRep,
      hint: 'Official VA.gov search for accredited VSOs, claims agents, and attorneys.',
    },
    localFacilities: {
      label: targeted ? 'VA facilities near ' + locality : 'VA facilities and regional offices',
      url: facilities,
      hint: 'Official VA.gov facility locator.',
    },
    rapids: {
      prominent: Boolean(profile.permanent || profile.tdiu),
      title: 'Closest DEERS / Military ID Card Office (RAPIDS)',
      summary: rapidsSummary(profile),
      locator: {
        label: 'Open the official RAPIDS ID card office locator',
        url: RAPIDS_LOCATOR_URL,
        hint: 'Official DoD ID Card Office Online locator. Use it to find the nearest office and book an appointment.',
      },
      local: targeted
        ? {
          label: 'Search RAPIDS offices near ' + locality,
          url: RAPIDS_LOCATOR_URL,
          hint: 'On the official locator, search by ' + locality + (/^\d{5}$/.test(locality) ? ' as the ZIP code' : ' as the city or county') + '. This page does not store ID card office phone numbers.',
        }
        : null,
    },
  };
}

function rapidsSummary(profile) {
  const base = 'A 100% permanent and total rating can qualify a veteran, and eligible dependents, for a Uniformed Services ID card. That card is used for commissary, exchange, MWR, and base access. Find the nearest DEERS / RAPIDS ID card office and book an appointment on the official DoD locator.';
  if (profile.tdiu && !profile.permanent) {
    return base + ' TDIU is paid at the 100% rate. The ID card office decides card eligibility from the VA rating and whether it is permanent and total, so confirm with that office before you book.';
  }
  if (profile.permanent) {
    return base + ' 100% P&T is on, so this lookup is the next step for the 100% DAV / USID card.';
  }
  return base;
}

export function allowedLookupUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'va.gov' || host.endsWith('.va.gov')) return true;
    if (host === 'idco.dmdc.osd.mil') return parsed.pathname === '/idco/locator' || parsed.pathname === '/idco/' || parsed.pathname === '/idco';
    if (url === VA_BENEFIT_LETTER_URL) return true;
    return STATES.some((state) => {
      const allowed = [state.url, STATE_CVSO_DIRECTORIES[state.id]].filter(Boolean);
      return allowed.some((item) => {
        const other = new URL(item);
        return other.hostname.replace(/^www\./, '') === host;
      });
    });
  } catch {
    return false;
  }
}
