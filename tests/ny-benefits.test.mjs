import test from 'node:test';
import assert from 'node:assert/strict';
import { STATES } from '../assets/js/state-benefits-data.js';
import { benefitsForState } from '../assets/js/state-benefits.js';

const ny = STATES.find((state) => state.id === 'NY');

test('New York keeps the partial veteran exemptions and corrects the flagged rules', () => {
  assert.ok(ny);
  assert.match(ny.property.summary, /Alternative/);
  assert.match(ny.property.summary, /Cold War/);
  assert.match(ny.property.summary, /Eligible Funds/);
  assert.match(ny.property.summary, /\$12,000/);
  assert.match(ny.property.summary, /\$8,000/);
  assert.match(ny.property.summary, /\$40,000/);
  assert.match(ny.property.summary, /individual unemployability/);
  assert.match(ny.property.summary, /Local Law 2026\/178/);
  assert.doesNotMatch(ny.property.summary, /adopted by NYC in 2026/);
  assert.equal(ny.property.tdiuOk, false);
  assert.equal(ny.property.higher.tdiuOk, true);
  assert.equal(ny.property.higher.requiresPT, true);
  assert.match(ny.outdoors.summary, /Lifetime Liberty Pass/);
  assert.match(ny.outdoors.summary, /\$5/);
  assert.doesNotMatch(ny.outdoors.summary, /free hunting and fishing licenses/);
  assert.equal(ny.outdoors.minRating, 0);
  assert.match(ny.education.summary, /2027-28/);
  assert.match(ny.education.summary, /100 a year/);
  assert.match(ny.vehicles.summary, /does not waive/);
});

test('New York finder treats P&T TDIU as meeting the full-exemption tier', () => {
  const tdiuPt = benefitsForState({ stateId: 'NY', rating: 70, permanent: true, tdiu: true, category: 'property-tax' });
  const higher = tdiuPt.all.find((item) => item.id === 'property-higher');
  assert.equal(higher, undefined);
  assert.equal(tdiuPt.now.some((item) => item.id === 'property'), true);

  const tdiuOnly = benefitsForState({ stateId: 'NY', rating: 70, permanent: false, tdiu: true, category: 'property-tax' });
  const later = tdiuOnly.all.find((item) => item.id === 'property-higher');
  assert.ok(later);
  assert.equal(later.status, 'later');

  const wartime = benefitsForState({ stateId: 'NY', rating: 10, permanent: false, tdiu: false, category: 'property-tax' });
  assert.equal(wartime.now.some((item) => item.id === 'property'), true);
});
